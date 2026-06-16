import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { nodes, edges } from '@/lib/db/schema'
import { seedIfEmpty } from '@/lib/db/seed'

export async function GET() {
  await seedIfEmpty()
  const [allNodes, allEdges] = await Promise.all([
    db.select().from(nodes),
    db.select().from(edges),
  ])
  return NextResponse.json({ nodes: allNodes, edges: allEdges })
}
