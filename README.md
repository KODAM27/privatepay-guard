# PrivatePay Guard 🛡️

**Private payments with guardrails** — built for the **BNB Chain Privacy Hackathon, AnomaPay track ($10,000, “Onchain Privacy Made Easy”)**. Deadline 16 Jan 2027 06:59 WIB; internal submit target ≤15 Jan 2027.

> Give an AI payment agent a budget, not your whole wallet.

## Problem
Shielded payments are powerful but scary: users don't know what is actually private, and handing an agent unrestricted payment power is reckless. PrivatePay Guard is the comprehension + control layer on top of AnomaPay.

## What it does
- **Real Pay Address generation** with the published `@anomaorg/anoma-app-sdk@2.0.1` (`initSdk`, `createUserKeyring`, `getPayAddressFromKeyring`, `isValidPayAddress`) — keys stay in the tab.
- **Payment links + QR** carrying only Pay Address, amount and note — never keys. Opening a link pre-fills the payer form.
- **Guard policy engine** (pure, tested): per-payment limit, daily budget, recipient allowlist, human-approval threshold. Every agent payment is `approved`, `needs-approval`, or `blocked` with plain-language reasons.
- **Honest privacy explainer**: what is public (pool tx existence, mint/burn boundary edges) vs hidden (sender, receiver linkage, amount, balance inside the shielded pool).
- **Demo ledger**, clearly labelled — no fake transaction hashes, ever.
- Payroll split helper (`splitPayroll`) that sums exactly to the cent.

## Real vs mock — honest limits
| Capability | Status |
|---|---|
| SDK load + WASM init | Real (`@anomaorg/anoma-app-sdk@2.0.1`) |
| Keyring + Pay Address + validation | Real, local |
| Payment link / QR | Real |
| Policy engine + tests | Real |
| Deposit (mint), shielded balance, send, withdraw (burn) | **Not live** — Anoma docs state backend/indexer/Envio access requires Heliax-issued credentials. Without them these cannot complete, so payments record to a labelled demo ledger instead of faking onchain success. |
| Docs vs package | Docs describe higher-level clients (`TransferBackendClient`, `IndexerClient`, `initWasm`) not present in published 2.0.1; we code against the package that exists (`initSdk`, keyring/address layer, `TransferBuilder`/`ParametersDraftResolver`/`PayloadBuilder` available for the send path once credentials arrive). |

With Heliax credentials, the send path plugs in: Permit2 deposit → mint, `ParametersDraftResolver` + `PayloadBuilder` → backend submit → poll → burn to withdraw. The policy check already runs before that step — that is the product.

## Run
```bash
npm install
npm test        # 8 policy/link/payroll tests
npm run build   # esbuild ESM bundle -> dist/app.js (Anoma WASM embedded, single text file)
npm run serve   # http://127.0.0.1:4173
```
Node ≥22 recommended (Anoma SDK requirement).

## Judging fit (AnomaPay track)
- **Integration**: real SDK keyring/Pay Address, BSC shielded-pool model explained accurately, send path mapped to actual SDK surfaces.
- **Use value**: freelancers, creators, communities and AI agents paying privately without exposing balances/history — with spending controls.
- **Ease**: familiar patterns (links, QR, budgets, allowlists), no seed phrase to receive, plain-language privacy.
- **Completeness**: working app + tests + honest limits + clear credential-gated next step.

## Evidence (checkable)
- Live demo (no login): https://kodam27.github.io/privatepay-guard/ — SDK status "ready" verified 23 Dec 2026.
- Repo: https://github.com/KODAM27/privatepay-guard
- Pitch video (Unlisted): https://youtu.be/5fltxlCCqJI
- Tests: `npm test` — 8 policy/link/payroll tests.
- Screenshots: `shot-hosting-home.png`, `shot-hosting-demo.png` (real browser session, hosted build).

## Milestones
- 21 Dec 2026: registered (HackQuest, AnomaPay track), app + policy engine built, repo + pitch video published.
- 23 Dec 2026: hosting fixed (ESM bundle, embedded WASM) and verified live on GitHub Pages; SDK ready, Pay Address + QR + demo-ledger flow tested end-to-end, 8/8 tests.
- 24 Dec 2026: audited against winner-standard playbook; README evidence/milestones added.
- 26 Dec 2026: README made push-ready (removed stale local-only note); tests re-run 8/8.

## Still needed before submit (≤15 Jan 2027)
1. X account + X post introducing the product (user decision — account not ready yet, not posted).
2. HackQuest submission form (draft prepared separately; submit only on user order).
3. Optional: request Heliax backend/indexer credentials; wire real mint/send/burn only if issued. Without them the demo-ledger limit above stands — do not fake onchain success.

LLM-assisted build, disclosed per track rules (technical / LLM-assisted / non-code entries welcome).
MIT license.
