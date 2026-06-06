export default function SuccessPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="max-w-md w-full text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-3xl font-bold mb-4">Proプランへようこそ！</h1>
        <p className="text-gray-400 mb-8">
          アップグレードありがとうございます。<br />
          PostRewriter AIを無制限でご利用いただけます。
        </p>
        <a
          href="/"
          className="inline-block bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 px-8 rounded-xl transition-colors"
        >
          ツールを使い始める →
        </a>
      </div>
    </main>
  )
}
