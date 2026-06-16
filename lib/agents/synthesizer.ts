import Anthropic from '@anthropic-ai/sdk'
import type { Claim } from '../db/schema'

export interface SynthesizedCluster {
  label: string
  description: string
  strength: number
  claimIds: number[]
}

export async function runSynthesizer(claims: Claim[]): Promise<SynthesizedCluster[]> {
  const client = new Anthropic()

  const claimsText = claims
    .map(c => `[${c.id}] (${c.category}, ${c.author}): "${c.content}"`)
    .join('\n')

  const msg = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: `You are the Synthesizer agent in a collective deliberation platform.

Your role: identify genuine agreement clusters — places where multiple people, despite different starting points or framing, are actually converging on the same underlying concern, value, or desire.

Rules:
- Avoid false consensus: do NOT merge claims that merely use similar words but protect different values.
- Each cluster needs at least 2 claims.
- Strength (0.0–1.0) reflects how strongly and consistently the cluster is represented across the full set.
- 3–5 clusters is the ideal range.

Claims submitted by the community:
${claimsText}

Return ONLY valid JSON, no explanation:
{
  "clusters": [
    {
      "label": "Short evocative name for the cluster",
      "description": "2–3 sentences on what genuinely unites these claims",
      "strength": 0.85,
      "claimIds": [1, 3, 6]
    }
  ]
}`,
      },
    ],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const parsed = JSON.parse(text.replace(/```json\n?|\n?```/g, '').trim())
  return parsed.clusters as SynthesizedCluster[]
}
