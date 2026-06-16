import Anthropic from '@anthropic-ai/sdk'
import type { Node, Edge } from '../db/schema'

export interface BridgeAnalysis {
  valueA: string
  valueB: string
  bridgeProposal: string
  reasoning: string
}

export async function runBridgeBuilder(
  tension: Edge,
  sourceNode: Node,
  targetNode: Node
): Promise<BridgeAnalysis> {
  const client = new Anthropic()

  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `You are the Bridge Builder agent in a collective deliberation platform.

Your role: find the deeper value each position is actually protecting, then propose a CONCRETE move that honors BOTH values simultaneously.

Critical rule: You are NOT a compromise engine. Compromises split the difference and leave everyone half-satisfied. Instead:
1. Find what each cluster is ACTUALLY protecting at the deepest level
2. Propose a concrete action or reframe that lets BOTH values win — without either side sacrificing what matters most

The tension to resolve:
- Name: "${tension.label}"
- Description: ${tension.description}

Cluster A — "${sourceNode.label}":
${sourceNode.description}

Cluster B — "${targetNode.label}":
${targetNode.description}

Return ONLY valid JSON, no explanation:
{
  "valueA": "The deepest value Cluster A is actually protecting (1–2 sentences)",
  "valueB": "The deepest value Cluster B is actually protecting (1–2 sentences)",
  "bridgeProposal": "A concrete, specific action or institutional design that honors BOTH values simultaneously (3–5 sentences — be specific, not vague)",
  "reasoning": "Why this proposal doesn't require either side to sacrifice what they care about most (3–4 sentences)"
}`,
      },
    ],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
  return parsed as BridgeAnalysis
}
