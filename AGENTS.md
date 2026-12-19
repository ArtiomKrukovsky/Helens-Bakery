# Helen's Bakery

Storefront for a pastry business. React 19 + TypeScript + Vite with CSS Modules. No backend: the
cart builds an order, and checkout happens in Instagram.

## Commands

```bash
npm run dev -- --port 5173
npm run build
npm run lint
```

## Conventions

- All copy is in Russian, in the first person singular ("я"), never "мы".
- Prices are in Belarusian rubles and formatted with `formatPrice`.
- Do not invent products, prices or descriptions; use the catalogue in `src/data/products.ts`.
- No `backdrop-filter` or scroll-driven header effects; solid backgrounds and a stable scrollbar.
- Discuss new functionality before implementing it.
- Follow `rules/`; when a rule exists for the work, it is part of the task.

## Specs

- Every new feature or change to storefront behaviour goes through OpenSpec, without
  exception: propose a change first, have the user review the proposal, specs and tasks,
  and only then implement. No code changes while the change is being drafted or reviewed.
- Do not skip the spec for "small" features; if it changes what the user sees or how an
  order is built, it needs a change in `openspec/changes/`.
- Artifacts live in `openspec/`; project context is in `openspec/config.yaml`.
- Skills live in `.agents/skills/`: `/openspec-propose`, `/openspec-apply-change`,
  `/openspec-archive-change`.
- Keep artifacts in Russian; structural headings and SHALL/MUST stay in English.

## Rules

- Working rules live in `rules/` — one file per rule, indexed in `rules/README.md`. Read the
  matching rule before starting work and add a new file when a practice settles.
- Bug fixes follow `rules/bugfix.md`: write a test for the correct behaviour, watch it fail,
  fix the bug, then watch the same test pass.

## Code quality

- Follow the patterns already in the codebase; keep components small and focused.
- One component per folder with its CSS Module; move shared logic into hooks or utilities.
- Keep data and configuration out of components; shared types live in `src/types.ts`.
- Prefer composition and reuse over duplication; use existing primitives and CSS tokens.
- TypeScript stays strict: no `any`, no unused variables, no dead code.
- Preserve accessibility: semantic markup, labels, visible focus states, keyboard support.
- Do not add dependencies for problems the platform or existing code already solves.

## Git

- Branch `main`, remote `origin`.
- Run `npm run build` and `npm run lint` before committing.
- Push only after explicit user approval.

## Verification

- After changes: build, lint, and check the page in a browser with no console errors.
