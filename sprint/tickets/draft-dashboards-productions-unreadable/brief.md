# Brief: dashboards keep working while productions can't be read

STATUS: READY FOR BUILD (Jeremy picked dashboards and approved the copy, 2026-12-30)

Build from ticket.md. Shared pieces go in AppRecovery.jsx (no new file, so no new script tags). Read readability with productionsService.isReadable() on each load; read productions only through productionsService.getAll(). Reuse the recovery message's download and Try Again behavior.
