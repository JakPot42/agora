import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { claims } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'
import { seedIfEmpty } from '@/lib/db/seed'

export async function GET() {
  await seedIfEmpty()
  const all = await db.select().from(claims).orderBy(desc(claims.createdAt))
  return NextResponse.json(all)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { content, author, category } = body

  if (!content || typeof content !== 'string' || content.trim().length < 10) {
    return NextResponse.json({ error: 'Claim must be at least 10 characters.' }, { status: 400 })
  }
  if (!['belief', 'value', 'need', 'proposal'].includes(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 })
  }

  const [claim] = await db.insert(claims).values({
    content: content.trim(),
    author: (author?.trim() || 'Anonymous').slice(0, 80),
    category,
    createdAt: Date.now(),
  }).returning()

  return NextResponse.json(claim, { status: 201 })
}
