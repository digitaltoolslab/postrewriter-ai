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
}

export default function ResultsPanel({ results }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  const handleCopy = async (platform: string, text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(platform)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="mt-8 space-y-4">
      <h2 className="text-xl font-bold mb-4">✅ 生成結果</h2>
      {Object.entries(results).map(([platform, text]) => (
        <div key={platform} className="bg-gray-900 rounded-2xl border border-gray-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">{PLATFORM_ICONS[platform] ?? '📱'}</span>
              <span className="font-bold">{platform}</span>
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                {text.length}字
              </span>
            </div>
            <button
              onClick={() => handleCopy(platform, text)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                copied === platform
                  ? 'bg-green-500/20 text-green-400'
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
              }`}
            >
              {copied === platform ? '✓ コピー済' : '📋 コピー'}
            </button>
          </div>
          <p className="text-gray-300 text-sm whitespace-pre-wrap leading-relaxed">{text}</p>
        </div>
      ))}
    </div>
  )
}
