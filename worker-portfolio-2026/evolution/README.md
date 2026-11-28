# Portfolio motion and media candidate — 2026-11-28

Status: IMPLEMENTED_UNVERIFIED / NOT_DEPLOYED. Target live Worker cristiano-bueno-portfolio; deployed baseline 676a4d9a-0eba-41ff-a8ad-810eaded45c9. GitHub main 8fcee8babcfaa91a9dcede4e8d1f177a75e6ee01 is stale (43,468 characters vs 90,053 live). Do not deploy the old worker.mjs. Keep production export private; the transformation fails closed on missing anchors and must be applied to a fresh authorized export. No secrets, bindings, review records, admin code or auth are changed.

## Design references and adaptation
- Taste Skill (https://www.tasteskill.dev/): real product media, clear hero, consistent edges, small linked-card movement, no arbitrary effects; adapted, not full CLI gate executed.
- Transitions.dev (https://transitions.dev/skill.html): semantic 150/250/500 ms tokens, limited 12px entry, 0.96 dialog entrance, reduced-motion; no Pro recipes or library redistribution. Native CSS implementation.
- React Bits (https://reactbits.dev/; AnimatedContent): mount-only entrance and stagger idea adapted into original CSS, not React component copied/installed. No React migration or dependency.

## Actual change
Hero one-time stagger, modal entrance, CTA press and focus ring, restrained card hover/image zoom, local JPEG route and review project image slots. Two inspected existing images only; Caravana historical screenshot and clinic versioned preview (original filename PNG contained JPEG bytes, saved correctly). Other three cases retain text; no fake image. Asset manifest records provenance. Asset rights and publication approval remain gate. No changes to API, KV, admin secrets, rate limiting or review consent.

## Evidence
Structural dry-run against the actual live source using Cloudflare connector: {"actualWorkerTransformed":true,"twoSameOriginImages":true,"preservedApi":true,"preservedAuthorization":true,"rejectsStale":true,"rejectsDouble":true}. Candidate 309381 characters; no deployment. No actual browser capture of live candidate, no CI, no benchmark or independent review claimed. Cloudflare billing endpoint returned 403; no Browser Run called. Local browser network unavailable (DNS). Two source images opened and visually checked. Source reconciliation, real QA and mandatory RFB/Taste Skill gates incomplete.

## Run locally (no production write)
1. Export the current Worker source privately using authorized Cloudflare access; save the JS module (not multipart envelope) outside public git. Compare current deployment and reconcile with repo before release.
2. `node --test worker-portfolio-2026/evolution/apply-motion.test.mjs`
3. `node worker-portfolio-2026/evolution/apply-motion.mjs /private/current-worker.mjs /private/candidate-worker.mjs`
4. `node --check /private/candidate-worker.mjs`; run isolated staging with mock KV/rate-limit/secret, not production records. Inspect both category views, home filters, case dialog keyboard, image error, 320/390/768/1440 and reduced motion. Capture Leonardo, SIGO and Baru anonymously from actual render; check rights/PII and optimize JPEG/WebP. Extend manifest and allowlist after review. Measure before/after LCP/CLS/INP, run Triple Verification and visual self-correction. Only release after evidence and specific approval.

## EVOLVE queue (not completion)
01 Source recovery — partial (drift detected, private export/reconciliation pending); 02 Design — candidate tokens; 03 Hero — candidate; 04 Motion — candidate; 05 Storytelling — pending; 06 Project showcase — partial, 2/5 inspected assets; 07 Case studies — pending; 08 Playground — pending; 09 Observatory — pending; 10 Identity — pending; 11 Commercial experience — partial review UI; 12 Accessibility — candidate; 13 Responsive — candidate, not tested; 14 Performance/security — pending runtime; 15 QA/release — blocked. Preserve R$0 and all existing functions. No merge or deploy authorized by this report.
