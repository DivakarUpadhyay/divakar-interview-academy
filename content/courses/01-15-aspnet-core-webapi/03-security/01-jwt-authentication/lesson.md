---
title: JWT authentication
slug: jwt-authentication
grade: Intermediate
priority: High
---

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        o.Authority = "https://login.microsoftonline.com/<tenant-id>/v2.0";   // or your identity server
        o.Audience = "api://shop-api";
        // for self-issued tokens instead:
        // o.TokenValidationParameters = new() { ValidateIssuer = true, ValidIssuer = "...", ValidateAudience = true,
        //     ValidAudience = "...", ValidateLifetime = true, IssuerSigningKey = new SymmetricSecurityKey(keyBytes), ClockSkew = TimeSpan.FromMinutes(1) };
    });
builder.Services.AddAuthorization(o => o.AddPolicy("orders.write", p => p.RequireClaim("scp", "Orders.Write")));

app.UseAuthentication();
app.UseAuthorization();
```

A **JWT** has three Base64Url parts: `header.payload.signature`. The payload holds claims (`sub`, `iss`, `aud`, `exp`, `iat`, roles/scopes). It is signed, not encrypted: anyone can read it, so never put secrets in it. The server validates signature, issuer, audience and expiry without a DB lookup (stateless).

- **Access token**: short-lived (5–60 min). Refresh token: long-lived, stored securely, rotated on use, revocable server-side.
- OAuth 2.0 flows: **Authorization Code + PKCE** (SPAs, mobile, web), Client Credentials (service-to-service). Implicit and password grants are deprecated.
- OpenID Connect adds identity (ID token) on top of OAuth 2.0.

### How it works

The client signs in at an identity provider (Microsoft Entra ID, Auth0, Keycloak, or your own token endpoint) and receives an access token. It sends it on every call as `Authorization: Bearer <token>`. The JWT bearer handler checks the signature with the issuer's public key (downloaded once from the issuer's metadata and cached), then checks issuer, audience and expiry. If all pass, it builds a `ClaimsPrincipal` and `[Authorize]` and policies decide what the user may do. No database call is needed per request.

Because the token is valid until it expires, you can't "log out" a stolen token instantly. That is why access tokens are short-lived and refresh tokens are revocable.

### Common mistakes

- Storing tokens in `localStorage` in a browser app, where any XSS script can read them. A backend-for-frontend with an HttpOnly cookie is safer.
- Turning off `ValidateAudience` or `ValidateIssuer` "to make it work". Then a token issued for another app is accepted by yours.
- A weak or committed signing key for self-issued tokens. Use at least 256 random bits and keep it in Key Vault or user secrets.
- Forgetting that the default `ClockSkew` is 5 minutes, then wondering why "expired" tokens still work for a while.

### Real-world example

A company's React portal signs users in with Entra ID using Authorization Code + PKCE. The API trusts only tokens with audience `api://shop-api`. Managers get the `Orders.Approve` scope, and the approve endpoint has `RequireAuthorization("orders.approve")`. A nightly billing job uses Client Credentials with its own app identity, so its calls show up separately in the logs.

### Try it yourself

1. Issue a token from a test endpoint with `JsonWebTokenHandler`, then call a protected endpoint with and without it.
2. Paste the token into the [JWT decoder](/tools/jwt-decoder) and find `exp`, `aud` and your custom claim.
3. Add a policy that requires a `department` claim equal to `finance`.
