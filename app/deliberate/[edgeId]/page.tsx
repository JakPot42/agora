import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db'
import { edges, nodes, deliberations } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { seedIfEmpty } from '@/lib/db/seed'
import DeliberationPanel from '@/components/DeliberationPanel'

export const metadata = { title: 'Deliberation — Agora' }

export default async function DeliberatePage({
  params,
}: {
  params: Promise<{ edgeId: string }>
}) {
  const { edgeId } = await params
  const id = parseInt(edgeId, 10)
  if (isNaN(id)) notFound()

  await seedIfEmpty()

  const [edge] = await db.select().from(edges).where(eq(edges.id, id))
  if (!edge || edge.type !== 'tension') notFound()

  const [sourceNode] = await db.select().from(nodes).where(eq(nodes.id, edge.sourceId))
  const [targetNode] = await db.select().from(nodes).where(eq(nodes.id, edge.targetId))
  const [deliberation] = await db.select().from(deliberations).where(eq(deliberations.edgeId, id))

  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link href="/graph" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
            ← Graph
          </Link>
          <h1 className="text-base font-semibold text-red-400">⚡ {edge.label}</h1>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 space-y-6">
        {/* The tension */}
        <div className="bg-gray-900 border border-red-900/40 rounded-xl p-6">
          <p className="text-xs font-medium text-red-400 uppercase tracking-wider mb-3">Tension</p>
          <p className="text-sm text-gray-300 leading-relaxed">{edge.description}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <ClusterPill label={sourceNode?.label ?? 'Unknown'} />
            <ClusterPill label={targetNode?.label ?? 'Unknown'} />
          </div>
        </div>

        {/* Bridge Builder output */}
        {deliberation ? (
          <div className="bg-gray-900 border border-green-900/40 rounded-xl p-6 space-y-5">
            <p className="text-xs font-medium text-green-400 uppercase tracking-wider">Bridge Builder Analysis</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-gray-800/60 rounded-lg p-4">
                <p className="text-xs font-semibold text-amber-400 mb-2">
                  What &ldquo;{sourceNode?.label}&rdquo; is protecting
                </p>
                <p className="text-sm text-gray-300 leading-relaxed">{deliberation.valueA}</p>
              </div>
              <div className="bg-gray-800/60 rounded-lg p-4">
                <p className="text-xs font-semibold text-amber-400 mb-2">
                  What &ldquo;{targetNode?.label}&rdquo; is protecting
                </p>
                <p className="text-sm text-gray-300 leading-relaxed">{deliberation.valueB}</p>
              </div>
            </div>

            <div className="border border-green-800/50 bg-green-950/20 rounded-lg p-4">
              <p className="text-xs font-semibold text-green-400 mb-2">Bridge Proposal</p>
              <p className="text-sm text-gray-200 leading-relaxed">{deliberation.bridgeProposal}</p>
            </div>

            <div className="bg-gray-800/40 rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-400 mb-2">Why this works</p>
              <p className="text-sm text-gray-400 leading-relaxed italic">{deliberation.reasoning}</p>
            </div>
          </div>
        ) : (
          <DeliberationPanel edgeId={id} />
        )}

        <div className="text-center">
          <Link href="/graph" className="text-sm text-amber-400 hover:text-amber-300 transition-colors">
            ← Back to knowledge graph
          </Link>
        </div>
      </main>
    </div>
  )
}

function ClusterPill({ label }: { label: string }) {
  return (
    <div className="bg-amber-950/30 border border-amber-800/40 rounded-lg px-3 py-2 text-center">
      <span className="text-xs font-medium text-amber-300">{label}</span>
    </div>
  )
}
