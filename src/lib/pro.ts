import crypto from 'crypto'

// Pro判定クッキーの署名/検証。値を固定 '1' にすると誰でも偽造できてしまうため、
// HMAC-SHA256 署名付きトークン（payload=発行元/識別子/有効期限）にして改ざんを防ぐ。
// SECRET 未設定時は verifyPro が常に false（=フェイルクローズ。全員無料=透かしあり扱い）。
export const PRO_COOKIE = 'pr_pro'
export const MAX_AGE_DAYS = 30

const SECRET = process.env.PRO_COOKIE_SECRET || ''

type ProPayload = { src: 'gumroad' | 'stripe'; ref: string; exp: number }

export function signPro(input: { src: 'gumroad' | 'stripe'; ref: string; days?: number }): string {
  const payload: ProPayload = {
    src: input.src,
    ref: input.ref,
    exp: Math.floor(Date.now() / 1000) + (input.days ?? MAX_AGE_DAYS) * 86400,
  }
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url')
  return `${body}.${sig}`
}

export function verifyPro(token?: string | null): boolean {
  if (!token || !SECRET) return false
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return false
  const body = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = crypto.createHmac('sha256', SECRET).update(body).digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as ProPayload
    return typeof payload.exp === 'number' && payload.exp > Math.floor(Date.now() / 1000)
  } catch {
    return false
  }
}
