---
title: Security: antiforgery, XSS, HTTPS, CORS
slug: security-antiforgery-xss-https-cors
grade: Intermediate
priority: High
---

- **CSRF:** cookie-authenticated forms must include an antiforgery token. The form tag helper adds it; validate with `[ValidateAntiForgeryToken]` or globally with `AutoValidateAntiforgeryTokenAttribute`.
- **XSS:** Razor HTML-encodes `@` output; never `Html.Raw` user input; add a Content-Security-Policy header.
- **HTTPS + HSTS:** `UseHttpsRedirection()`, `UseHsts()` in production.
- **Open redirect:** use `LocalRedirect()` / `Url.IsLocalUrl(returnUrl)` for return URLs.
- **Cookies:** `HttpOnly`, `Secure`, `SameSite=Lax/Strict`.
- **Error pages:** developer exception page only in Development.
