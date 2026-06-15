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
    <main className="overflow-x-hidden">
      {/* ヘッダー */}
      <header className="sticky top-0 z-30 border-b border-brand-100/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-content items-center justify-between px-5 py-3.5">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-base font-bold text-white shadow-glow">
              PR
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-ink">PostRewriter AI</span>
          </a>
          <nav className="flex items-center gap-1.5">
            <a href="#pricing" className="hidden rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600 sm:block">
              料金
            </a>
            <a href="#tool" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-white shadow-soft transition-all hover:bg-brand-600 active:scale-95">
              無料で試す
            </a>
          </nav>
        </div>
      </header>

      {/* ヒーロー */}
      <section id="top" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl animate-float-slow" aria-hidden="true" />
        <div className="relative mx-auto max-w-content px-5 pb-12 pt-12 text-center sm:pt-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-brand-600 shadow-soft">
            <span className="flex h-2 w-2 rounded-full bg-brand-500 animate-pulse-soft" />
            Claude AI 搭載・登録不要
          </div>
          <h1 className="font-display text-[2.1rem] font-black leading-[1.18] tracking-tight text-ink text-balance sm:text-6xl">
            1つの記事を、<br className="sm:hidden" />
            <span className="relative inline-block">
              <span className="relative z-10 text-brand-500">5つのSNS投稿</span>
              <span className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-full bg-brand-200/70" aria-hidden="true" />
            </span>
            に<br />
            まとめて自動変換。
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            ブログ記事・アイデア・メモを貼るだけ。<br className="hidden sm:block" />
            X・Instagram・LinkedIn・Threads・TikTok 向けの投稿文を、AIが一瞬でつくります。
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <a
              href="#tool"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 px-8 py-4 text-base font-bold text-white shadow-glow transition-all hover:bg-brand-600 active:scale-[0.98] sm:w-auto"
            >
              無料で投稿をつくる
              <span aria-hidden="true">→</span>
            </a>
            <a
              href="#how"
              className="inline-flex w-full items-center justify-center rounded-2xl border border-brand-200 bg-white px-8 py-4 text-base font-bold text-ink-soft shadow-soft transition-all hover:border-brand-300 hover:text-brand-600 sm:w-auto"
            >
              使い方を見る
            </a>
          </div>

          <div className="mt-9 flex flex-wrap justify-center gap-2.5 text-sm font-medium text-ink-soft">
            {['⚡ 約30秒で生成', '🌍 日英両対応', '📋 ワンクリックでコピー', '🆓 無料で使い放題'].map(f => (
              <span key={f} className="rounded-full border border-brand-100 bg-white/80 px-3.5 py-1.5 shadow-soft">
                {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ツール */}
      <section id="tool" className="mx-auto max-w-content scroll-mt-20 px-5 py-10 sm:py-14">
        <RewriterForm onResults={(r, pro) => { setResults(r); setIsPro(!!pro) }} onLoading={setIsLoading} />
        {isLoading && (
          <div className="mt-8 flex flex-col items-center justify-center gap-3 rounded-3xl border border-brand-100 bg-white py-10 text-center shadow-soft">
            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-500" />
            <span className="font-medium text-ink-soft">Claude AI が投稿文を作成中です…</span>
            <span className="text-sm text-ink-muted">そのままお待ちください（約30秒）</span>
          </div>
        )}
        {results && !isLoading && <ResultsPanel results={results} isPro={isPro} />}
      </section>

      {/* 使い方 */}
      <section id="how" className="mx-auto max-w-content scroll-mt-20 px-5 py-14 sm:py-16">
        <div className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-wider text-brand-500">HOW IT WORKS</span>
          <h2 className="mt-2 font-display text-2xl font-black text-ink sm:text-4xl">使い方は、たった3ステップ</h2>
          <p className="mt-3 text-ink-soft">むずかしい設定はありません。スマホだけで完結します。</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { step: '1', icon: '📝', title: 'コンテンツを入力', desc: 'ブログ記事、アイデアメモ、箇条書き。手元の文章を貼り付けるだけでOK。' },
            { step: '2', icon: '🤖', title: 'AIが自動で変換', desc: 'Claude AI が各SNSの特性に合わせて、文字数も雰囲気もぴったりに最適化。' },
            { step: '3', icon: '📋', title: 'コピーして投稿', desc: '気に入った投稿文をワンクリックでコピー。あとは貼って投稿するだけ。' },
          ].map(item => (
            <div key={item.step} className="group relative rounded-3xl border border-brand-100 bg-white p-7 text-center shadow-soft transition-all hover:-translate-y-1 hover:shadow-soft-lg">
              <span className="absolute right-5 top-4 font-display text-5xl font-black text-brand-50 transition-colors group-hover:text-brand-100">
                {item.step}
              </span>
              <div className="relative mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-3xl">
                {item.icon}
              </div>
              <div className="relative mb-1.5 text-xs font-bold tracking-wider text-brand-500">STEP {item.step}</div>
              <h3 className="relative mb-2 font-display text-lg font-bold text-ink">{item.title}</h3>
              <p className="relative text-sm leading-relaxed text-ink-soft">{item.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a
            href="#tool"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-500 px-8 py-3.5 text-base font-bold text-white shadow-glow transition-all hover:bg-brand-600 active:scale-[0.98]"
          >
            さっそく無料で試す
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      {/* 料金 */}
      <PricingSection />

      {/* ライセンス有効化（Gumroad購入者の解錠） */}
      <LicenseActivation />

      {/* フッター */}
      <footer className="border-t border-brand-100 bg-white">
        <div className="mx-auto flex max-w-content flex-col items-center gap-3 px-5 py-10 text-center">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white">
              PR
            </span>
            <span className="font-display font-bold text-ink">PostRewriter AI</span>
          </div>
          <p className="text-sm text-ink-muted">運営: Digital Tools Lab</p>
          <p className="text-xs text-ink-muted">&copy; 2026 PostRewriter AI ｜ Powered by Claude AI</p>
        </div>
      </footer>
    </main>
  )
}
