## [Beginner|High] What is semantic HTML and why is it important?

Using elements that describe meaning: `header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `button`, headings, instead of generic `div`/`span`. Benefits: accessibility (screen readers use landmarks and roles), SEO (search engines understand structure), built-in behaviour (buttons are focusable and keyboard-operable), and readable code.

## [Beginner|High] Explain the CSS box model. What does box-sizing: border-box do?

Each element is content + padding + border + margin. With the default `content-box`, `width` sets only the content, so padding and border are added on top. With `border-box`, `width` includes content, padding and border, which makes sizing predictable: most projects set it globally.

## [Beginner|High] What is CSS specificity? Which rule wins?

Specificity scores selectors as (ids, classes/attributes/pseudo-classes, elements); higher wins, inline styles beat selectors, `!important` beats normal declarations, and with equal specificity the later rule wins. Example: `#nav a` (1,0,1) beats `.menu a.active` (0,2,1). Keep specificity low with classes to avoid override wars.

## [Beginner|High] Flexbox vs Grid: when do you use each?

Flexbox is one-dimensional (a row or a column), content-driven: nav bars, toolbars, centring, distributing items. Grid is two-dimensional (rows and columns together), container-driven, page layouts, card galleries, forms. Often Grid for the overall layout and Flexbox inside components.

## [Beginner|High] How do you centre a div horizontally and vertically?

Flexbox: parent `display:flex; justify-content:center; align-items:center;`. Grid: parent `display:grid; place-items:center;`. Horizontal only for a block with a width: `margin: 0 auto`. Absolute: `position:absolute; inset:0; margin:auto;` with a set size, or `top:50%; left:50%; transform:translate(-50%,-50%)`.

## [Beginner|Medium] Difference between display: none, visibility: hidden and opacity: 0?

`display:none` removes the element from layout and the accessibility tree. `visibility:hidden` hides it but keeps its space and it can't be clicked. `opacity:0` makes it transparent but it keeps its space and still receives clicks and focus.

## [Beginner|Medium] What are the different position values?

`static` (default flow), `relative` (offset from its normal place, anchor for absolute children), `absolute` (out of flow, relative to nearest positioned ancestor), `fixed` (relative to the viewport), `sticky` (behaves relative until a scroll offset, then fixed within its container).

## [Intermediate|High] How do you make a website responsive?

Viewport meta tag, mobile-first CSS with `min-width` media queries, fluid layouts (Flexbox/Grid, `%`, `fr`, `minmax`, `clamp`), responsive images (`max-width:100%`, `srcset`, `<picture>`), relative units (`rem`), container queries for reusable components, testing on real devices and DevTools device mode, and avoiding fixed widths and horizontal scroll.

## [Intermediate|High] What are media queries and container queries?

Media queries apply styles based on the viewport/device (`@media (min-width: 768px)`, `prefers-color-scheme`, `prefers-reduced-motion`, print). Container queries apply styles based on the size of a parent container (`container-type: inline-size; @container (min-width: 400px)`), so a component adapts wherever it is placed, e.g. a card in a narrow sidebar vs a wide main area.

## [Intermediate|High] How do you make a web page accessible?

Semantic HTML, labels for inputs, `alt` text, real buttons/links, keyboard navigation with visible focus, colour contrast ≥ 4.5:1, logical heading order, `lang` attribute, ARIA only where native HTML can't (live regions, expanded states), respect reduced motion, and test with Lighthouse/axe and a screen reader. Target WCAG 2.1/2.2 AA.

## [Intermediate|Medium] What is the difference between em, rem, %, vw and px?

`px` is fixed; `em` is relative to the element's/parent's font size (compounds when nested); `rem` is relative to the root font size (predictable, respects user font settings); `%` is relative to the parent dimension; `vw`/`vh` are 1% of the viewport width/height (`dvh` accounts for mobile browser bars).

## [Intermediate|Medium] CSS variables vs Sass variables?

CSS custom properties exist at runtime: they cascade and inherit, can be changed by media queries, classes or JavaScript, perfect for themes and dark mode. Sass variables are compile-time constants, replaced in the output CSS; useful for build-time logic (loops, mixins), but cannot change in the browser.

## [Intermediate|Medium] What is the critical rendering path and how do you optimise it?

HTML → DOM, CSS → CSSOM, combined into the render tree → layout → paint → composite. CSS blocks rendering and sync scripts block parsing. Optimise: small/critical CSS first, `defer` scripts, preload key fonts/images, compress and size images, avoid layout shifts by setting dimensions, animate `transform`/`opacity`.

## [Advanced|Medium] What is a stacking context and why does z-index sometimes not work?

A stacking context is an isolated layering group; `z-index` only compares elements within the same context. New contexts are created by positioned elements with `z-index`, `opacity < 1`, `transform`, `filter`, `isolation: isolate` and others. A child with `z-index: 9999` can't escape a parent context that is below another element, fix the parent's stacking, not the child's number.

## [Advanced|Medium] What are Core Web Vitals?

Google's user-experience metrics: LCP (Largest Contentful Paint, loading, good ≤ 2.5 s), INP (Interaction to Next Paint, responsiveness, good ≤ 200 ms; replaced FID in 2024) and CLS (Cumulative Layout Shift, visual stability, good ≤ 0.1). Improve with optimised images and fonts, less JavaScript, and fixed dimensions for media and ads.

## [Scenario|High] The layout looks fine on desktop but has a horizontal scrollbar on mobile. How do you find and fix it?

Use DevTools device mode and find the element wider than the viewport (temporarily `* { outline: 1px solid red }`, or check elements whose right edge exceeds the width). Usual causes: fixed widths (`width: 500px`), long unbroken text/URLs (`overflow-wrap: anywhere`), images without `max-width:100%`, `100vw` with a scrollbar, negative margins, tables and code blocks (wrap them in an `overflow-x:auto` container), and grid/flex children that can't shrink (`min-width: 0` on grid/flex items, `minmax(0, 1fr)`).

## [Scenario|Medium] A designer wants a card grid that shows 1 column on phones, 2 on tablets and 4 on desktop. Write the CSS.

```css
.cards { display: grid; gap: 16px; grid-template-columns: 1fr; }
@media (min-width: 640px)  { .cards { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1100px) { .cards { grid-template-columns: repeat(4, 1fr); } }
```

Or without breakpoints: `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));`: columns appear as space allows.

## [Scenario|Medium] Your page jumps around while loading (high CLS). What do you fix?

Set `width`/`height` (or `aspect-ratio`) on images, videos and iframes; reserve space for ads, banners and late-loading components (skeletons); use `font-display: swap` with similar fallback fonts or `size-adjust`; don't insert content above existing content after load; animate with `transform` instead of changing layout properties.
