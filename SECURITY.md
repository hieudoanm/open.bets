# Security policy

## Supported versions

The `master` branch is supported. Security fixes are applied to the default branch; there are no long-term support release lines.

## Reporting a vulnerability

Do not disclose security vulnerabilities in public GitHub issues.

Please report privately through GitHub's private security advisory workflow for
this repository when available, or contact the maintainer through the channels
listed on <https://github.com/hieudoanm>.

Include reproduction steps, affected versions or commits, platform details, and
any relevant logs with secrets and personal data removed.

## Security posture

open.bets is a read-only interface over historical football odds data:

- no real betting, payments or money movement exists in the product;
- the main exposure is rendered third-party data — treat odds/scraped datasets
  as untrusted input and escape everything rendered;
- no accounts or user data collection.

## Sensitive areas

Extra review is required for changes involving:

- data import pipelines and their parsing of external datasets;
- rendering of dataset-derived strings (XSS);
- dependency updates.
