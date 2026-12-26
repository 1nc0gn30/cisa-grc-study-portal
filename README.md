# CISA GRC Study Portal

Client-side CISA and GRC exam study portal in React and TypeScript with flashcards, simulators, and calculators.

## What It Does

- **Pass-Plan Dashboard:** Tracks a Readiness Index, an unofficial CISA 200–800 scaled score estimate (450 pass threshold), domain-weighted accuracy gaps, and one-click weak-domain drills.
- **Weighted Exam Simulator (135+ Questions):** Mirrors official CISA 5-domain weighting (`D1 21%`, `D2 17%`, `D3 12%`, `D4 23%`, `D5 27%`) across Exam Mode and Study Mode, with question flagging (`F`), timers, and keyboard navigation (`1–4`, `Enter`/`→`, `←`).
- **Adaptive Flashcards:** Filters cards by domain or Review Queue Only with keyboard controls (`Space` to flip, `←`/`→` to navigate, `M` mastered, `R` needs review).
- **30-Day CISA Master Plan & GRC Tools:** Provides 30 daily modules (four persisted 15-minute blocks per day) alongside an inherent vs. residual risk calculator, study-hour allocator, and control type classifier.
- **Local Backup & Optional BYOK AI:** Persists data in `localStorage` with JSON backup export/import, `.md` Weak-Area Action Sheet download, and optional OpenAI, Gemini (`@google/genai`), or local Ollama assistance.

## Tech Stack & Structure

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`), `lucide-react`, `motion`
- **Optional AI / Tooling:** `@google/genai`, `dotenv`, `express`, `tsx`
- **Hosting:** Static SPA build (`dist/`) configured via `netlify.toml` and `public/_redirects`

| Path | Purpose |
| :--- | :--- |
| `src/App.tsx` | Main study portal UI, exam/flashcard modes, and GRC calculators |
| `src/lib/cisaEngine.ts` | Client-side scoring, domain weighting, risk, and study-plan logic |
| `src/main.tsx` | React entry point |
| `public/` | SVG logos, OpenGraph images, `robots.txt`, `sitemap.xml`, and `_redirects` |
| `tests/cisaEngine.test.ts` | Unit tests for the CISA scoring and study engine |
| `tests/guardrail.test.mjs` | Production SEO/AEO and markup guardrail verification |

## Quickstart

```bash
git clone https://github.com/1nc0gn30/cisa-grc-study-portal.git
cd cisa-grc-study-portal
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:3000`.

### Verification & Build

```bash
npm run lint    # TypeScript type-check (tsc --noEmit)
npm test        # Run cisaEngine.test.ts and guardrail.test.mjs
npm run build   # Build production bundle into dist/
npm run preview # Preview the production bundle locally
```

---

Engineered by Neal Frazier Tech ([@1nc0gn30](https://github.com/1nc0gn30)) • [NullAI Platform](https://nullai.tech)

---

**Ecosystem:** [nullai.tech](https://nullai.tech) · [zoth.tech](https://zoth.tech) · [1nc0gn30.si](https://1nc0gn30.si) · [nealfrazier.tech](https://www.nealfrazier.tech)
