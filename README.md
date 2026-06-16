# Agora — Collective Deliberation Platform

**Portfolio Project 21 · JakPot42**

A web platform where people submit structured claims (beliefs, values, needs, proposals) and three specialized Claude agents continuously synthesize them into a live knowledge graph of agreements, tensions, and bridges. The D3 force graph is the centerpiece: amber nodes for agreement clusters, red edges for tensions, dashed green edges for bridges. Click a tension to open the Bridge Builder's deliberation panel.

**Live demo:** [agora.onrender.com](https://agora.onrender.com)

---

## What makes this architecturally different

Every other project in this portfolio uses Claude as an extraction and prose writer while deterministic rules make the actual decisions. Agora is genuinely different — three agents with distinct epistemological roles where the *interaction between them* is the product:

- **Synthesizer** — finds genuine agreement clusters across the community's claims. Avoids false consensus: does not merge claims that merely use similar words but protect different values.
- **Devil's Advocate** — surfaces real tensions, especially hidden ones where apparent agreement masks a value conflict. Does not manufacture controversy.
- **Bridge Builder** — does NOT compromise. Finds the deeper value each position is actually protecting, then proposes a concrete move that honors BOTH values simultaneously. This is a value-surfacing engine, not a split-the-difference engine.

The Bridge Builder philosophy: *"Find the deeper value each position is actually protecting, then propose a concrete move that honors BOTH values simultaneously."*

---

## Tech stack

- **Framework:** Next.js 16 App Router, TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** SQLite + better-sqlite3 + Drizzle ORM
- **AI:** Anthropic SDK — claude-haiku-4-5-20251001
- **Visualization:** D3 v7 force graph
- **Deployment:** Render free tier

---

## Architecture

```
app/
├── page.tsx               # Home — claim submission + recent forum
├── graph/page.tsx         # Full-screen D3 force graph
├── deliberate/[edgeId]/   # Bridge Builder deliberation panel
└── api/
    ├── claims/            # GET all claims, POST new claim
    ├── graph/             # GET current graph (nodes + edges)
    ├── synthesize/        # POST — run all three agents sequentially
    └── deliberate/[id]/   # GET deliberation, POST run Bridge Builder

lib/
├── db/
│   ├── schema.ts          # Drizzle schema: claims, nodes, edges, deliberations
│   ├── index.ts           # SQLite singleton (WAL mode, auto-creates tables)
│   └── seed.ts            # Idempotent seed — AI governance deliberation demo
└── agents/
    ├── synthesizer.ts     # Agreement cluster identification
    ├── devil-advocate.ts  # Tension surfacing
    └── bridge-builder.ts  # Value-honoring bridge proposal

components/
├── ForceGraph.tsx         # D3 client component (zoom, drag, click-to-deliberate)
├── ClaimForm.tsx          # Claim submission with category selector
└── DeliberationPanel.tsx  # On-demand Bridge Builder trigger
```

---

## Graph data model

| Element | Visual | Meaning |
|---|---|---|
| Amber circle | size ∝ strength | Agreement cluster synthesized from multiple claims |
| Red solid edge | — | Structural tension: satisfying one cluster requires sacrificing something in the other |
| Green dashed edge | - - | Bridge: a concrete move that honors both sides simultaneously |

---

## Demo deliberation topic

The seeded demo runs a deliberation on **AI in the Workplace** with 10 community claims across four agreement clusters:

1. **Worker Protection & Dignity** (strength 0.85) — claims about augmentation, reduced hours, right to know
2. **Accountability & Transparency** (strength 0.90) — claims about auditability, consent, bias review
3. **Innovation & Competitiveness** (strength 0.70) — claims about regulatory burden, new job creation
4. **Structural Transition Support** (strength 0.80) — claims about retraining investment, pace mismatch

Two pre-seeded tensions:
- *Speed vs. Safeguards* (Worker Protection ↔ Innovation)
- *Audit Burden vs. Deployment Speed* (Accountability ↔ Innovation)

Each tension has a Bridge Builder analysis explaining what each cluster is actually protecting and proposing a concrete institutional design that honors both.

---

## Running locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

No API key needed — the demo seeds a pre-synthesized graph on first startup. For live synthesis, add `ANTHROPIC_API_KEY` to `.env.local`.

```env
ANTHROPIC_API_KEY=sk-ant-...
```

---

## Honest limitations

- No authentication — claim submission is open, suitable for demo/research use
- SQLite on Render free tier is ephemeral — the database resets on each cold start, but the seed runs automatically
- Bridge Builder output quality depends on claim diversity; with homogeneous claims it may produce shallow tensions
- D3 simulation is not deterministic — graph layout varies between loads

---

## Portfolio context

This is Project 21 in a defense and AI-focused portfolio. Agora sits alongside [race-condition](https://github.com/JakPot42/race-condition) (multi-agent strategic simulation) and [Carta](https://github.com/JakPot42/carta) (platform accountability standard) as the "how AI and humans make collective decisions" cluster.

The thesis across these three: I think seriously about how AI systems interact with human collective decision-making — not just "AI does a task" but "AI changes who decides, how, and with what legitimacy."
