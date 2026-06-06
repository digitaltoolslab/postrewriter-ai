import { NextRequest, NextResponse } from 'next/server'

// Vercel KV（Redis）を使って月次トークン累計を記録
// 環境変数 KV_REST_API_URL と KV_REST_API_TOKEN が必要（Vercelで自動設定）

async function kvGet(key: string): Promise<number> {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) return 0
  try {
    const res = await fetch(`${url}/get/${key}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    return Number(data.result ?? 0)
  } catch {
    return 0
  }
}

async function kvIncrBy(key: string, amount: number): Promise<void> {
  const url = process.env.KV_REST_API_URL
  const token = process.env.KV_REST_API_TOKEN
  if (!url || !token) return
  await fetch(`${url}/incrby/${key}/${amount}`, {
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {})
}

function monthKey() {
  const now = new Date()
  return `usage:${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// POST: トークン使用量を記録
export async function POST(req: NextRequest) {
  const { inputTokens = 0, outputTokens = 0 } = await req.json()
  const key = monthKey()
  await Promise.all([
    kvIncrBy(`${key}:input`, inputTokens),
    kvIncrBy(`${key}:output`, outputTokens),
  ])
  return NextResponse.json({ ok: true })
}

// GET: 当月の累計を返す
export async function GET() {
  const key = monthKey()
  const [inputTokens, outputTokens] = await Promise.all([
    kvGet(`${key}:input`),
    kvGet(`${key}:output`),
  ])
  return NextResponse.json({ inputTokens, outputTokens })
}
