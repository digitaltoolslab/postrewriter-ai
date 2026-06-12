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
        setMessage('Proが有効になりました 🎉 ウォーターマークなしで無制限にご利用いただけます。')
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
    <section className="max-w-2xl mx-auto px-4 pb-16 -mt-8">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-sm font-bold mb-1">Proライセンスをお持ちですか？</h3>
        <p className="text-xs text-gray-400 mb-4">
          購入時に発行されたライセンスキーを入力すると、このブラウザでProが有効になります。
        </p>
        <div className="flex gap-2">
          <input
            value={license}
            onChange={e => setLicense(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') activate() }}
            placeholder="ライセンスキー（例: XXXXXXXX-XXXXXXXX-…）"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500 transition-colors"
          />
          <button
            onClick={activate}
            disabled={status === 'loading' || !license.trim()}
            className="bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold px-5 rounded-xl text-sm transition-colors whitespace-nowrap"
          >
            {status === 'loading' ? '確認中…' : '有効化'}
          </button>
        </div>
        {message && (
          <p className={`text-xs mt-3 ${status === 'ok' ? 'text-green-400' : 'text-red-400'}`}>{message}</p>
        )}
      </div>
    </section>
  )
}
