<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# UI: shadcn/ui only

Every piece of UI is built from `src/components/ui` (shadcn, style `base-rhea` on Base UI), copied from pos-web so the two apps look the same. `globals.css` is pos-web's too; `app/layout.tsx` pins pos-web's default appearance (there is no appearance picker here, only light/dark).

- **Add components with the CLI:** `pnpm dlx shadcn@latest add <name>`. Don't let it overwrite existing files (answer "no"), and check what it adds. The registry currently rewrites `cn` to import from an npm package `cn`, so point it back at `@/lib/utils` and drop that dependency from `package.json`.
- **No hand-rolled controls:** use `Button`, `Select`, `Textarea`, `Collapsible`, `Kbd`, `Separator`, `Dialog`, `Table`, `Item`, `RadioGroup` and the rest. To make a component render as another element, pass it with `render` (e.g. `<Item render={<button type="button" />}>`).
- **Colors and type come from tokens:** use `bg-primary`, `text-muted-foreground`, `text-destructive`, `text-success`, `text-warning`, `border`, `bg-field`, `font-heading`, and so on. Don't hard-code colors (`text-amber-600`, `bg-[#…]`) or font families. New tokens go in `src/app/globals.css`, for light and dark, built from the base scale (`--base-*`) where they're neutral.
- **Lint enforces both:** `eslint.config.mjs` flags raw `<button>`, `<select>`, `<details>`, `<kbd>` (and similar) and raw colors outside `components/ui`.

# How this app talks to pos-api

- Server only. Pages are server components that call `api()` (`src/lib/api.ts`); changes are server actions (`src/lib/actions.ts`). The browser never calls pos-api and never sees the token.
- The platform admin's token lives in the httpOnly cookie `pos_admin_session` (`src/lib/session.ts`). `src/proxy.ts` only checks it exists; pos-api checks it on every call, and a refused token goes to `/session-expired`.
- List state (search, status, page) lives in the URL, so lists are plain links and GET forms.
