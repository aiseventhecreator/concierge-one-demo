# Concierge One — service operations demo

**EX1 Labs · Ryan Alexander Cole** | [Portfolio and case studies](https://aiseventhecreator.github.io/showcase.html)

A self-contained, public-safe implementation of one workflow from the broader Concierge One concept: transform a fictional service request into a transparent draft estimate, review it, and export the approved scope.

## Why build this?

Service teams often collect information in calls, spreadsheets and notes. Inconsistent estimates and missing assumptions make it hard to review a quote. This demo makes assumptions explicit and keeps a human review gate between calculation and export.

## Try it

**[Launch the live demo](https://aiseventhecreator.github.io/concierge-one-demo/)** or clone or download this repository and open `index.html` in a modern browser. No dependencies, API keys, account or server are required.

1. Pick one of three fictional jobs (studio, apartment, small office).
2. Change crew, hours, miles, boxes or stair flights and calculate a draft.
3. Review the line-item arithmetic and 10% contingency.
4. Confirm review and approve the draft, then export the labeled JSON scope.
5. Change any input: the approval is invalidated, and export is blocked until a new draft is reviewed.

## Architecture

```mermaid
flowchart LR
    A[Sample scope] --> B[Validate inputs]
    B --> C[Estimate in integer cents]
    C --> D[Explicit human review]
    D --> E[Export fictional JSON]
    D -->|Scope edited| A
```

| File | Responsibility |
| --- | --- |
| index.html | Accessible forms, output and approval UI |
| style.css | Responsive workspace design |
| engine.js | Bounded inputs, integer-cents calculation, immutable revision snapshot and review state |
| app.js | Browser interactions and session-only audit trail |
| tests/engine.test.cjs | Repeatable unit checks using the built-in Node test runner |

## Evidence

Run `node --test tests/engine.test.cjs` using a current Node.js version. The 14 tests passed in the development workspace, including a deterministic 256-case arithmetic check, boundary rejection, export gating, revision invalidation and snapshot isolation. A live Chrome session verified the default estimate ($613.80), explicit review, approval, edit invalidation, recalculation ($861.30 after increasing crew to three), switching to the office scenario and a successful JSON download event. The downloaded contents were not independently inspected. This is not full cross-browser or mobile certification.

## Safety, transparency, and status

- All prices are fictional demonstration assumptions, not actual customer rates. Tax, insurance, labor rules and pricing policies are not modeled.
- No client information, production logic, private repo code, model API or account credentials are used. The demo uses deterministic rules, not live AI inference.
- Scope exists only in the current browser session. JSON downloads are local; no data is submitted to a service.
- The human review gate demonstrates a workflow concept, not authentication or legal authorization. No bookings, messages, payments or binding quotes are created.
- AI-assisted development in collaboration with Ryan; public demonstration is not the complete private Concierge One application. No claims of commercial launch, client adoption or independent testing are made.

## Next steps

Test at additional viewport sizes and browsers; add a scope checklist and stronger accessibility review; test with volunteer users before discussing any operational use.

[Ryan's GitHub profile](https://github.com/aiseventhecreator) · [EX1 project portfolio](https://aiseventhecreator.github.io/)
