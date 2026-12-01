## [Beginner|High] What is MVC? Explain the role of each component.

Model–View–Controller separates an app into three parts. The **Model** holds data, business rules and validation (entities, view models). The View renders UI from a model (Razor `.cshtml`). The Controller receives the request, works with services and models, and returns a result (view, redirect, JSON). Benefits: separation of concerns, testable controllers, parallel work on UI and logic, and clean URLs through routing.

## [Beginner|High] Explain the ASP.NET Core MVC request lifecycle.

Kestrel receives the request, which flows through the middleware pipeline (exception handling, HTTPS, static files, routing, authentication, authorisation). Endpoint routing selects the controller action. The controller is created via DI, then the filter pipeline runs: authorisation filters → resource filters → model binding and validation → action filters → the action executes → result filters → result execution (the view engine renders the view with its layout and partials). Exception filters handle errors in that stage, and the response goes back out through the middleware.

## [Beginner|High] What is the difference between ViewData, ViewBag and TempData?

`ViewData` is a string-keyed dictionary and `ViewBag` is a `dynamic` wrapper over the same data. Both live only for the current request (controller → view) and need no casting with ViewBag. `TempData` persists until it is **read**, typically across one redirect (PRG flash messages); it's stored in a cookie by default or in session. `Keep()`/`Peek()` retain values. Prefer strongly typed view models over all three for real data.

## [Beginner|High] What is the difference between conventional and attribute routing?

Conventional routing defines URL templates centrally (`{controller=Home}/{action=Index}/{id?}`) and is good for uniform MVC apps. Attribute routing puts templates on controllers/actions (`[Route("products/{id:int}")]`), giving precise control, constraints and versioning; it's required for `[ApiController]`. Both can coexist. Attribute routes are matched without the conventional patterns.

## [Beginner|High] What is model binding?

The process of mapping HTTP request data (form fields, route values, query string, headers, body, files) to action parameters and model properties by name. Attributes `[FromForm]`, `[FromQuery]`, `[FromRoute]`, `[FromHeader]`, `[FromBody]` and `[FromServices]` control the source. After binding, validation runs and fills `ModelState`.

## [Beginner|High] How does validation work in ASP.NET Core MVC?

Data annotations (`[Required]`, `[StringLength]`, `[Range]`, `[EmailAddress]`, `[RegularExpression]`, `[Compare]`) on models are checked after model binding, and the results go into `ModelState`. Check `ModelState.IsValid` in the action and redisplay the view with errors. Tag helpers emit `data-val-*` attributes, so jQuery Unobtrusive Validation validates on the client too. Custom rules use a `ValidationAttribute`, `IValidatableObject` or FluentValidation. Server-side validation is mandatory because the client side can be bypassed.

## [Beginner|Medium] What are `_Layout`, `_ViewStart` and `_ViewImports`?

`_Layout.cshtml` is the master template (header, nav, footer) with `@RenderBody()` and optional `@RenderSection`. `_ViewStart.cshtml` runs before every view in its folder and usually sets `Layout = "_Layout"`. `_ViewImports.cshtml` holds shared directives: `@using`, `@addTagHelper`, `@inject`: for all views in that folder hierarchy.

## [Intermediate|High] Partial view vs view component: when do you use which?

Use a **partial view** to reuse markup when the parent already has the data (e.g. a product card in a list). Use a view component when the widget needs its own logic and data from services, independent of the page's model (shopping cart badge, navigation menu, "latest posts"). View components replace MVC 5 child actions and can be invoked as tag helpers (`<vc:cart />`).

## [Intermediate|High] What are filters? List the types and their execution order.

Filters run code at specific stages of the MVC action pipeline: **Authorization** → Resource → (model binding) → Action → action → Action (after) → Result → result execution → Result (after). Exception filters catch unhandled exceptions from these stages. They can be applied globally, per controller or per action (in that order on the way in), and use DI via `ServiceFilter`/`TypeFilter`. Use cases: auth, logging, caching, validation, error handling.

## [Intermediate|High] What is the difference between middleware and filters?

Middleware is part of the ASP.NET Core pipeline. It runs for every request, including static files and non-MVC endpoints, works with `HttpContext` only, and its order is set in Program.cs. Filters are part of MVC. They run only for controller actions and Razor Pages, and can see MVC context such as `ModelState`, action arguments and `IActionResult`. Use middleware for cross-cutting HTTP concerns (logging, CORS, exception handling) and filters for action-specific concerns (validation, audit per action).

## [Intermediate|High] What are tag helpers? How are they better than HTML helpers?

Tag helpers are server-side C# classes that enhance HTML-looking elements via `asp-*` attributes (`<input asp-for="Name" />`, `<a asp-action="Details" asp-route-id="5">`). Compared with HTML helpers (`@Html.TextBoxFor`), they look like plain HTML, give better IntelliSense, are friendlier to designers, and add features automatically (antiforgery tokens in forms, cache-busting with `asp-append-version`). Custom tag helpers derive from `TagHelper`.

## [Intermediate|High] How do you prevent CSRF attacks in ASP.NET Core MVC?

