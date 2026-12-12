# Release and publication status

Last checked: **29 November 2026**.

| Item | Evidence / state |
|---|---|
| Public agent | `0.2.1-preview.0`: moves the relay address to `https://bridge.ganado.cz` and carries the MCP SDK 1.32.2 and zod 4.6.7 updates. `0.2.0-preview.0` was released 21 September 2026 |
| Licence | MIT, personal and commercial use; third-party dependencies retain their own notices |
| Local client route | `.mcpb` or manual stdio; existing OS/client permissions apply |
| Managed route | Outbound HTTPS technical preview through `https://bridge.ganado.cz`; in ChatGPT through the Ganado Bridge plugin |
| OpenAI directory | Version `0.2.0` submitted 22 September 2026; **published** in the ChatGPT plugin directory (observed 29 November 2026) |
| Approval / public listing | Approved and listed as **Ganado Bridge** by Ganado |
| Former relay host | The original Vercel host is retired. Agent 0.2.1 sends a Mac paired there to `bridge.ganado.cz` with the same identity; 0.2.0 needs that update |
| Purchase requirement | None for the current preview; no managed subscription on sale |

The exact released bundle hash is recorded in [SHA256SUMS](SHA256SUMS). The [0.2.0 archive acceptance](https://github.com/cynarax/bridge-by-ganado/actions/runs/35576354917) passed on macOS and Ubuntu; 0.2.1's archive passes the same check (`scripts/verify-preview.mjs`). [MCP Registry publication](https://github.com/cynarax/bridge-by-ganado/actions/runs/35576410071) is a different distribution event from an OpenAI directory listing.

Public source/docs can advance without silently replacing a versioned archive. Each release keeps its own immutable archive and checksum. The current MIT notice supersedes earlier evaluation restrictions; `LICENSE` is included inside the bundle.

The website [status page](https://bridge.ganado.cz/status) distinguishes dated observations from availability promises. Automated tests, stars, clones and downloads are not independent users, paid customers or an uptime SLA.
