# AMMB Documentation Library

The searchable web documentation portal is [index.html](./index.html).

## Inventory snapshot

- **667** indexed files under `docs/` (excluding the portal itself).
- **3.87 MiB** of source content (4,057,242 bytes, approximately 3,962 KiB).
- Categories are computed from the current repository paths and document names. Every indexed file is included exactly once.
- Existing physical directories: `architecture/`, `frontend/`, `marketing/`, `recovery/`, `recovery/patches/`, and `status/`, alongside the `docs/` root.

## Features

- Search-as-you-type across document titles, paths and categories.
- Category navigation, tabbed collections and responsive multi-card results.
- Desktop collapsible sidebar; icon rail remains visible while collapsed.
- Mobile-first slide-in navigation with backdrop and Escape-key dismissal.
- In-page document reader, direct source links and per-document print actions.
- Print stylesheet hides application chrome and formats the selected document for paper.
- No third-party JavaScript or CSS dependencies; the portal and index are static.

## Use

1. Open `docs/index.html` in a browser or host the repository's `docs/` directory on a static web host.
2. Search or choose a category.
3. Select **Read document** to open the reader, or **File** for direct file access.
4. Select **Print** to print the selected document.

### Local-file note

Some browsers restrict JavaScript `fetch()` when an HTML file is opened using the `file://` protocol. In that case, the reader offers the GitHub-rendered source and direct local-file links. For full in-page preview and print, serve the repository through GitHub Pages or another static HTTP server.

## Organization and no-omission policy

The portal is a discovery and presentation layer; it does not move or rename the existing source documents. All 667 current documentation files are indexed. Physical reorganization is deliberately kept separate: moving hundreds of historical records without first rewriting and validating their relative links, evidence references, workflow paths and recovery lineage could break the canonical record. Use the category views as the complete virtual taxonomy until a link-aware migration can be validated. Never delete or overwrite historical evidence to make the folder structure look cleaner.

## Accessibility

Semantic landmarks, labelled controls, keyboard-operable buttons, Escape-key dismissal, live search result counts, visible focus states, reduced-motion support and responsive navigation are included. Print layout is provided by the `@media print` stylesheet.
