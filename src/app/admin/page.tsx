'use client'

import { useEffect, useState } from 'react'

interface Stats {
  stripe: { activeSubscriptions: number; mrr: number; totalRevenue: number }
  gumroad: { sales: number; revenue: number }
  anthropic: { costJPY: number; costUSD: number }
}

const USD_TO_JPY = 150

function toJPY(usd: number) {
  return Math.round(usd * USD_TO_JPY)
}

export default function AdminDashboard() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === (process.env.NEXT_PUBLIC_ADMIN_PASS ?? 'admin2026')) {
      setAuthed(true)
    } else {
      setAuthError('パスワードが違います')
    }
  }

  useEffect(() => {
    if (!authed) return
    setLoading(true)
    Promise.all([
      fetch('/api/admin/stripe-stats').then(r => r.json()),
      fetch('/api/admin/gumroad-stats').then(r => r.json()),
      fetch('/api/admin/anthropic-cost').then(r => r.json()),
    ])
      .then(([stripe, gumroad, anthropic]) => setStats({ stripe, gumroad, anthropic }))
      .finally(() => setLoading(false))
  }, [authed])

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-950">
        <form onSubmit={handleAuth} className="bg-gray-900 border border-gray-800 rounded-2xl p-8 w-80 space-y-4">
          <h1 className="text-xl font-bold text-center">管理画面</h1>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="パスワード"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
          />
          {authError && <p className="text-red-400 text-sm">{authError}</p>}
          <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-2.5 rounded-xl">
            ログイン
          </button>
        </form>
      </main>
    )
  }

  const stripeMRR = toJPY(stats?.stripe.mrr ?? 0)
  const gumroadRevenue = stats?.gumroad.revenue ?? 0
  const totalRevenue = stripeMRR + gumroadRevenue
  const totalCost = stats?.anthropic.costJPY ?? 0
  const netProfit = totalRevenue - totalCost

  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

  return (
    <main className="min-h-screen bg-gray-950 p-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">収支ダッシュボード</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">{currentMonth}</span>
            {loading && <span className="text-xs text-brand-500 animate-pulse">取得中…</span>}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard label="月間収益" value={`¥${totalRevenue.toLocaleString()}`} sub="Stripe + Gumroad" color="brand" />
          <KPICard label="純利益" value={`¥${netProfit.toLocaleString()}`} sub="経費差引後" color={netProfit >= 0 ? 'green' : 'red'} />
          <KPICard label="有料会員" value={`${stats?.stripe.activeSubscriptions ?? '…'}人`} sub="$9/月サブスク" color="purple" />
          <KPICard label="APIコスト" value={`¥${totalCost.toLocaleString()}`} sub={`$${stats?.anthropic.costUSD ?? 0}`} color="gray" />
        </div>

        {/* Revenue Breakdown */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="font-bold mb-4">収益内訳</h2>
            <div className="space-y-3">
              <RevenueRow
                label="PostRewriter AI Pro（Stripe）"
                amount={stripeMRR}
                detail={`${stats?.stripe.activeSubscriptions ?? 0}人 × $9`}
              />
              <RevenueRow
                label="プロンプト集（Gumroad）"
                amount={gumroadRevenue}
                detail={`${stats?.gumroad.sales ?? 0}件 × ¥980`}
              />
              <div className="border-t border-gray-700 pt-3 flex justify-between font-bold">
                <span>合計</span>
                <span className="text-brand-500">¥{totalRevenue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="font-bold mb-4">経費内訳</h2>
            <div className="space-y-3">
              <RevenueRow label="Anthropic API（自動取得）" amount={totalCost} detail="従量課金" />
              <RevenueRow label="Vercel" amount={0} detail="無料プラン" />
              <div className="border-t border-gray-700 pt-3 flex justify-between font-bold">
                <span>合計</span>
                <span className="text-red-400">¥{totalCost.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Stripeダッシュボード', url: 'https://dashboard.stripe.com' },
            { label: 'Gumroadダッシュボード', url: 'https://app.gumroad.com/dashboard' },
            { label: 'Anthropic使用量', url: 'https://console.anthropic.com/settings/usage' },
            { label: 'Vercelダッシュボード', url: 'https://vercel.com/dashboard' },
          ].map(link => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-4 py-2 rounded-xl transition-colors"
            >
              {link.label} →
            </a>
          ))}
        </div>

        <p className="text-xs text-gray-600 text-center">
          すべてのデータは自動取得。ページを開くたびに最新データに更新されます。
        </p>
      </div>
    </main>
  )
}

function KPICard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  const colorMap: Record<string, string> = {
    brand: 'text-brand-500', green: 'text-green-400', red: 'text-red-400',
    purple: 'text-purple-400', gray: 'text-gray-400',
  }
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${colorMap[color]}`}>{value}</p>
      <p className="text-xs text-gray-500 mt-1">{sub}</p>
    </div>
  )
}

function RevenueRow({ label, amount, detail }: { label: string; amount: number; detail: string }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm">{label}</p>
        <p className="text-xs text-gray-500">{detail}</p>
      </div>
      <span className="font-medium">¥{amount.toLocaleString()}</span>
    </div>
  )
}
