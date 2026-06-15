'use client'

const PLANS = [
  {
    name: 'Free',
    price: '¥0',
    period: '/月',
    description: 'まずは気軽に試したい方へ',
    features: ['回数無制限で利用OK', '全5プラットフォーム対応', '日英両対応', '出力にクレジット表記あり'],
    cta: '無料で始める',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '¥980',
    period: '/月',
    description: '本格的に運用したい方へ',
    features: ['回数無制限で利用OK', '全5プラットフォーム対応', '日英両対応', 'クレジット表記なし', '生成履歴の保存', '優先サポート'],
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
    <section id="pricing" className="scroll-mt-20 bg-gradient-to-b from-white to-canvas">
      <div className="mx-auto max-w-content px-5 py-16">
        <div className="mb-12 text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-brand-500">PRICING</span>
          <h2 className="mt-2 font-display text-2xl font-black text-ink sm:text-4xl">シンプルな料金プラン</h2>
          <p className="mt-3 text-ink-soft">まずは無料で試して、気に入ったらアップグレード。いつでも解約できます。</p>
        </div>

        <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
          {PLANS.map(plan => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-3xl p-7 transition-all sm:p-8 ${
                plan.highlight
                  ? 'border-2 border-brand-500 bg-white shadow-soft-lg md:scale-[1.03]'
                  : 'border border-brand-100 bg-white shadow-soft'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-1.5 text-xs font-bold text-white shadow-glow">
                  ⭐ おすすめ
                </div>
              )}
              <div className="mb-5">
                <h3 className="font-display text-lg font-bold text-ink">{plan.name}</h3>
                <p className="mt-0.5 text-sm text-ink-muted">{plan.description}</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-black text-ink sm:text-5xl">{plan.price}</span>
                  <span className="text-ink-muted">{plan.period}</span>
                </div>
              </div>
              <ul className="mb-7 flex-1 space-y-3">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-ink-soft">
                    <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              {plan.highlight ? (
                <button
                  onClick={handleUpgrade}
                  className="w-full rounded-2xl bg-brand-500 py-3.5 text-base font-bold text-white shadow-glow transition-all hover:bg-brand-600 active:scale-[0.98]"
                >
                  {plan.cta}
                </button>
              ) : (
                <a
                  href="#tool"
                  className="block w-full rounded-2xl border border-brand-200 bg-white py-3.5 text-center text-base font-bold text-ink-soft transition-all hover:border-brand-300 hover:text-brand-600 active:scale-[0.98]"
                >
                  {plan.cta}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
