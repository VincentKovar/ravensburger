# Connector Hub and login-connection dialog spec

Source data: `data/connectors.json`.

## Statuses
| Status | Meaning | Highlight |
|---|---|---|
| live_public | Public data or a free key | Green dot |
| pending_auth | Needs the user's own account or key | Amber outline, "Connect" button |
| paid_pending | Needs a subscription | Amber outline with a price tag |
| proprietary_pending | Internal or password protected company data | Red outline with a lock icon |
| experimental | Unofficial or community built | Grey outline with a flask icon |

## Where pending connectors show up
1. The Connector Hub grid, grouped by status with counts.
2. A "Pending connection" ribbon beside any metric that real data would feed.
3. The Data Room, as a filter.

## Dialog layout
1. Header: connector name and status chip.
2. "What this unlocks": `provides` and `feeds_dashboard`.
3. "What you see meanwhile": `fallback_when_not_connected` with the matching tag badge.
4. Access: auth method, cost, terms link.
5. Primary action from `modal.primary_action`. Secondary action: "Keep using sample data".
6. Footer: "This dashboard never sees your password. Keys stay on the server."

## Allowed actions
| Action | How |
|---|---|
| Open provider page | New tab to the provider's own sign-in or key page |
| Server-side key | Shows the variable name to put in `.env`, never an input box |
| OAuth | Redirect handled by `harness/server.py` on 127.0.0.1 |
| Employer SSO | Text only for proprietary connectors, with the day-one path |

## Forbidden
Any input field that accepts a password, token or key. Any storage of credentials in the DOM, local storage or cookies. Any call that sends a secret from the browser.

## Demo mode
`config/app.config.json` has `demo_mode` true by default. The primary action then shows "Not connected in demo mode" and the fallback data stays on screen.

## Status endpoint
`GET /api/connectors` returns `{id, status, connected, last_checked}` per connector. When the harness is not running the app reads `data/connectors.json` and treats everything as not connected.

## Tests
1. Every non-live connector opens a dialog.
2. No `input[type=password]` or key field exists in the DOM.
3. Every dialog shows a fallback and a badge.
4. Highlight class matches status for all connectors.
