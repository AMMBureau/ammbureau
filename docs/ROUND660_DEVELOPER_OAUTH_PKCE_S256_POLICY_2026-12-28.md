# Round660 — Developer OAuth PKCE S256 policy — 28 December 2026

## Change
Added a pure OAuth authorization-request PKCE policy primitive. It requires the S256 method (never `plain`), a correctly shaped SHA-256 base64url challenge, a bounded client identifier, and a high-entropy-format state value. Request data is snapshotted from own enumerable data descriptors; accessors, inherited/extra fields, hostile reflection proxies and revoked proxies fail closed.

Added a verifier check using SHA-256 and Node's constant-time `timingSafeEqual` for equal-length digests. The verifier is constrained to RFC 7636 unreserved characters and 43–128 characters.

## Verification
The developer application policy workflow now runs the PKCE regression suite, covering valid challenge/verifier, wrong verifier, malformed challenges, downgrade to `plain`, missing/weak state, malformed client IDs, accessor and proxy attacks.

## Scope boundary
This is a reusable policy primitive, not an OAuth authorization/token endpoint. It does not authenticate clients, resolve registered redirect URIs, persist authorization codes/challenges, bind challenge state to a one-time code, implement code expiry/consumption, issue tokens, or prove runtime integration. Those remain Developer Platform acceptance requirements; production access remains disabled.
