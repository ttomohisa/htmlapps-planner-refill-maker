# Security Policy

## Supported version

Security fixes target the latest version on the default branch.

## Reporting a vulnerability

Do not publish sensitive vulnerability details in a public issue. Use the repository owner's private security reporting channel when available.

Include:

- Affected commit or version.
- Reproduction steps.
- Expected and actual behavior.
- Security impact.
- A minimal test file when file parsing is involved.

## Trust model

Planner Refill Maker is a static browser application with no backend.

- The standalone app uses `connect-src 'none'`, with no runtime API, CDN or peer-to-peer connection.
- No third-party runtime libraries. The current dependency and lock manifests both contain empty dependency lists.
- No analytics, telemetry, remote fonts, or silent update checks.
- Settings import and PDF creation run locally. The user chooses which files to open and save.

A generated HTML file is executable code. Distribute it through a trusted channel and verify hashes for high-trust workflows.

The optional WebRTC pairing component in the repository is excluded from this application.

## Input files

The app accepts a local settings file. Changes to file handling should follow these rules.

- Validate type, size, and structure before expensive processing.
- Avoid unbounded allocation or recursion.
- Handle malformed data without exposing stack traces to users.
- Release Blob URLs, workers, canvas resources, and large buffers.
- Make destructive transformations reversible where practical.
- Never upload a selected file unless the product explicitly requires it and the user is clearly informed.

### Planner settings boundary

Planner Refill Maker accepts only local, user-selected settings JSON up to 64 KiB. Both the selected file size and decoded UTF-8 size are checked. The fixed app discriminator and format version must match. Required configuration fields are copied through an allowlist and validated for type, bounds, enums, date/hour relationships, colors, and layout/type pairing. The file must include the layouts required by its version. A dated daily selection must contain a matching weekday. A rejected file leaves the current settings and PDF intact. Unknown keys, including prototype-shaped keys, never become application state. Imported strings are never rendered as HTML.

The same decoder validates legacy browser storage, allowing missing known settings to use defaults. Derived base dimensions are ignored and recomputed from the built-in named preset or validated Custom dimensions. Invalid records are preserved without an initial autosave overwrite; recovery requires a confirmed import/reset. Storage failures remain visible. Import confirmation does not include or execute arbitrary file metadata, and stale asynchronous work is discarded.

Settings downloads include personal days off, event names and custom labels. They exclude PDF bytes, Blob URLs, runtime state, the output filename and language preference. The app processes these files locally. Review saved settings before sharing a file.

## Dependency review

Before adding or upgrading a package:

- Confirm the package identity and exact version.
- Review the scheduled dependency Issue; never treat an available update as an automatic approval to upgrade.
- Review its license and required notices.
- Inspect the browser bundle and package scripts.
- Confirm every runtime support asset is embedded.
- Refresh the selected lock entry with the dependency scripts; never hand-edit a lock hash to bypass a mismatch.
- Rebuild with a clean cache.
- Test with the network disabled.
