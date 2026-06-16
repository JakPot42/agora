'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DeliberationPanel({ edgeId }: { edgeId: number }) {
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function runDeliberation() {
    setRunning(true)
    setError(null)
    try {
      const res = await fetch(`/api/deliberate/${edgeId}`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Deliberation failed.')
      } else {
        router.refresh()
      }
    } catch {
      setError('Deliberation failed — check your connection.')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center space-y-4">
      <p className="text-sm text-gray-400">
        No Bridge Builder analysis yet for this tension.
      </p>
      <button
        onClick={runDeliberation}
        disabled={running}
        className="px-5 py-2.5 bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white font-medium rounded-lg transition-colors text-sm flex items-center gap-2 mx-auto"
      >
        {running ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            Running Bridge Builder…
          </>
        ) : 'Run Bridge Builder'}
      </button>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <p className="text-xs text-gray-600">Requires ANTHROPIC_API_KEY to be configured.</p>
    </div>
  )
}
