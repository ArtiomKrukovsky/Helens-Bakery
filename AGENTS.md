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

## Specs

- Work through OpenSpec: propose a change before implementing new functionality, review the
  proposal, specs and tasks, then apply and archive.
- Artifacts live in `openspec/`; project context is in `openspec/config.yaml`.
- Skills live in `.agents/skills/`: `/openspec-propose`, `/openspec-apply-change`,
  `/openspec-archive-change`.
- Keep artifacts in Russian; structural headings and SHALL/MUST stay in English.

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
