# Handoff Checklist — Spec Kit

## Pre-flight
- [ ] G5 approved in STATUS.md? NO — user override recorded (see app-design/00-status/STATUS.md). Formal approval still pending.
- [ ] Brief within paste limit? Yes (< 4000 words).
- [ ] Open blockers listed? Yes (RLS manual inspection, user_id text/uuid link, test Supabase project).
- [ ] File paths correct for this project? specs/001-fitness-tracking-pwa/, src/, public/.

## Blockers to resolve before /speckit.implement
- RLS policies manual inspection (not done via MCP).
- user_id text vs auth.uid() uuid link confirmation at runtime.
- Dedicated Supabase test project for integration tests.
- "No migration necessary" is a hypothesis, unvalidated.

## Next commands
See next-steps.md.