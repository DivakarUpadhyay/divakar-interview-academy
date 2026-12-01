## [Beginner|High] What is Next.js and how is it different from React?

React is a library for building UI components. Next.js is a React framework that adds file-based routing, server-side and static rendering, Server Components, data fetching and caching, API endpoints (route handlers, Server Actions), image/font optimisation, SEO metadata and production build/deployment tooling. It produces full HTML from the server, improving SEO and first load.

## [Beginner|High] Explain the App Router folder structure and special files.

Folders inside `app/` map to URL segments; a segment becomes routable with `page.tsx` (UI) or `route.ts` (API). `layout.tsx` wraps child pages and persists across navigation; `loading.tsx` is the Suspense fallback; `error.tsx` is the error boundary; `not-found.tsx` shows 404s. `[id]` is a dynamic segment, `[...slug]` catch-all, `(group)` organises without affecting URLs, `_folder` is private.

## [Beginner|High] What are Server Components and Client Components?

Server Components (default in the App Router) render on the server, can be async and access databases/secrets directly, and send no JavaScript to the browser. Client Components (`"use client"`) are hydrated in the browser and can use state, effects and event handlers. Use server by default and client only for interactive parts.

## [Intermediate|High] What rendering strategies does Next.js support?

Static generation at build time (with `generateStaticParams`), Incremental Static Regeneration (time-based `revalidate` or on-demand `revalidatePath/Tag`), dynamic server rendering per request, streaming with Suspense, Partial Prerendering/Cache Components (static shell + dynamic holes), and client-side rendering inside Client Components. Choose per page/component based on how fresh and personalised the data must be.

## [Intermediate|High] What are Server Actions and what must you be careful about?

Async functions marked `"use server"` that run on the server and can be called from forms (`<form action={fn}>`) or client code, used for mutations without writing API routes; they integrate with revalidation and redirects and work without JavaScript. Careful: each action is effectively a public HTTP endpoint, always authenticate, authorise and validate input inside it, and don't return sensitive data.

## [Intermediate|High] How do you connect Next.js to SQL Server safely?

Only from server code: Server Components, Server Actions and route handlers on the Node.js runtime, using `mssql` (one shared connection pool kept on `globalThis` in development) or Prisma with the `sqlserver` provider; mark modules `import "server-only"`, keep credentials in environment variables, use parameterised queries, and keep the database close to the hosting region. Alternatively call an ASP.NET Core API that owns the database.

## [Intermediate|Medium] What is middleware (proxy in Next 16) used for?

Code that runs before a request is routed: redirects, rewrites, authentication gates, A/B testing, adding headers, localisation, configured with a `matcher`. It should be fast and must not be the only security check; validate access again in pages, actions and route handlers.

## [Intermediate|Medium] How does Next.js help SEO?

Pages render to full HTML on the server (static or dynamic), so crawlers see content immediately; the Metadata API and `generateMetadata` set titles, descriptions, canonical URLs and Open Graph tags; file conventions generate `sitemap.xml`, `robots.txt` and OG images; `next/image` and `next/font` improve Core Web Vitals; clean URLs from file routing.

## [Advanced|Medium] Pages Router vs App Router?

Pages Router uses `pages/`, `getServerSideProps/getStaticProps`, `_app/_document` and API routes; every component is a client component. App Router uses `app/`, nested layouts, React Server Components, streaming, Server Actions, route handlers and the Metadata API, with fetch/caching integrated. New projects use the App Router; both can coexist for incremental migration.

## [Advanced|Medium] What is hydration and what causes hydration errors?

Hydration attaches React's event handlers and state to server-rendered HTML in the browser. Errors happen when the client's first render differs from the server HTML: using `Date.now()`/random values, `window`/`localStorage` during render, locale-dependent formatting, invalid HTML nesting, or browser extensions modifying the DOM. Fix by rendering client-only values in `useEffect`, consistent formatting, or `suppressHydrationWarning` for intentional differences.

## [Scenario|High] A product listing page is slow because it queries SQL Server on every request, but prices change only once a day. What do you do?

Make it static or cached: use `generateStaticParams` + `revalidate = 86400` (ISR) or cache the query function (`"use cache"` with a cache life / `unstable_cache` in older versions), and call `revalidatePath("/products")` or `revalidateTag` from the admin update action so changes appear immediately. Add proper indexes for the query, and keep only truly personalised parts (cart badge) dynamic.

## [Scenario|Medium] After deployment, a page shows stale data even after the database changed. Why?

The route or fetch is statically generated or cached (build-time rendering, `revalidate`, `"use cache"`, cached fetch). Trigger on-demand revalidation (`revalidatePath`/`revalidateTag`/`updateTag`) after mutations, lower the revalidate interval, or make the route dynamic if it must always be fresh (reading cookies/headers or `connection()`).

## [Scenario|Medium] Your Next.js app works locally but database calls fail on Vercel. What do you check?

Environment variables set in the Vercel project for the right environment; the database firewall allows Vercel's outbound IPs (or use Azure SQL with public access rules / private networking); `encrypt: true` and valid certificates (no `trustServerCertificate` against a misconfigured server); the route runs on the Node.js runtime (not Edge); connection limits from many serverless instances (small pools); region latency.

## [Beginner|Medium] What is the difference between `next/link` and `<a>`?

`<Link>` performs client-side navigation: it fetches only the new route's payload, keeps layouts mounted and prefetches linked routes in the viewport, so navigation is fast without full page reloads. A plain `<a>` causes a full browser navigation. Use `<Link>` for internal links and `<a>` for external ones.

## [Intermediate|Medium] How do you handle environment variables in Next.js?

Server-only variables in `.env.local`/hosting settings are read via `process.env.X` on the server. Variables prefixed `NEXT_PUBLIC_` are inlined into client bundles at build time: never put secrets there. Different files per environment (`.env.development`, `.env.production`); validate them at startup (zod).
