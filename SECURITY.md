# Security Policy

## Supported versions

Security fixes are applied to the current `master` branch and the latest published version of `@yad-qasim/krdfonts`.

## Reporting a vulnerability

Please do not open a public issue for a security vulnerability.

Use GitHub's private vulnerability reporting for this repository when available. If private reporting is unavailable, contact the repository owner through their GitHub profile instead of disclosing the issue publicly.

Include:

- affected component or route
- reproduction steps
- expected and actual behavior
- impact assessment
- any relevant logs, screenshots, or proof-of-concept details

Please do not include secrets, personal data, or real credentials in reports.

## Security design notes

The CLI validates registry structure, restricts registry URLs and redirects, enforces response-size limits, verifies SHA-256 hashes, verifies file sizes and font signatures, stages collection installs, and writes files atomically.

The website uses generated integrity metadata, strict route validation, encoded static font paths, nonce-based Content Security Policy for HTML, restrictive browser security headers, exact dependency versions, and disabled dependency lifecycle scripts.
