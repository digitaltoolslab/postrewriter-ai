'use client'

import { useState } from 'react'

const PLATFORMS = ['X (Twitter)', 'Instagram', 'LinkedIn', 'Threads', 'TikTok']
const TONES = ['プロフェッショナル', 'カジュアル', '教育的', 'ユーモア']

const PLATFORM_ICONS: Record<string, string> = {
  'X (Twitter)': '𝕏',
  'Instagram': '📷',
  'LinkedIn': '💼',
  'Threads': '🧵',
  'TikTok': '🎵',
}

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

  const canSubmit = content.trim().length > 0 && selectedPlatforms.length > 0

  return (
    <div className="rounded-3xl border border-brand-100 bg-white p-6 shadow-soft-lg sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">コンテンツを変換する</h2>
          <p className="mt-1 text-sm text-ink-soft">下の3つを選んで「生成する」を押すだけ。</p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brand-100 bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-600">
          🆓 無料で使い放題（出力に小さなクレジット付き）
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        {/* 入力 */}
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">1</span>
            元になる文章
            <span className="text-brand-500">*</span>
          </label>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={'ブログ記事、アイデアメモ、箇条書きなど何でもOK\n\n例：「フリーランスを始めて3ヶ月。一番大切だと気づいたのは案件管理のルール化。週次レビューを導入したら収益が1.5倍になった。」'}
            rows={6}
            className="w-full resize-none rounded-2xl border border-brand-100 bg-canvas px-4 py-3.5 text-base leading-relaxed text-ink placeholder:text-ink-muted transition-all focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
          <div className="mt-1.5 text-right text-xs text-ink-muted">{content.length} 文字</div>
        </div>

        {/* プラットフォーム */}
        <div>
          <label className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">2</span>
            変換先のSNS
            <span className="text-xs font-normal text-ink-muted">（複数選択OK）</span>
          </label>
          <div className="flex flex-wrap gap-2.5">
            {PLATFORMS.map(p => {
              const active = selectedPlatforms.includes(p)
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all active:scale-95 ${
                    active
                      ? 'bg-brand-500 text-white shadow-glow'
                      : 'border border-brand-100 bg-white text-ink-soft hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  <span aria-hidden="true">{PLATFORM_ICONS[p] ?? '📱'}</span>
                  {p}
                  {active && <span aria-hidden="true" className="ml-0.5">✓</span>}
                </button>
              )
            })}
          </div>
        </div>

        {/* トーン・言語 */}
        <div>
          <label className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">3</span>
            トーンと言語
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-ink-soft">文章のトーン</span>
              <select
                value={tone}
                onChange={e => setTone(e.target.value)}
                className="w-full rounded-2xl border border-brand-100 bg-canvas px-4 py-3 text-base text-ink transition-all focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              >
                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-medium text-ink-soft">出力する言語</span>
              <select
                value={language}
                onChange={e => setLanguage(e.target.value as 'ja' | 'en' | 'both')}
                className="w-full rounded-2xl border border-brand-100 bg-canvas px-4 py-3 text-base text-ink transition-all focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              >
                <option value="ja">日本語</option>
                <option value="en">English</option>
                <option value="both">日英両方</option>
              </select>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-500 py-4 text-lg font-bold text-white shadow-glow transition-all hover:bg-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-brand-200 disabled:shadow-none"
        >
          <span aria-hidden="true">✨</span>
          投稿文を生成する
        </button>
        {!canSubmit && (
          <p className="text-center text-xs text-ink-muted">
            文章を入力し、SNSを1つ以上選ぶと生成できます。
          </p>
        )}
      </form>
    </div>
  )
}
