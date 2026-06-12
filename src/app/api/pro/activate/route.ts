import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import crypto from 'crypto'
import { signPro, PRO_COOKIE, MAX_AGE_DAYS } from '@/lib/pro'

// Pro解錠の中核。無料=サーバー側で出力にクレジット付与（/api/rewrite）、Pro=署名付きクッキー pr_pro で解除。
// このルートが「決済 → pr_pro 署名トークン付与」を担う唯一の場所。
const COOKIE_MAX_AGE = MAX_AGE_DAYS * 24 * 60 * 60
// 1ライセンスの累積有効化回数の許容（端末替え・Cookie再取得の正当利用も考慮して緩め。超過=共有とみなし拒否）。
const MAX_ACTIVATIONS_PER_QTY = 5

function withProCookie(res: NextResponse, token: string) {
  res.cookies.set(PRO_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  })
  return res
}

// 【現行の決済レール】Gumroadライセンスキーでの解錠。Stripe本人確認(KYC)未完でも稼働できる。
export async function POST(req: NextRequest) {
  let license = ''
  try {
    license = String((await req.json()).license || '').trim()
  } catch {
    return NextResponse.json({ ok: false, error: 'リクエストが不正です。' }, { status: 400 })
  }
  if (!license) {
    return NextResponse.json({ ok: false, error: 'ライセンスキーを入力してください。' }, { status: 400 })
  }

  const productId = process.env.GUMROAD_PRODUCT_ID
  if (!productId) {
    return NextResponse.json({ ok: false, error: 'サーバー設定が未完了です（GUMROAD_PRODUCT_ID）。' }, { status: 500 })
  }
  if (!process.env.PRO_COOKIE_SECRET) {
    return NextResponse.json({ ok: false, error: 'サーバー設定が未完了です（PRO_COOKIE_SECRET）。' }, { status: 500 })
  }

  // increment_uses_count:'true' で累積有効化回数を記録（=ライセンス共有の検知に使う）
  const verify = await fetch('https://api.gumroad.com/v2/licenses/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      product_id: productId,
      license_key: license,
      increment_uses_count: 'true',
    }),
  })
    .then(r => r.json())
    .catch(() => null)

  if (!verify || !verify.success) {
    return NextResponse.json({ ok: false, error: 'ライセンスキーが確認できませんでした。' }, { status: 402 })
  }

  // 返金/係争/チャージバック/サブスク解約・失敗は無効扱い
  const p = verify.purchase || {}
  const invalid =
    p.refunded || p.disputed || p.chargebacked || p.subscription_cancelled_at || p.subscription_failed_at
  if (invalid) {
    return NextResponse.json({ ok: false, error: 'このライセンスは現在有効ではありません。' }, { status: 402 })
  }

  // ライセンスキーのSNS等での使い回しを抑止：累積有効化回数が許容を超えたら拒否
  const qty = Number(p.quantity || 1) || 1
  const uses = Number(verify.uses || 0)
  if (uses > qty * MAX_ACTIVATIONS_PER_QTY) {
    return NextResponse.json(
      { ok: false, error: 'このライセンスの有効化回数が上限に達しました。別途お問い合わせください。' },
      { status: 402 },
    )
  }

  // クッキーには生キーを入れず、ハッシュ断片のみ署名トークンに含める
  const ref = crypto.createHash('sha256').update(license).digest('hex').slice(0, 16)
  return withProCookie(NextResponse.json({ ok: true }), signPro({ src: 'gumroad', ref }))
}

// 【Stripe導線】サブスク決済成功後の解錠。checkout の success_url からここへ遷移。KYC完了後に有効化される。
// なりすまし防止のため、(1)支払い済み (2)自分のSTRIPE_PRICE_IDの明細 (3)サブスクが有効 を確認してから付与。
export async function GET(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_URL || req.nextUrl.origin
  const sessionId = req.nextUrl.searchParams.get('session_id')
  if (!sessionId) {
    return NextResponse.redirect(`${base}/#pricing`)
  }
  if (!process.env.STRIPE_SECRET_KEY || !process.env.PRO_COOKIE_SECRET) {
    return NextResponse.redirect(`${base}/#pricing`)
  }

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items'] })

    const paid = session.payment_status === 'paid' || session.status === 'complete'

    // 自分のPRICEで作られたチェックアウトか
    const priceId = process.env.STRIPE_PRICE_ID
    const lineMatches =
      !priceId || (session.line_items?.data || []).some(li => li.price?.id === priceId)

    // サブスクが現在有効か
    let subActive = true
    if (session.mode === 'subscription' && session.subscription) {
      const sub = await stripe.subscriptions.retrieve(String(session.subscription))
      subActive = sub.status === 'active' || sub.status === 'trialing'
    }

    if (paid && lineMatches && subActive) {
      const ref = String(session.id).slice(-16)
      return withProCookie(NextResponse.redirect(`${base}/success`), signPro({ src: 'stripe', ref }))
    }
  } catch {
    // 検証失敗時は料金セクションへ
  }
  return NextResponse.redirect(`${base}/#pricing`)
}
