import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { verifyPro, PRO_COOKIE } from '@/lib/pro'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const PLATFORM_INSTRUCTIONS: Record<string, string> = {
  'X (Twitter)': '140字以内。書き出しで掴む。ハッシュタグ2〜3個。改行を効果的に使う。',
  'Instagram': '最初の2行で読者を引きつける。箇条書きや絵文字を適度に使用。ハッシュタグ15〜20個を末尾に。300〜500字。',
  'LinkedIn': 'プロフェッショナルなトーン。問いかけで始める。洞察・データを含める。300〜600字。ハッシュタグ3〜5個。',
  'Threads': 'Xより少し長め（200〜400字）。会話的なトーン。絵文字を軽く使用。',
  'TikTok': '動画の概要・台本として使える形式。フック（最初の3秒で伝えること）を明記。箇条書きで構成。150〜300字。',
}

const VALID_PLATFORMS = Object.keys(PLATFORM_INSTRUCTIONS)
const MAX_CONTENT_LENGTH = 6000

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body) {
    return NextResponse.json({ error: 'リクエストが不正です。' }, { status: 400 })
  }
  const { content, platforms, tone, language } = body

  // 入力検証（過大入力によるAPIコスト膨張・不正入力を抑止）
  if (typeof content !== 'string' || !content.trim()) {
    return NextResponse.json({ error: 'コンテンツを入力してください。' }, { status: 400 })
  }
  if (content.length > MAX_CONTENT_LENGTH) {
    return NextResponse.json({ error: `コンテンツが長すぎます（最大${MAX_CONTENT_LENGTH}文字）。` }, { status: 400 })
  }
  const selected: string[] = Array.isArray(platforms)
    ? platforms.filter((p: unknown): p is string => typeof p === 'string' && VALID_PLATFORMS.includes(p))
    : []
  if (selected.length === 0) {
    return NextResponse.json({ error: '変換先プラットフォームを選択してください。' }, { status: 400 })
  }
  const safeTone = typeof tone === 'string' && tone.trim() ? tone.trim().slice(0, 40) : 'プロフェッショナル'

  const langInstruction =
    language === 'both' ? '日本語版と英語版の両方を生成してください。'
    : language === 'en' ? '英語で生成してください。'
    : '日本語で生成してください。'

  const platformInstructions = selected
    .map((p: string) => `【${p}】\n${PLATFORM_INSTRUCTIONS[p] ?? '適切な形式で。'}`)
    .join('\n\n')

  const systemPrompt = `あなたはプロのSNSマーケターです。
トーン：${safeTone}
${langInstruction}

各プラットフォームの特性に合わせてコンテンツを最適化してください。
出力はJSON形式のみ。余計な説明は不要。`

  const userPrompt = `以下のコンテンツを各プラットフォーム向けに変換してください：

---
${content}
---

プラットフォームごとの指示：
${platformInstructions}

出力形式（JSONのみ）：
{
  ${selected.map((p: string) => `"${p}": "投稿テキスト"`).join(',\n  ')}
}`

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const rawText = message.content[0].type === 'text' ? message.content[0].text : ''

  // トークン使用量をログに記録（コスト計算用）。NEXT_PUBLIC_URL未設定時は自己fetchをスキップ。
  const usage = message.usage
  if (process.env.NEXT_PUBLIC_URL) {
    await fetch(`${process.env.NEXT_PUBLIC_URL}/api/admin/usage-log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputTokens: usage.input_tokens,
        outputTokens: usage.output_tokens,
      }),
    }).catch(() => {}) // ログ失敗しても本体は止めない
  }

  const jsonMatch = rawText.match(/\{[\s\S]*\}/)
  let parsed: Record<string, unknown> = {}
  if (jsonMatch) {
    try {
      parsed = JSON.parse(jsonMatch[0])
    } catch {
      parsed = {}
    }
  }

  // 値を必ず文字列へ正規化（オブジェクト/配列が混じるとフロントが実行時クラッシュするため）＋選択キーのみ採用
  const results: Record<string, string> = {}
  for (const k of selected) {
    const v = parsed[k]
    results[k] =
      typeof v === 'string' ? v : v == null ? '' : Array.isArray(v) ? v.join('\n') : JSON.stringify(v)
  }

  // Pro判定: 決済(Gumroadライセンス or Stripe)成功後に /api/pro/activate が付与する署名付きクッキー pr_pro を検証。
  const isPro = verifyPro(req.cookies.get(PRO_COOKIE)?.value)
  if (!isPro) {
    const url = process.env.NEXT_PUBLIC_URL || 'https://heroic-licorice-67b225.netlify.app'
    const credit = `\n\n— ✨ Powered by PostRewriter AI（1記事→5SNSに自動変換 / 無料）→ ${url}`
    for (const k of Object.keys(results)) {
      if (results[k]) results[k] += credit
    }
  }

  return NextResponse.json({ results, isPro })
}
