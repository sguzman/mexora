# C05 batch 02 — 2026-12-12

- ICPC México — National collegiate competitive programming coordination and contest platform.
- Gran Premio de México — Recurring university programming competition cycle.
- Gran Premio de México 2026 — 2026 competition cycle; exact full-cycle dates not recorded.
- XXI Concurso Nacional de Programación ANIEI 2026 — ICPC directory reports completed hybrid contest and 80 teams.
- ICPC Masters México 2026 — Directory reports completed contest at ITESO with 27 teams.
- CODEFEM 2026 — Directory reports completed distributed and online contest with 85 teams.
- Code Rush 2026 — Directory reports completed contest organized by Club de Algoritmia de Puebla.
- Club de Algoritmia de Puebla — Organizer identified in ICPC directory; independent website and continuing activity unverified.
- DevFest Cancún 2026 — Published two-day agenda at Universidad del Caribe; occurrence not independently confirmed.
- Hack Maya 2026 — Hackathon scheduled within DevFest Cancún; occurrence not independently confirmed.
- Dev Fest 2026: Collaborative Innovation — Upcoming organizer listing at interactive science museum; date block spans three days although description says one day.

Schema inspection: scripts/check.py validates optional start_date/end_date and ordering, but lacks occurrence status validation. Introduced optional event_status on newly reviewed editions: announced = organizer schedule only, completed = report or organizer result, unknown = insufficient evidence. This is separate from institutional status; announced does not imply future. Existing editions without field remain unknown. Next batch formalize field and validator; audit earlier dates. Gran Premio is a competition series represented by existing conference_series kind pending schema refinement. ANIEI hackathon call contains conflicting congress ordinal (XXIX vs XXXIX), same date and host, linked with caveat. Tepic listing dates Dec 18–20 conflict with one-day prose; confirm before travel. ICPC national final date unconfirmed in directory, not promoted. No personal data.
