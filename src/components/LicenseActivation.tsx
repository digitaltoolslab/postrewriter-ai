'use client'

import { useState } from 'react'

// Gumroadで購入時に発行されるライセンスキーを入力 → /api/pro/activate で検証 → pr_pro クッキー付与。
// これにより無料出力のクレジット(透かし)が外れ、無制限になる。Stripe本人確認待ちでも稼働する解錠導線。
export default function LicenseActivation() {
  const [license, setLicense] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const activate = async () => {
    const key = license.trim()
    if (!key) return
    setStatus('loading')
    setMessage('')
    try {
      const res = await fetch('/api/pro/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ license: key }),
      })
      const data = await res.json()
      if (data.ok) {
        setStatus('ok')
        setMessage('Proが有効になりました 🎉 クレジット表記なしで無制限にご利用いただけます。')
      } else {
        setStatus('error')
        setMessage(data.error || 'ライセンスを確認できませんでした。')
      }
    } catch {
      setStatus('error')
      setMessage('通信エラーが発生しました。時間をおいて再度お試しください。')
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-5 py-14">
      <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-brand-50 text-xl" aria-hidden="true">🔑</span>
          <div>
            <h3 className="font-display text-base font-bold text-ink">Proライセンスをお持ちですか？</h3>
            <p className="mt-0.5 text-sm text-ink-soft">
              購入時のライセンスキーを入力すると、このブラウザでProが有効になります。
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            value={license}
            onChange={e => setLicense(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') activate() }}
            placeholder="ライセンスキー（例: XXXXXXXX-XXXXXXXX-…）"
            className="flex-1 rounded-2xl border border-brand-100 bg-canvas px-4 py-3 text-base text-ink placeholder:text-ink-muted transition-all focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
          <button
            onClick={activate}
            disabled={status === 'loading' || !license.trim()}
            className="whitespace-nowrap rounded-2xl bg-brand-500 px-6 py-3 text-base font-bold text-white shadow-soft transition-all hover:bg-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-brand-200 disabled:shadow-none"
          >
            {status === 'loading' ? '確認中…' : '有効化する'}
          </button>
        </div>
        {message && (
          <p className={`mt-3 rounded-2xl px-4 py-2.5 text-sm font-medium ${status === 'ok' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
