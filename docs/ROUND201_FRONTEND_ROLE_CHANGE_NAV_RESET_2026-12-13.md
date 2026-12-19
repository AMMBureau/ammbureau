# Round201 — Frontend role-change navigation reset

Date: 2026-12-13

When authenticated account permissions no longer authorize the selected workspace, the frontend already redirects to Overview. This increment also closes the mobile navigation drawer during that reset, preventing a stale unauthorized navigation surface from remaining open after a role/permission change.

The server remains authoritative; this is defense-in-depth UI behavior, not a replacement for backend authorization.

Validation: focused workspace-access tests 5 passed; full offline suite 268 passed, 0 failed, 0 skipped. Browser/runtime role-change testing was not run because the frontend cannot currently be built in this workspace.

The candidate remains non-canonical. Production remains NO-GO until source recovery/integration, dependency restoration, build, runtime/security/acceptance verification, and deployment are complete.

Patch ZIP SHA-256: d5c821cb68db218c0f380c7eed7069a0d86badc451dac1552b0aa1a4853e89b5