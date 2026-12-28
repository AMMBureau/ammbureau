# Round653 — developer redirect path canonicalization guard — 28 December 2026

## Change

The developer application registration policy now rejects percent-encoded dot, slash and percent characters in OAuth redirect URI values, in addition to its existing rejection of encoded controls and backslashes. This closes path-separator and double-decoding ambiguity between URL parsers, reverse proxies and downstream callback routers.

Regression cases cover encoded slash (both hex cases), encoded backslash, encoded dot-segment markers and double-encoded separator/dot markers.

## Boundary

The change is a registration-time validation policy only. It does not implement OAuth/OIDC endpoints, authorization-code exchange, PKCE verifier storage, token issuance, application persistence, MAC vault provisioning or production approval. Existing strict redirect URI allowlisting and exact callback matching remain required at runtime. Production access remains disabled by the draft policy.

## Verification

The change is covered by the dedicated developer application policy workflow and must pass on the exact pull-request head before merge.
