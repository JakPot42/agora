import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { claims, nodes, edges, deliberations } from '@/lib/db/schema'
import { runSynthesizer } from '@/lib/agents/synthesizer'
import { runDevilsAdvocate } from '@/lib/agents/devil-advocate'
import { runBridgeBuilder } from '@/lib/agents/bridge-builder'

export async function POST() {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY not configured. Live synthesis unavailable in demo mode.' },
      { status: 503 }
    )
  }

  try {
    const allClaims = await db.select().from(claims)
    if (allClaims.length < 4) {
      return NextResponse.json({ error: 'Need at least 4 claims to synthesize.' }, { status: 400 })
    }

    // Wipe existing synthesis (nodes cascade-delete edges and deliberations via app logic)
    await db.delete(deliberations)
    await db.delete(edges)
    await db.delete(nodes)

    // Step 1: Synthesizer → agreement clusters
    const clusters = await runSynthesizer(allClaims)
    const insertedNodes = await db.insert(nodes).values(
      clusters.map(c => ({
        label: c.label,
        description: c.description,
        strength: Math.min(1, Math.max(0, c.strength)),
        claimIds: JSON.stringify(c.claimIds),
        createdAt: Date.now(),
      }))
    ).returning()

    // Step 2: Devil's Advocate → tensions
    const tensions = await runDevilsAdvocate(insertedNodes)
    const insertedTensions = []
    for (const t of tensions) {
      const src = insertedNodes.find(n => n.label === t.sourceLabel)
      const tgt = insertedNodes.find(n => n.label === t.targetLabel)
      if (!src || !tgt) continue
      const [edge] = await db.insert(edges).values({
        sourceId: src.id,
        targetId: tgt.id,
        type: 'tension',
        label: t.label,
        description: t.description,
        createdAt: Date.now(),
      }).returning()
      insertedTensions.push({ edge, sourceNode: src, targetNode: tgt })
    }

    // Step 3: Bridge Builder → one bridge per tension
    for (const { edge, sourceNode, targetNode } of insertedTensions) {
      try {
        const bridge = await runBridgeBuilder(edge, sourceNode, targetNode)
        await db.insert(deliberations).values({
          edgeId: edge.id,
          valueA: bridge.valueA,
          valueB: bridge.valueB,
          bridgeProposal: bridge.bridgeProposal,
          reasoning: bridge.reasoning,
          createdAt: Date.now(),
        })
        await db.insert(edges).values({
          sourceId: sourceNode.id,
          targetId: targetNode.id,
          type: 'bridge',
          label: bridge.bridgeProposal.split('.')[0].slice(0, 80),
          description: bridge.bridgeProposal,
          createdAt: Date.now(),
        })
      } catch {
        // Bridge builder failure on one tension shouldn't abort the whole synthesis
      }
    }

    const [finalNodes, finalEdges] = await Promise.all([
      db.select().from(nodes),
      db.select().from(edges),
    ])

    return NextResponse.json({ nodes: finalNodes, edges: finalEdges })
  } catch (err) {
    return NextResponse.json(
      { error: `Synthesis failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    )
  }
}
