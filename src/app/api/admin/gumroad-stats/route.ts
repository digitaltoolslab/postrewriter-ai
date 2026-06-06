import { NextResponse } from 'next/server'

const GUMROAD_UNIT_PRICE_JPY = 980

export async function GET() {
  try {
    const token = process.env.GUMROAD_ACCESS_TOKEN
    if (!token) return NextResponse.json({ sales: 0, revenue: 0, error: 'No token' })

    // 当月の開始日を取得
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    const res = await fetch(
      `https://api.gumroad.com/v2/sales?after=${monthStart}&access_token=${token}`,
      { next: { revalidate: 3600 } } // 1時間キャッシュ
    )
    const data = await res.json()

    if (!data.success) return NextResponse.json({ sales: 0, revenue: 0 })

    const sales: number = data.sales?.length ?? 0
    const revenue = sales * GUMROAD_UNIT_PRICE_JPY

    return NextResponse.json({ sales, revenue })
  } catch (e) {
    return NextResponse.json({ sales: 0, revenue: 0 })
  }
}
