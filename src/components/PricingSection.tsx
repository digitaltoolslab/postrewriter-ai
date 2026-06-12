'use client'

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '/月',
    features: ['回数無制限で利用OK', '全5プラットフォーム対応', '日英両対応', '出力にクレジット表記あり'],
    cta: '無料で始める',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/月',
    features: ['無制限利用', '全5プラットフォーム対応', '日英両対応', 'ウォーターマークなし', '生成履歴保存', '優先サポート'],
    cta: 'Proにアップグレード',
    highlight: true,
  },
]

export default function PricingSection() {
  const handleUpgrade = async () => {
    // 決済レール優先: Gumroad(本人確認不要・現行稼働) → Stripe(本人確認完了後)
    const gumroad = process.env.NEXT_PUBLIC_GUMROAD_PRO_URL
    if (gumroad) {
      window.location.href = gumroad
      return
    }
    const res = await fetch('/api/checkout', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  return (
    <section className="max-w-4xl mx-auto px-4 py-16">
      <h2 className="text-3xl font-bold text-center mb-4">シンプルな料金プラン</h2>
      <p className="text-center text-gray-400 mb-12">まず無料で試して、気に入ったらアップグレード</p>

      <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
        {PLANS.map(plan => (
          <div
            key={plan.name}
            className={`rounded-2xl p-6 border ${
              plan.highlight
                ? 'bg-brand-500/10 border-brand-500 relative'
                : 'bg-gray-900 border-gray-800'
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                おすすめ
              </div>
            )}
            <div className="mb-4">
              <h3 className="text-lg font-bold">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-gray-400">{plan.period}</span>
              </div>
            </div>
            <ul className="space-y-2.5 mb-6">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                  <span className="text-green-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <button
              onClick={plan.highlight ? handleUpgrade : undefined}
              className={`w-full py-3 rounded-xl font-bold transition-colors ${
                plan.highlight
                  ? 'bg-brand-500 hover:bg-brand-600 text-white'
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              }`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
