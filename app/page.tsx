'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import ClaimForm from '@/components/ClaimForm'

interface Claim {
  id: number
  content: string
  author: string
  category: string
  createdAt: number
}

const CATEGORY_COLORS: Record<string, string> = {
  belief: 'bg-blue-900/40 text-blue-300 border-blue-700',
  value: 'bg-purple-900/40 text-purple-300 border-purple-700',
  need: 'bg-orange-900/40 text-orange-300 border-orange-700',
  proposal: 'bg-green-900/40 text-green-300 border-green-700',
}

export default function Home() {
  const [claims, setClaims] = useState<Claim[]>([])
  const [synthesizing, setSynthesizing] = useState(false)
  const [synthMessage, setSynthMessage] = useState<string | null>(null)

  const loadClaims = useCallback(async () => {
    const res = await fetch('/api/claims')
    if (res.ok) setClaims(await res.json())
  }, [])

  useEffect(() => { loadClaims() }, [loadClaims])

  async function handleSynthesize() {
    setSynthesizing(true)
    setSynthMessage(null)
    try {
      const res = await fetch('/api/synthesize', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setSynthMessage(data.error ?? 'Synthesis failed.')
      } else {
        setSynthMessage(`Synthesis complete — ${data.nodes.length} clusters, ${data.edges.length} connections.`)
      }
    } catch {
      setSynthMessage('Synthesis failed — check your connection.')
    } finally {
      setSynthesizing(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-amber-400 tracking-tight">Agora</h1>
            <p className="text-xs text-gray-500 mt-0.5">Collective Deliberation Platform</p>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/graph" className="text-gray-400 hover:text-amber-400 transition-colors font-medium">
              View Graph →
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8">
        <div className="grid lg:grid-cols-[1fr_1.6fr] gap-8">

          <div className="space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-base font-semibold text-gray-100 mb-1">Enter the forum</h2>
              <p className="text-sm text-gray-500 mb-5">
                Submit a belief, value, need, or proposal. Three AI agents synthesize all claims into a knowledge graph of agreements, tensions, and bridges.
              </p>
              <ClaimForm onSubmitted={loadClaims} />
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <h2 className="text-base font-semibold text-gray-100 mb-1">Agents</h2>
              <p className="text-sm text-gray-500 mb-4">
                Trigger synthesis to rebuild the knowledge graph from all current claims.
              </p>
              <div className="space-y-3 mb-5">
                <AgentCard name="Synthesizer" color="text-amber-400" description="Finds genuine agreement clusters — avoids false consensus." />
                <AgentCard name="Devil's Advocate" color="text-red-400" description="Surfaces real tensions, especially hidden value conflicts." />
                <AgentCard name="Bridge Builder" color="text-green-400" description="Finds what each side protects, proposes a move that honors both." />
              </div>
              <button
                onClick={handleSynthesize}
                disabled={synthesizing}
                className="w-full py-2.5 px-4 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-100 font-medium rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
              >
                {synthesizing ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    Running agents…
                  </>
                ) : 'Synthesize Now'}
              </button>
              {synthMessage && (
                <p className={`mt-3 text-sm ${synthMessage.includes('failed') || synthMessage.includes('error') || synthMessage.includes('ANTHROPIC') ? 'text-red-400' : 'text-green-400'}`}>
                  {synthMessage}
                  {synthMessage.includes('Synthesis complete') && (
                    <Link href="/graph" className="ml-1 underline">Open graph →</Link>
                  )}
                </p>
              )}
              <p className="mt-3 text-xs text-gray-600">
                Demo: pre-synthesized graph loads without an API key. Set ANTHROPIC_API_KEY for live synthesis.
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-100">
                Forum ({claims.length} claim{claims.length !== 1 ? 's' : ''})
              </h2>
              <Link href="/graph" className="text-sm text-amber-400 hover:text-amber-300 transition-colors font-medium">
                View knowledge graph →
              </Link>
            </div>
            {claims.length === 0 ? (
              <p className="text-gray-500 text-sm">No claims yet. Be the first to enter the forum.</p>
            ) : (
              <div className="space-y-3">
                {claims.map(claim => (
                  <div key={claim.id} className="bg-gray-900 border border-gray-800 rounded-lg px-4 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-gray-200 leading-relaxed flex-1">{claim.content}</p>
                      <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${CATEGORY_COLORS[claim.category] ?? 'bg-gray-800 text-gray-400 border-gray-600'}`}>
                        {claim.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1.5">{claim.author}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-800 px-6 py-4 text-center text-xs text-gray-600">
        Agora — Portfolio Project 21 · JakPot42 · Demo mode · No real deliberations, obviously fake personas
      </footer>
    </div>
  )
}

function AgentCard({ name, color, description }: { name: string; color: string; description: string }) {
  return (
    <div className="flex gap-3 items-start">
      <div className={`text-xs font-bold ${color} shrink-0 mt-0.5 w-32`}>{name}</div>
      <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
    </div>
  )
}
