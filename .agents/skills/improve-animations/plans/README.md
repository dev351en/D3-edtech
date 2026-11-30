# Animation Improvement Plans

| # | Title | Severity | Status | Depends On |
|---|-------|----------|--------|------------|
| 001 | Unify easing tokens across all motion | HIGH | DONE | — |
| 002 | Add press feedback scale transform to base Button component and all variants | HIGH | DONE | 001 |

## Recommended Execution Order

1. **001** — Foundation: tokens must exist before other plans can reference them
2. **002** — Highest leverage single fix: one change propagates to 77+ button instances