Use antiforgery tokens. The form tag helper injects a hidden `__RequestVerificationToken` field paired with a cookie. Validate with `[ValidateAntiForgeryToken]` per action or globally with `AutoValidateAntiforgeryTokenAttribute`. For AJAX, send the token in a header (`RequestVerificationToken`) configured via `AddAntiforgery(o => o.HeaderName = ...)`. `SameSite` cookies add defence in depth. APIs using JWT in the Authorization header aren't vulnerable in the same way.

## [Intermediate|Medium] What is the difference between `RedirectToAction`, `Redirect` and `LocalRedirect`?

All send a 302 by default (`*Permanent` variants send 301/308). `RedirectToAction("Details", new { id })` builds the URL from routing. `Redirect(url)` goes to any URL, including external ones, which is risky with user input (open redirect). `LocalRedirect(url)` only allows local URLs and throws otherwise, so use it for `returnUrl` after login.

## [Intermediate|Medium] What is Post-Redirect-Get and why is it used?

After a successful POST, the server responds with a redirect (302/303) to a GET page instead of rendering a view directly. Refreshing the browser then repeats the harmless GET instead of resubmitting the form, which prevents duplicate orders or payments. `TempData` carries the success message across the redirect.

## [Intermediate|Medium] What is an Area in MVC?

A way to partition a large MVC app into functional sections (Admin, Billing, Customer), each with its own Controllers, Views and Models folders. Controllers are marked `[Area("Admin")]` and routes include `{area:exists}`. Tag helpers use `asp-area`.

## [Intermediate|Medium] How do you handle errors globally in MVC?

In production, `app.UseExceptionHandler("/Home/Error")` (shows a friendly error page, logs the exception) plus `app.UseStatusCodePagesWithReExecute("/Error/{0}")` for 404s. In development, the developer exception page is enabled by default. Exception filters handle MVC-specific cases. .NET 8 adds `IExceptionHandler` implementations registered with `AddExceptionHandler<T>()`. Always log with a correlation ID and never show stack traces to users.

## [Advanced|High] How does authentication differ between an MVC app and a Web API?

MVC apps usually use **cookie authentication**: after login (Identity or OpenID Connect via Entra ID), an encrypted auth cookie identifies the user on each request, and antiforgery tokens protect forms. Web APIs consumed by SPAs or mobile apps usually use JWT bearer tokens in the `Authorization` header, validated statelessly (issuer, audience, signature, expiry). In both, authorisation uses `[Authorize]` with roles, claims or policies. For SPAs, a BFF (Backend-for-Frontend) that keeps tokens server-side and uses cookies is now recommended for security.

## [Advanced|Medium] How would you implement resource-based authorisation (e.g. only the owner can edit a document)?

Attribute-based roles can't express "owner of this specific document". Load the resource, then call `IAuthorizationService.AuthorizeAsync(User, document, "EditPolicy")`. Write an `AuthorizationHandler<SameOwnerRequirement, Document>` that succeeds when `document.OwnerId == user id` or the user is an admin. Return `Forbid()` on failure. This also prevents IDOR attacks.

## [Advanced|Medium] How do you unit-test an MVC controller?

Inject dependencies through interfaces and mock them (Moq/NSubstitute). Instantiate the controller, call the action, and assert on the `IActionResult` type and model: `var result = Assert.IsType<ViewResult>(await controller.Details(5)); Assert.IsType<Product>(result.Model);`. Set `controller.ControllerContext` with a fake `HttpContext`/`User` when needed. For routing, filters and views end to end, use integration tests with `WebApplicationFactory`.

## [Scenario|High] Users double-click "Place Order" and two orders are created. How do you fix it?

Defence in layers: (1) disable the button on submit with JavaScript; (2) use **Post-Redirect-Get**; (3) make the server idempotent: generate an order token (GUID) when rendering the form, store it in a hidden field, and enforce a unique constraint on it in the DB, so a second POST with the same token is rejected or returns the existing order. The DB unique constraint is the only fully reliable guard.

## [Scenario|High] A product page shows another customer's order when the URL ID is changed. What is the bug and the fix?

It's an **IDOR** (Insecure Direct Object Reference) / broken access control. The action loads by ID without checking ownership. Fix: always scope queries by the current user (`db.Orders.Where(o => o.Id == id && o.CustomerId == userId)`), or use resource-based authorisation. Return 404 (not 403) to avoid revealing existence. Audit other endpoints, add integration tests for access control, and consider EF Core global query filters for multi-tenant data.

## [Scenario|Medium] Your MVC home page takes 4 seconds. Profiling shows 120 SQL queries per request. What do you do?

That's an **N+1 query problem**: views or lazy loading trigger a query per item. Fix: load all needed data in the controller/service with one or a few queries using `Include` or, better, projections (`Select` into a view model). Disable lazy loading. Cache rarely changing data (categories, menus) with `IMemoryCache`/`HybridCache` or the `<cache>` tag helper. Add output caching for anonymous pages. Measure again with logging of EF queries or MiniProfiler.

## [Scenario|Medium] After deploying, users see old CSS/JS from browser cache. How do you prevent this?

Use cache busting. `asp-append-version="true"` on `<script>`, `<link>` and `<img>` adds a hash query string that changes when the file changes. In .NET 9+, `MapStaticAssets()` with `.WithStaticAssets()` fingerprints and compresses assets at build time with long-lived caching headers. Bundlers (Vite/webpack) produce hashed file names.
