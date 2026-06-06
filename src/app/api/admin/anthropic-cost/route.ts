import { NextResponse } from 'next/server'

// Anthropic料金（2026年時点）
const PRICE_PER_M_INPUT = 0.80   // claude-haiku-4-5: $0.80/M input tokens
const PRICE_PER_M_OUTPUT = 4.00  // claude-haiku-4-5: $4.00/M output tokens
const USD_TO_JPY = 150

export async function GET() {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) return NextResponse.json({ costJPY: 0, costUSD: 0, error: 'No key' })

    // 当月の範囲
    const now = new Date()
    const startDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`

    const res = await fetch('https://api.anthropic.com/v1/usage', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      // Usage APIが使えない場合はアプリ内記録にフォールバック
      return getLocalUsage()
    }

    const data = await res.json()

    // 当月分のみ集計
    const thisMonth = (data.usage ?? []).filter((u: { date: string }) =>
      u.date >= startDate
    )

    const inputTokens = thisMonth.reduce((s: number, u: { input_tokens: number }) => s + (u.input_tokens ?? 0), 0)
    const outputTokens = thisMonth.reduce((s: number, u: { output_tokens: number }) => s + (u.output_tokens ?? 0), 0)

    const costUSD =
      (inputTokens / 1_000_000) * PRICE_PER_M_INPUT +
      (outputTokens / 1_000_000) * PRICE_PER_M_OUTPUT

    const costJPY = Math.round(costUSD * USD_TO_JPY)

    return NextResponse.json({ costJPY, costUSD: Math.round(costUSD * 100) / 100, inputTokens, outputTokens })
  } catch {
    return getLocalUsage()
  }
}

// フォールバック：アプリ内のトークン記録から計算
async function getLocalUsage() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/admin/usage-log`, { cache: 'no-store' })
    const { inputTokens = 0, outputTokens = 0 } = await res.json()
    const costUSD =
      (inputTokens / 1_000_000) * PRICE_PER_M_INPUT +
      (outputTokens / 1_000_000) * PRICE_PER_M_OUTPUT
    const costJPY = Math.round(costUSD * USD_TO_JPY)
    return NextResponse.json({ costJPY, costUSD, inputTokens, outputTokens, source: 'local' })
  } catch {
    return NextResponse.json({ costJPY: 0, costUSD: 0 })
  }
}
