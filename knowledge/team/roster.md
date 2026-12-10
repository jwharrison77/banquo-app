# Team Roster and Decision Owners

Agents route decisions by role. Keep roles even if one person holds several.

| Role | Name | Decides | Typical questions routed here |
|---|---|---|---|
| Product Owner | Jeremy | Final confirmation on every ticket; business rules; lane (with Stakeholder) | Scope, business rules, acceptance criteria, copy approval |
| Stakeholder / Project Manager | Jeremy | Lane and size calls (with Product Owner); pausing in flight work; priority | "Is this small?", "Is this a committed initiative?", "Pause this?" |
| Tech Lead | Jeremy | Technical feasibility; final say on lane boundary cases | "Can the system do this?", data shape, integration limits |
| Developer(s) | Claude Code (builds from approved briefs) | Implementation | Nothing routed directly; work arrives via the brief |
| Escalation | Jeremy | Tie breaks the above cannot settle | Boundary cases after the Tech Lead |

## Routing defaults

- Business rule or acceptance criteria gap: Product Owner
- Lane, size, or priority: Product Owner and Stakeholder, then Tech Lead for boundary cases, then Escalation
- Technical feasibility: Tech Lead
- Design or flow question: ux-ui agent, then Product Owner if it implies a rule
- Final wording: copywriter agent, approved by Product Owner
