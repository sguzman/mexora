# Registry maintenance

Run `python3 scripts/audit.py --as-of 2026-12-12` for a deterministic audit. Omit the date for today's local calendar date. Default review-age threshold is 90 days; this is a triage policy, not a statement of invalidity. The audit does not mutate data or fetch URLs.

Review normalized name collisions and repeated URL groups manually; retain separate claims and access histories. Only merge with explicit evidence and update all references. Recheck past announced events with organizer reports before promoting occurrence. Undated events remain unknown. Recheck elapsed opportunities against official sources before changing availability. Prioritize upcoming deadlines and dated announcements, then stale records and low-coverage states. Never treat absence of evidence as inactivity. Preserve retrieval failures and date conflicts. Run registry and browser CI after changes.

Baseline 2026-12-12: 512 entities, 572 sources, 405 relationships, 20 opportunities, 32 reviewed federal entities; zero normalized-name or directed-edge collisions; 19 repeated exact source URL groups; 34 past announced events and 25 undated event records. These are candidates, not confirmed defects. Source URLs may legitimately repeat across distinct claims. CI #96 passed before this maintenance change.

Targeted lifecycle review: two event statuses updated using indexed institutional retrospective reports, with 32 remaining past announcements retained in research/c11-event-review.json. No claim of exhaustive source revalidation. CI #97 passed before changes.

Project closed after final implementation CI #98. Future refreshes are separate maintenance work; see research/PROJECT-CLOSEOUT.md.
