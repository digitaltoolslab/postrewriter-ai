import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const PLATFORM_INSTRUCTIONS: Record<string, string> = {
  'X (Twitter)': '140字以内。書き出しで掴む。ハッシュタグ2〜3個。改行を効果的に使う。',
  'Instagram': '最初の2行で読者を引きつける。箇条書きや絵文字を適度に使用。ハッシュタグ15〜20個を末尾に。300〜500字。',
  'LinkedIn': 'プロフェッショナルなトーン。問いかけで始める。洞察・データを含める。300〜600字。ハッシュタグ3〜5個。',
  'Threads': 'Xより少し長め（200〜400字）。会話的なトーン。絵文字を軽く使用。',
  'TikTok': '動画の概要・台本として使える形式。フック（最初の3秒で伝えること）を明記。箇条書きで構成。150〜300字。',
}

export async function POST(req: NextRequest) {
  const { content, platforms, tone, language } = await req.json()

  const langInstruction =
    language === 'both' ? '日本語版と英語版の両方を生成してください。'
    : language === 'en' ? '英語で生成してください。'
    : '日本語で生成してください。'

  const platformInstructions = platforms
    .map((p: string) => `【${p}】\n${PLATFORM_INSTRUCTIONS[p] ?? '適切な形式で。'}`)
    .join('\n\n')

  const systemPrompt = `あなたはプロのSNSマーケターです。
トーン：${tone}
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
  ${platforms.map((p: string) => `"${p}": "投稿テキスト"`).join(',\n  ')}
}`

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const rawText = message.content[0].type === 'text' ? message.content[0].text : ''

  // トークン使用量をログに記録（コスト計算用）
  const usage = message.usage
  await fetch(`${process.env.NEXT_PUBLIC_URL}/api/admin/usage-log`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      inputTokens: usage.input_tokens,
      outputTokens: usage.output_tokens,
    }),
  }).catch(() => {}) // ログ失敗しても本体は止めない

  const jsonMatch = rawText.match(/\{[\s\S]*\}/)
  const results = jsonMatch ? JSON.parse(jsonMatch[0]) : {}

  return NextResponse.json({ results })
}
