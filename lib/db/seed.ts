import { db } from './index'
import { claims, nodes, edges, deliberations } from './schema'
import { count } from 'drizzle-orm'

export async function seedIfEmpty() {
  const [{ total }] = await db.select({ total: count() }).from(claims)
  if (total > 0) return

  const now = Date.now()

  await db.insert(claims).values([
    { content: 'AI tools should augment human judgment, not replace it.', author: 'Anonymous', category: 'value', createdAt: now },
    { content: 'Companies adopting AI must invest equally in worker retraining programs.', author: 'Worker Rep', category: 'proposal', createdAt: now },
    { content: 'Productivity gains from AI should reduce work hours, not just boost profits.', author: 'Labor Advocate', category: 'need', createdAt: now },
    { content: 'Any AI system that affects hiring or performance reviews must be auditable by workers.', author: 'HR Policy Expert', category: 'belief', createdAt: now },
    { content: 'Excessive AI regulation will slow innovation and cost us the competitive edge.', author: 'Tech Lead', category: 'belief', createdAt: now },
    { content: 'Workers deserve the right to know when and how AI is evaluating them.', author: 'Employee Rights Advocate', category: 'value', createdAt: now },
    { content: 'AI will create entirely new job categories we cannot predict yet.', author: 'Futurist', category: 'belief', createdAt: now },
    { content: 'Society is adapting to AI far slower than AI is actually advancing.', author: 'Policy Researcher', category: 'need', createdAt: now },
    { content: 'AI systems collecting workplace data must have explicit consent and strict retention limits.', author: 'Privacy Counsel', category: 'value', createdAt: now },
    { content: 'Bias audits should be mandatory before any AI system is deployed in hiring.', author: 'DEI Consultant', category: 'proposal', createdAt: now },
  ])

  const [n1] = await db.insert(nodes).values({
    label: 'Worker Protection & Dignity',
    description: 'Converging belief that AI adoption must preserve worker agency, provide fair notice of AI evaluation, and ensure individuals retain meaningful control over decisions that affect their livelihoods.',
    strength: 0.85,
    claimIds: JSON.stringify([1, 3, 6]),
    createdAt: now,
  }).returning()

  const [n2] = await db.insert(nodes).values({
    label: 'Accountability & Transparency',
    description: 'Shared commitment that AI systems making consequential decisions must be explainable, auditable, and subject to meaningful oversight — especially for hiring and performance evaluation.',
    strength: 0.90,
    claimIds: JSON.stringify([4, 9, 10]),
    createdAt: now,
  }).returning()

  const [n3] = await db.insert(nodes).values({
    label: 'Innovation & Competitiveness',
    description: 'Genuine belief that AI will generate new opportunity and that over-regulating its deployment will harm economic and competitive position before its benefits can materialize.',
    strength: 0.70,
    claimIds: JSON.stringify([5, 7]),
    createdAt: now,
  }).returning()

  const [n4] = await db.insert(nodes).values({
    label: 'Structural Transition Support',
    description: 'Recognition that the pace of AI advancement is outrunning societal adaptation — and that governments and companies must invest proactively in retraining, not reactively after displacement.',
    strength: 0.80,
    claimIds: JSON.stringify([2, 8]),
    createdAt: now,
  }).returning()

  const [t1] = await db.insert(edges).values({
    sourceId: n1.id,
    targetId: n3.id,
    type: 'tension',
    label: 'Speed vs. Safeguards',
    description: 'Worker protection requires time for retraining and clear process before displacement. Innovation advocates argue that mandatory timelines and review processes slow deployment to a pace that surrenders competitive advantage.',
    createdAt: now,
  }).returning()

  const [t2] = await db.insert(edges).values({
    sourceId: n2.id,
    targetId: n3.id,
    type: 'tension',
    label: 'Audit Burden vs. Deployment Speed',
    description: 'Accountability advocates want mandatory bias audits and explainability requirements before any HR AI goes live. Innovation advocates argue heavyweight compliance processes will strangle AI capabilities before they prove their value.',
    createdAt: now,
  }).returning()

  await db.insert(edges).values({
    sourceId: n1.id,
    targetId: n4.id,
    type: 'bridge',
    label: 'Protected Transition Pathway',
    description: 'Both clusters are protecting workers from harm — one through rights, one through resources. A mandated transition support fund (funded by productivity gains) satisfies both: workers get protection AND the structural investment they need.',
    createdAt: now,
  })

  await db.insert(edges).values({
    sourceId: n2.id,
    targetId: n1.id,
    type: 'bridge',
    label: 'Trust Through Transparency',
    description: 'Accountability and dignity converge: if workers can see how AI evaluates them and contest decisions, the transparency itself becomes a form of protection. Explainability is not separate from dignity — it IS dignity in an AI-mediated workplace.',
    createdAt: now,
  })

  await db.insert(deliberations).values({
    edgeId: t1.id,
    valueA: 'Workers need adequate time and structural support to adapt to AI-driven displacement without losing income, skills, or dignity.',
    valueB: 'AI innovation must move at market speed to generate the productivity gains that create new opportunities — excessive timelines surrender competitive advantage.',
    bridgeProposal: 'Mandate AI impact assessments BEFORE deployment, with a 90-day transition window built directly into the product roadmap. This makes safety an accelerator of trustworthy adoption — not a brake on speed. Companies that front-load transition support avoid the regulatory backlash that slows them down later.',
    reasoning: 'Both sides want AI to succeed sustainably. The conflict is about timing, not goals. If retraining is embedded in the deployment timeline itself, innovation does not slow — it becomes more durable. The companies that treat transition as infrastructure, not afterthought, will face less regulatory friction and stronger worker buy-in.',
    createdAt: now,
  })

  await db.insert(deliberations).values({
    edgeId: t2.id,
    valueA: 'Decisions affecting people\'s livelihoods must be explainable, contestable, and subject to bias review — opaque AI in hiring is a civil rights issue.',
    valueB: 'Heavyweight compliance processes applied uniformly will delay beneficial AI deployment and penalize builders who are trying to innovate responsibly.',
    bridgeProposal: 'Adopt a proportionality principle: AI that makes or directly influences individual employment decisions requires full audit trails and pre-deployment bias testing. AI that surfaces aggregate analytics or assists (but does not decide) requires only documentation. Tiered accountability based on decision stakes — not a blanket rule in either direction.',
    reasoning: 'The audit overhead argument is legitimate when applied to low-stakes AI, but collapses when applied to consequential decisions. Separating these cases dissolves the conflict. Strict accountability where it matters, freedom where it does not. This is already how securities regulation works — disclosure requirements scale with systemic importance.',
    createdAt: now,
  })
}
