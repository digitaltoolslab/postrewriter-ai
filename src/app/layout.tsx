import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PostRewriter AI｜1記事を5プラットフォーム向けに自動変換',
  description: 'ブログ記事やアイデアを入力するだけで、X・Instagram・LinkedIn・Threads・TikTok用の投稿に自動変換。フリーランス・副業ワーカーのSNS運用を10倍速に。',
  keywords: 'SNS投稿 自動生成, Claude AI, コンテンツリパーパス, X投稿, Instagram, LinkedIn',
  openGraph: {
    title: 'PostRewriter AI',
    description: '1記事を5プラットフォーム向けに自動変換するAIツール',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body className="bg-canvas text-ink min-h-screen antialiased selection:bg-brand-200">
        {children}
      </body>
    </html>
  )
}
