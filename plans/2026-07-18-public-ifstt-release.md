# Public IFSTT Release Implementation Plan

> **For Hermes:** Execute this plan task-by-task with test-first development and fresh verification before release.

**Goal:** Turn IFSTT into an attractive public, tool-first coin-split calculator with a clear landing introduction, live presentation metrics, local drafts, and downloadable SplitXCH blueprints at `https://ifstt.koba42.com/`.

**Architecture:** Retain the existing Angular 20/Ionic/GoJS application and split-tree domain service. Add a pure presentation utility for testable totals and recipient summaries, then reorganize the builder page into a compact public product shell with progressive disclosure. Persist drafts only in browser local storage; keep network-backed SplitXCH finalization visibly separate as an advanced action.

**Tech Stack:** Angular 20, Ionic 8, TypeScript 5.9, RxJS, GoJS, SCSS, Jasmine/Karma.

---

### Task 1: Establish release baseline

**Files:**
- Inspect: `client/package.json`
- Inspect: `client/angular.json`
- Inspect: `client/src/index.html`

**Steps:**
1. Run the existing tests, lint, and production build.
2. Record any pre-existing failures separately.
3. Confirm the live blank-page failure is caused by stale `/splitxch-builder/` publish artifacts.

### Task 2: Add presentation calculations using TDD

**Files:**
- Create: `client/src/app/services/split-presentation.service.spec.ts`
- Create: `client/src/app/services/split-presentation.service.ts`

**Behaviors:**
1. Count direct and nested recipients.
2. Count split nodes and maximum depth.
3. Calculate allocated and remaining basis points for the selected node.
4. Convert an example XCH amount into effective recipient amounts after protocol fees.
5. Produce stable display labels for missing wallet addresses.

**Verification:**
- Run the focused Jasmine suite and observe RED before implementation.
- Implement the minimum service and observe GREEN.

### Task 3: Add browser-local draft persistence using TDD

**Files:**
- Create: `client/src/app/services/split-draft.service.spec.ts`
- Create: `client/src/app/services/split-draft.service.ts`

**Behaviors:**
1. Save the current tree and example amount to local storage.
2. Restore a valid draft.
3. Ignore malformed drafts safely.
4. Clear a draft when starting over.

### Task 4: Build the public tool-first experience

**Files:**
- Modify: `client/src/app/split-builder/split-builder.page.ts`
- Modify: `client/src/app/split-builder/split-builder.page.html`
- Modify: `client/src/app/split-builder/split-builder.page.scss`
- Modify: `client/src/app/split-builder/components/split-diagram/split-diagram.component.html`
- Modify: `client/src/app/split-builder/components/split-diagram/split-diagram.component.scss`
- Modify: `client/src/global.scss`

**Experience:**
1. Introduce IFSTT with a compact value proposition and trust notes.
2. Keep the working split canvas immediately visible.
3. Add example XCH amount, percentage/basis-point display controls, summary metrics, allocation progress, and effective recipient distribution cards.
4. Present blueprint download as the primary export.
5. Place address creation in a clearly labelled advanced action.
6. Improve accessible labels, mobile behavior, focus states, empty states, and plain-language validation.
7. Save edits automatically to local browser storage.

### Task 5: Correct root-domain production publishing

**Files:**
- Modify: `client/src/index.html`
- Modify: `client/angular.json` if required
- Regenerate: `client/docs/**`

**Steps:**
1. Build with `<base href="/">`.
2. Confirm generated `docs/index.html` references root-relative/relative assets that resolve at `ifstt.koba42.com`.
3. Ensure the publish artifact contains the redesigned application.

### Task 6: Verify and release

**Checks:**
1. Focused unit tests.
2. Full unit test suite.
3. Lint.
4. Production build.
5. `git diff --check` and publish-artifact inspection.
6. Run the production artifact locally and exercise desktop/mobile browser flows.
7. Inspect browser console and DOM.
8. Commit only intended files, push to the primary GitHub remote, and verify the resulting deployment if an automated deployment is triggered.

**Acceptance criteria:**
- The domain no longer renders a blank page after deployment.
- A first-time visitor understands the product without documentation.
- Users can model direct and nested splits, see allocation/fees/effective amounts, and download a blueprint without an account.
- Drafts remain local to the browser.
- Public copy does not imply that calculation itself moves funds or creates an on-chain split.
- Address creation remains an explicit advanced action.
