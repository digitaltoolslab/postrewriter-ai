'use client'

import { useState } from 'react'

const PLATFORMS = ['X (Twitter)', 'Instagram', 'LinkedIn', 'Threads', 'TikTok']
const TONES = ['プロフェッショナル', 'カジュアル', '教育的', 'ユーモア']

interface Props {
  onResults: (results: Record<string, string>, isPro?: boolean) => void
  onLoading: (loading: boolean) => void
}

export default function RewriterForm({ onResults, onLoading }: Props) {
  const [content, setContent] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['X (Twitter)', 'Instagram'])
  const [tone, setTone] = useState('プロフェッショナル')
  const [language, setLanguage] = useState<'ja' | 'en' | 'both'>('ja')

  const togglePlatform = (p: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || selectedPlatforms.length === 0) return

    onLoading(true)
    try {
      const res = await fetch('/api/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, platforms: selectedPlatforms, tone, language }),
      })
      const data = await res.json()
      if (!res.ok || !data.results) {
        alert(data.error || 'エラーが発生しました。もう一度お試しください。')
        return
      }
      onResults(data.results, data.isPro)
    } catch {
      alert('エラーが発生しました。もう一度お試しください。')
    } finally {
      onLoading(false)
    }
  }

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">コンテンツを変換する</h2>
        <span className="text-sm text-gray-400 bg-gray-800 px-3 py-1 rounded-full">
          無料で使い放題（出力に小さなクレジット付き）
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Input */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            元コンテンツ <span className="text-red-400">*</span>
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="ブログ記事、アイデアメモ、箇条書きなど何でもOK&#10;&#10;例：「フリーランスを始めて3ヶ月。一番大切だと気づいたのは案件管理のルール化。週次レビューを導入したら収益が1.5倍になった。」"
            rows={6}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-brand-500 transition-colors"
          />
          <div className="text-right text-xs text-gray-500 mt-1">{content.length} 文字</div>
        </div>

        {/* Platforms */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">変換先プラットフォーム</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => togglePlatform(p)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedPlatforms.includes(p)
                    ? 'bg-brand-500 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Tone & Language */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">トーン</label>
            <select
              value={tone}
              onChange={e => setTone(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            >
              {TONES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">言語</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as 'ja' | 'en' | 'both')}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            >
              <option value="ja">日本語</option>
              <option value="en">English</option>
              <option value="both">日英両方</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={!content.trim() || selectedPlatforms.length === 0}
          className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors text-lg"
        >
          ✨ 生成する
        </button>
      </form>
    </div>
  )
}
