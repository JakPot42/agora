import Anthropic from '@anthropic-ai/sdk'
import type { Node } from '../db/schema'

export interface SynthesizedTension {
  sourceLabel: string
  targetLabel: string
  label: string
  description: string
}

export async function runDevilsAdvocate(nodes: Node[]): Promise<SynthesizedTension[]> {
  const client = new Anthropic()

  const nodesText = nodes
    .map(n => `"${n.label}": ${n.description}`)
    .join('\n\n')

  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `You are the Devil's Advocate agent in a collective deliberation platform.

Your role: surface REAL tensions between the agreement clusters the Synthesizer identified — especially hidden ones where apparent harmony masks genuine value conflicts.

Rules:
- Do NOT manufacture controversy where none exists.
- Focus on structural conflicts: cases where fully satisfying one cluster would genuinely require sacrificing something the other cluster cares about.
- 2–4 tensions is the ideal range.
- Only create tensions between clusters that actually conflict — not all pairs.

Agreement clusters identified by the Synthesizer:
${nodesText}

Return ONLY valid JSON, no explanation:
{
  "tensions": [
    {
      "sourceLabel": "Exact label of cluster A",
      "targetLabel": "Exact label of cluster B",
      "label": "Short tension name (e.g. 'Speed vs. Safeguards')",
      "description": "2–3 sentences explaining the structural conflict — what each side would have to give up"
    }
  ]
}`,
      },
    ],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
  return parsed.tensions as SynthesizedTension[]
}
