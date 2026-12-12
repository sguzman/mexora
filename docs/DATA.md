# Data model v0.1

JSON arrays in data/ are canonical. IDs are stable lower-case slug strings. Sources are shared. Lead IDs are separate from entity IDs. Entity records: id, name, kind, description, topics, scope (local/regional/national/international/online/unknown), status (active/dormant/defunct/unknown), verification (source_supported/primary_verified/corroborated), locations, website, last_reviewed, evidence. Optional aliases, institutional_contacts, participation, event dates, recurrence, language and role attribution. An event series and its edition have distinct IDs. Every claim of current activity needs dated evidence; source_supported does not imply independent verification.

Locations: state, city, optional venue, precision (venue/city/region/online/unknown), latitude/longitude (both null or both numeric; never impute an exact position). Multiple locations allowed. All fields may remain unknown where appropriate. Coordinates require a source. For national/online groups without verified physical locations, use an empty location array or non-mappable record.

Evidence: source_id, fields (list of claims/field paths), note (what source actually supports). Sources: id, url, kind, accessed_on, note. Relationships: id, from_id, to_id, kind, evidence, last_reviewed, optional effective date. Leads: id, name, source_id, listed_roles, status (pending/resolved/unresolved/excluded), resolved_entity_id, optional rationale (required for unresolved/excluded). Unknown is not a negative finding.

Entity kinds: community, coalition, trade_association, professional_society, industry_cluster, conference_series, workshop_series, event_edition, hackathon, makerspace, research_institution, academic_unit, incubator, accelerator, public_program, technology_park, network, other.

Coverage file holds all 32 entities of Mexico; status not_started/in_progress/reviewed with search notes. Reviewed means a documented search pass, not exhaustive coverage. Data fields and implementation may evolve through documented migrations.

## Event occurrence status

Every `event_edition` requires `event_status`; individual hackathons may also use it, while recurring series must not. Values: `announced` (published plan, occurrence not established), `completed` (source reports actual occurrence), `cancelled`, `postponed`, `unknown` (insufficient evidence). Each status requires evidence explicitly naming the field. Institutional `status` remains separate. A past announced date is not proof of completion; an upcoming date is not proof of registration availability. Do not infer a date from publication dates or recurrence. Missing start/end dates stay missing. Calendar views must distinguish unknown dates and show date conflicts in notes.

Relationship IDs use hyphens, including the relationship-kind segment; the `kind` value itself is unchanged. Legacy underscore IDs were migrated on 2026-12-12; see `research/relationship-id-migration.json` for the old-to-new mapping.

## Relationship interpretation (C07)

Edges are directed, evidence-backed assertions, not generic graph adjacency. `part_of` denotes institutional or program inclusion, not necessarily direct administrative reporting; `member_of` and `chapter_of` require explicit membership or chapter evidence. `represented_by` identifies the representative institution listed by a directory, not exclusive ownership. `supported_promotion_of`, `promotes`, `lists_as_friendly_community` and `lists` do not establish sponsorship, membership or contractual partnership. `associated_with` is a weak relation requiring specific evidence notes, not interchangeable with `partnered_with`. Preserve original evidence and relation IDs until a documented migration is justified. Isolated entities are legitimate when no relationship is supported. Graph views may group edge types for presentation but must retain original kinds.

### Partnership classification

`event_collaboration` describes event-specific cooperation (including announced cooperation, not proof of completion); `project_collaboration` describes bounded project cooperation; `listed_ally` records self-reported ally/collaborator listings without claiming an agreement; `documented_agreement` records a reported agreement, not current validity; `listed_service` means a service is included in an offering; `project_support` records reported support without inferring its financial nature. `partnered_with` remains for other explicitly described alliances pending review. Stable edge IDs are opaque historical identifiers, and may not match the current kind after a documented reclassification. Use kind, not ID text, for filtering. See research/c07-partnership-audit.json. This audit uses stored evidence notes, not fresh source verification.
