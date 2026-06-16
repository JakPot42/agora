import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { edges, nodes, deliberations } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { runBridgeBuilder } from '@/lib/agents/bridge-builder'

type Ctx = { params: Promise<{ edgeId: string }> }

export async function GET(_req: Request, { params }: Ctx) {
  const { edgeId } = await params
  const id = parseInt(edgeId, 10)

  const [edge] = await db.select().from(edges).where(eq(edges.id, id))
  if (!edge) return NextResponse.json({ error: 'Edge not found' }, { status: 404 })

  const [deliberation] = await db.select().from(deliberations).where(eq(deliberations.edgeId, id))
  const [sourceNode] = await db.select().from(nodes).where(eq(nodes.id, edge.sourceId))
  const [targetNode] = await db.select().from(nodes).where(eq(nodes.id, edge.targetId))

  return NextResponse.json({ edge, sourceNode, targetNode, deliberation: deliberation ?? null })
}

export async function POST(_req: Request, { params }: Ctx) {
  const { edgeId } = await params
  const id = parseInt(edgeId, 10)

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured.' }, { status: 503 })
  }

  const [edge] = await db.select().from(edges).where(eq(edges.id, id))
  if (!edge) return NextResponse.json({ error: 'Edge not found' }, { status: 404 })
  if (edge.type !== 'tension') {
    return NextResponse.json({ error: 'Can only deliberate on tension edges.' }, { status: 400 })
  }

  const [sourceNode] = await db.select().from(nodes).where(eq(nodes.id, edge.sourceId))
  const [targetNode] = await db.select().from(nodes).where(eq(nodes.id, edge.targetId))

  try {
    const bridge = await runBridgeBuilder(edge, sourceNode, targetNode)
    await db.delete(deliberations).where(eq(deliberations.edgeId, id))
    const [deliberation] = await db.insert(deliberations).values({
      edgeId: id,
      valueA: bridge.valueA,
      valueB: bridge.valueB,
      bridgeProposal: bridge.bridgeProposal,
      reasoning: bridge.reasoning,
      createdAt: Date.now(),
    }).returning()
    return NextResponse.json({ deliberation })
  } catch (err) {
    return NextResponse.json(
      { error: `Bridge Builder failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    )
  }
}
