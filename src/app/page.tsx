'use client'

import { useState } from 'react'
import RewriterForm from '@/components/RewriterForm'
import ResultsPanel from '@/components/ResultsPanel'
import PricingSection from '@/components/PricingSection'
import LicenseActivation from '@/components/LicenseActivation'

export default function Home() {
  const [results, setResults] = useState<Record<string, string> | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isPro, setIsPro] = useState(false)

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-900 to-gray-950 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block bg-brand-500/20 text-brand-500 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-brand-500/30">
            🚀 Claude AI 搭載
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            1つの記事を<br />
            <span className="text-brand-500">5プラットフォーム</span>に<br />
            自動変換
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            ブログ記事・アイデア・メモを入力するだけ。<br />
            X・Instagram・LinkedIn・Threads・TikTok用の投稿を一瞬で生成します。
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-400 mb-10">
            {['⚡ 30秒で生成', '🌍 日英両対応', '📋 ワンクリックコピー', '🆓 無料で使い放題'].map(f => (
              <span key={f} className="bg-gray-800 px-3 py-1.5 rounded-full">{f}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Tool */}
      <section className="max-w-4xl mx-auto px-4 py-12">
        <RewriterForm onResults={(r, pro) => { setResults(r); setIsPro(!!pro) }} onLoading={setIsLoading} />
        {isLoading && (
          <div className="mt-8 flex items-center justify-center gap-3 text-gray-400">
            <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <span>Claude AIが生成中...</span>
          </div>
        )}
        {results && !isLoading && <ResultsPanel results={results} isPro={isPro} />}
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">使い方はたった3ステップ</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { step: '1', icon: '📝', title: 'コンテンツを入力', desc: 'ブログ記事、アイデアメモ、箇条書き、何でもOK' },
            { step: '2', icon: '🤖', title: 'AIが自動変換', desc: 'Claude AIが各プラットフォームの特性に合わせて最適化' },
            { step: '3', icon: '📋', title: 'コピーして投稿', desc: '各プラットフォーム用のテキストをワンクリックでコピー' },
          ].map(item => (
            <div key={item.step} className="text-center p-6 bg-gray-900 rounded-2xl border border-gray-800">
              <div className="text-4xl mb-4">{item.icon}</div>
              <div className="text-brand-500 font-bold text-sm mb-2">STEP {item.step}</div>
              <h3 className="text-lg font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <PricingSection />

      {/* License activation (Gumroad購入者の解錠) */}
      <LicenseActivation />

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm">
        <p>PostRewriter AI &copy; 2026 | Powered by Claude AI</p>
      </footer>
    </main>
  )
}
