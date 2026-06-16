import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core'

export const claims = sqliteTable('claims', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  content: text('content').notNull(),
  author: text('author').notNull().default('Anonymous'),
  category: text('category').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const nodes = sqliteTable('nodes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  label: text('label').notNull(),
  description: text('description').notNull(),
  strength: real('strength').notNull(),
  claimIds: text('claim_ids').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const edges = sqliteTable('edges', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sourceId: integer('source_id').notNull(),
  targetId: integer('target_id').notNull(),
  type: text('type').notNull(),
  label: text('label').notNull(),
  description: text('description').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const deliberations = sqliteTable('deliberations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  edgeId: integer('edge_id').notNull(),
  valueA: text('value_a').notNull(),
  valueB: text('value_b').notNull(),
  bridgeProposal: text('bridge_proposal').notNull(),
  reasoning: text('reasoning').notNull(),
  createdAt: integer('created_at').notNull(),
})

export type Claim = typeof claims.$inferSelect
export type Node = typeof nodes.$inferSelect
export type Edge = typeof edges.$inferSelect
export type Deliberation = typeof deliberations.$inferSelect
