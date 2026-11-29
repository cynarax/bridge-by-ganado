# Release and publication status

Last checked: **29 November 2026**.

| Item | Evidence / state |
|---|---|
| Public agent | `0.2.0-preview.0`, released 21 September 2026 |
| Licence | MIT, personal and commercial use; third-party dependencies retain their own notices |
| Local client route | `.mcpb` or manual stdio; existing OS/client permissions apply |
| Managed route | Outbound HTTPS technical preview; in ChatGPT through the Ganado Bridge plugin |
| OpenAI directory | Version `0.2.0` submitted 22 September; **published** in the ChatGPT plugin directory (observed 29 November 2026) |
| Approval / public listing | Approved and listed as **Ganado Bridge** by Ganado |
| Purchase requirement | None for the current preview; no managed subscription on sale |

The exact released bundle hash is recorded in [SHA256SUMS](SHA256SUMS). [Archive acceptance](https://github.com/cynarax/bridge-by-ganado/actions/runs/35576354917) passed on macOS and Ubuntu. [MCP Registry publication](https://github.com/cynarax/bridge-by-ganado/actions/runs/35576410071) is a different distribution event from an OpenAI directory listing.

Public source/docs can advance without silently replacing the versioned archive. The current MIT notice supersedes earlier evaluation restrictions. `LICENSE` is also supplied beside the release; future builds include it inside the bundle. No artifact bytes or checksum are replaced during review.

The website [status page](https://bridge.ganado.cz/status) distinguishes dated observations from availability promises. Automated tests, stars, clones and downloads are not independent users, paid customers or an uptime SLA.
