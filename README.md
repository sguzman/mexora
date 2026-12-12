# Mexora

An evidence-driven registry of Mexico's technology ecosystem: organizations, coalitions, trade associations, professional societies, clusters, conferences, workshops, and other collective initiatives.

The **directory and institutional understanding are the product**; the geographic atlas is one view, alongside a relationship graph, event calendar, regional/sector analysis, and participation directory.

## Start here
- [Research protocol](docs/RESEARCH.md)
- [Roadmap](docs/ROADMAP.md) and [campaign ledger](research/campaigns.json)
- [Resume state](STATE.md) and [agent instructions](AGENTS.md)
- [Data model](docs/DATA.md)
- [Sources](data/sources.json), [entities](data/entities.json), [relationships](data/relationships.json), [discovery queue](data/leads.json)

Run `python3 scripts/check.py` from the repository root to validate registry integrity. No third-party Python dependencies. Research is conducted in English with original Spanish names retained. Public organizational channels only; no personal dossiers. Existing repository license retained; external material remains subject to its own terms.

## Initial scope
Mexico nationwide, including local and national groups, regional chapters and online groups with a documented Mexican connection. Ordinary companies and individuals are not the default unit of research.

## Directory preview
Run `python3 -m http.server 8000` from the repository root and open <http://localhost:8000/>. See [directory implementation](docs/DIRECTORY.md).

## Hosted directory
[Mexora on GitHub Pages](https://sguzman.github.io/mexora/)

The owner enabled GitHub Pages; the application uses relative asset paths and requires no backend.

## Maintenance
See [maintenance guide](docs/MAINTENANCE.md). Run `python3 scripts/audit.py` for a read-only review queue.
