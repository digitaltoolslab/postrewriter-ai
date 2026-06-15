'use client'

import { useState } from 'react'

const PLATFORM_ICONS: Record<string, string> = {
  'X (Twitter)': '𝕏',
  'Instagram': '📷',
  'LinkedIn': '💼',
  'Threads': '🧵',
  'TikTok': '🎵',
}

interface Props {
  results: Record<string, string>
  isPro?: boolean
}

export default function ResultsPanel({ results, isPro }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const handleCopy = async (platform: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(platform)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="mt-10 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink sm:text-2xl">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-base">✅</span>
          生成結果
        </h2>
        <span className="rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
          {Object.keys(results).length} 件
        </span>
      </div>

      {Object.entries(results).map(([platform, text]) => (
        <div key={platform} className="animate-fade-up rounded-3xl border border-brand-100 bg-white p-5 shadow-soft transition-shadow hover:shadow-soft-lg sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-lg" aria-hidden="true">
                {PLATFORM_ICONS[platform] ?? '📱'}
              </span>
              <span className="font-display font-bold text-ink">{platform}</span>
              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600">
                {text.length}字
              </span>
            </div>
            <button
              onClick={() => handleCopy(platform, text)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-all active:scale-95 ${
                copied === platform
                  ? 'bg-green-100 text-green-700'
                  : 'bg-brand-500 text-white shadow-soft hover:bg-brand-600'
              }`}
            >
              {copied === platform ? '✓ コピー済' : '📋 コピー'}
            </button>
          </div>
          <p className="whitespace-pre-wrap rounded-2xl bg-canvas p-4 text-[15px] leading-relaxed text-ink-soft">{text}</p>
        </div>
      ))}

      {/* 無料ユーザーへのPro導線（出力末尾のクレジット表記を消す動機づけ） */}
      {!isPro && (
        <a
          href={process.env.NEXT_PUBLIC_GUMROAD_PRO_URL || '#pricing'}
          target={process.env.NEXT_PUBLIC_GUMROAD_PRO_URL ? '_blank' : undefined}
          rel="noopener noreferrer"
          className="block rounded-3xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-5 text-center shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-soft-lg sm:p-6"
        >
          <p className="text-base font-bold text-ink">
            ✨ 出力末尾のクレジット表記を<span className="text-brand-600">消す</span>・回数無制限で使うなら
          </p>
          <p className="mt-1.5 text-sm text-ink-soft">
            <span className="font-display text-lg font-black text-brand-600">Pro（¥980/月）</span>
          </p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white shadow-soft">
            詳細を見る
            <span aria-hidden="true">→</span>
          </span>
        </a>
      )}
    </div>
  )
}
