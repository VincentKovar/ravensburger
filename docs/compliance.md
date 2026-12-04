# Compliance notes

Working notes for the build, not legal advice.

## Disney and Lorcana IP
- Ship no card art, characters, logos or screenshots.
- Link to official images instead of copying them.
- Never imply Disney or Ravensburger endorsement. Keep the unofficial banner on every page.
- Follow the Ravensburger Community Code: free to use, credited, non-commercial.
- Precedent: a fan-made client, Pixelborn, shut down in 2024 after Disney objected.

## Kids' privacy
- The game is rated 8 plus and has a family audience.
- The amended COPPA Rule has been enforceable since 2026-04-22.
- This app collects no personal data and no analytics.
- The launch plan avoids behavioral targeting of under-13 users and lists consent, data minimization and platform kids policies as gates.

## API and data terms
- Respect rate limits and caching. Lorcast: 50 to 100 ms spacing, cache 24 hours.
- Store only what each provider's terms allow.
- Reddit and TikTok research APIs have use limits. Check terms before enabling.
- Paid data (Newzoo full, VG Insights, Sensor Tower) is never copied into the repo. Only public summaries are cited, with source and date.

## Secrets
- Keys live in `.env` or GitHub Secrets only.
- Connector dialogs never collect passwords.

## Honesty
- Every number carries a tag.
- The Fact sheet states what is known, assumed, unknown and pending.
- The app claims no insider knowledge.
