# DNA replication and repair interactive model implementation plan

## Title and objective
- Title: DNA replication and DNA repair enzyme interactive model (single-file web app)
- Objective: Deliver a browser-based, single-file interactive model that visualizes a left-to-right DNA double helix and enables users to trigger and observe replication and repair enzymes through SVG-based interactions, with clear biological feedback and stable offline execution.

## Design philosophy
- Teach by direct manipulation: every core concept is represented as a visible action on DNA, not hidden text.
- Contracts before code: define strict data and DOM interfaces before parallel implementation.
- Minimum viable biology first: replication loop + two repair pathways before feature expansion.
- Batch integration discipline: build in checkpoints, test after each batch, and fix immediately.
- Single-file runtime target: modular authoring under `parts/`, concatenated to one distributable HTML output.

## Scope and non-goals
- In scope:
  - DNA helix rendered horizontally (left to right) with replication fork region.
  - SVG enzyme actors for helicase, primase, DNA polymerase III, ligase, nuclease, and repair polymerase.
  - Core interactions for replication stages and repair stages with immediate visual updates.
  - Educational overlays explaining each enzyme action and state changes.
  - Keyboard/mouse accessibility baseline and responsive layout.
- Non-goals (initial release):
  - Full molecular fidelity for all known replication/repair proteins.
  - 3D rendering or WebGL.
  - LMS integration, user accounts, cloud saves, analytics backend.
  - Multiplayer or collaborative mode.

## Current state summary
- Repository currently contains no active implementation plan artifacts for this feature.
- Required planning references from skill profile are missing in this repo: `refactor_progress.md`, `docs/active_plans/`, `docs/archive/`, and `references/*` planning docs.
- Assumption for this plan: use manager-grade structure and explicit measurable gates despite missing reference templates.

## Architecture boundaries and ownership
- Component: `contracts_and_build`
  - Boundary: interface contracts, module coupling rules, build assembly order.
  - Owner: integration lead.
- Component: `dna_scene_and_state`
  - Boundary: DNA model state, replication/repair state transitions, event bus.
  - Owner: core logic engineer.
- Component: `enzyme_interaction_ui`
  - Boundary: SVG enzyme rendering, drag/click controls, animation states.
  - Owner: frontend interaction engineer.
- Component: `biology_rules_and_feedback`
  - Boundary: rule validation, repair outcomes, educational text mapping.
  - Owner: domain logic engineer.
- Component: `verification_and_release`
  - Boundary: smoke tests, scripted checks, packaging, final output verification.
  - Owner: QA/release engineer.

## Mapping: milestones and workstreams to components and patches
- Milestone M1:
  - Workstream A -> `contracts_and_build`
  - Workstream B -> `dna_scene_and_state`
  - Patch groups: Patch 1-3
- Milestone M2:
  - Workstream C -> `enzyme_interaction_ui`
  - Workstream D -> `biology_rules_and_feedback`
  - Patch groups: Patch 4-7
- Milestone M3:
  - Workstream E -> `verification_and_release`
  - Cross-workstream stabilization -> all components
  - Patch groups: Patch 8-10

## Milestone plan (ordered, dependency-aware)

### Milestone M1 - Contracts and minimum viable backbone
- Depends on: none
- Entry criteria:
  - User objective confirmed: interactive DNA replication and repair model.
  - File layout decision confirmed: modular `parts/` with single HTML build.
- Exit criteria:
  - Contract document complete for function signatures, state shape, and DOM IDs.
  - Build script assembles valid HTML from parts in deterministic order.
  - DNA scaffold and global state transitions run without JS console errors.

### Milestone M2 - Core interaction loop (replication + repair)
- Depends on:
  - DEP-M1-CONTRACTS: M1 contracts published so modules share exact interfaces.
  - DEP-M1-STATE: M1 state machine available for stage transitions.
- Entry criteria:
  - M1 exit criteria met.
  - SVG interaction approach selected (click-first baseline, drag optional).
- Exit criteria:
  - Replication sequence playable end-to-end.
  - At least two repair paths playable end-to-end.
  - Each enzyme interaction updates DNA visualization and explanatory feedback.

### Milestone M3 - Quality gates, accessibility, release packaging
- Depends on:
  - DEP-M2-COREFLOW: core replication and repair flows complete and stable.
- Entry criteria:
  - M2 exit criteria met.
  - No blocking integration bugs from prior smoke tests.
- Exit criteria:
  - Full scripted smoke run passes.
  - Accessibility and responsive checks pass defined thresholds.
  - Final single-file HTML produced with release checklist complete.

## Workstream breakdown

### Workstream A - Contracts and build foundation
- Goal: Eliminate interface ambiguity before parallel coding.
- Owner: integration lead.
- Work packages: 2-3
- Interfaces:
  - Needs: MVP feature list and chosen interaction model.
  - Provides: `parts/CONTRACTS.md`, build script, module order manifest.
- Expected patches: 2
  - Patch 1: contracts document and module ownership map.
  - Patch 2: build script and basic assembly verification notes.

### Workstream B - DNA scene and state backbone
- Goal: Stable scene graph and stage transitions for replication/repair.
- Owner: core logic engineer.
- Work packages: 2-4
- Interfaces:
  - Needs: contracts for state object and stage events.
  - Provides: constants, state machine, DNA scaffold renderer hooks.
- Expected patches: 2
  - Patch 3: constants + state + baseline DNA rendering.
  - Patch 4: event and transition handling for stage progression.

### Workstream C - Enzyme SVG interaction layer
- Goal: Interactive enzyme controls and movement/attachment visuals.
- Owner: frontend interaction engineer.
- Work packages: 3-5
- Interfaces:
  - Needs: scene/state hooks and required DOM IDs.
  - Provides: SVG enzyme shapes, click targets, animation states, handlers.
- Expected patches: 2
  - Patch 5: replication enzyme interactions.
  - Patch 6: repair enzyme interactions.

### Workstream D - Biology rules and educational feedback
- Goal: Correct stage gating and explanatory content mapping.
- Owner: domain logic engineer.
- Work packages: 2-4
- Interfaces:
  - Needs: interaction events and stage state updates.
  - Provides: rule evaluation, outcome computation, explanations by action.
- Expected patches: 2
  - Patch 7: replication and repair rule engine.
  - Patch 8: educational copy, hints, and error feedback mapping.

### Workstream E - Verification and release hardening
- Goal: Validate app behavior and ship one stable output HTML file.
- Owner: QA/release engineer.
- Work packages: 2-3
- Interfaces:
  - Needs: integrated app artifact and smoke scripts.
  - Provides: test evidence, final build artifact, release notes/checklist.
- Expected patches: 2
  - Patch 9: smoke/accessibility/responsive checks.
  - Patch 10: release assembly and docs close-out.

## Per-milestone deliverables and done checks
- M1 deliverables:
  - `parts/CONTRACTS.md`
  - `build_game.sh`
  - foundation modules (`constants.js`, `game_state.js`, baseline DNA render hook)
- M1 done checks:
  - `build_game.sh` runs with exit code 0.
  - Produced HTML opens with 0 blocking JS errors in console.
  - Contract references every cross-module function and DOM dependency.

- M2 deliverables:
  - Enzyme interaction modules for replication and repair.
  - Rule engine and educational feedback module.
  - Integrated flow from start -> replication -> repair -> summary.
- M2 done checks:
  - Three complete user flows pass: normal replication, mismatch repair, nucleotide excision repair.
  - Each critical action visibly changes DNA strand state.
  - Incorrect actions produce corrective feedback without app crash.

- M3 deliverables:
  - Automated smoke test script and checklist report.
  - Accessibility and responsive validation summary.
  - Final single-file deliverable and release notes.
- M3 done checks:
  - Smoke test pass rate 100% for defined critical paths.
  - Keyboard navigation works for all primary interaction controls.
  - Mobile viewport at 360px width remains usable without overlap blocking actions.

## Work package template (assignment-ready)
- Work package title: [verb + object]
- Owner: [coder name]
- Touch points: [files/components]
- Acceptance criteria:
  - [measurable condition 1]
  - [measurable condition 2]
- Verification commands:
  - [exact command 1]
  - [exact command 2]
- Dependencies:
  - [work package IDs and reason] or `none`

## Acceptance criteria and gates
- Gate G1 (contract integrity):
  - All shared interfaces defined and reviewed.
  - No unresolved schema ambiguities.
- Gate G2 (core biological loop):
  - Replication and two repair flows complete with deterministic stage transitions.
- Gate G3 (interaction quality):
  - SVG enzymes are selectable and produce expected state transitions.
- Gate G4 (user comprehension):
  - Every stage has concise explanation text for what happened and why.
- Gate G5 (release readiness):
  - Smoke checks, accessibility baseline, and final packaging all pass.

## Test and verification strategy
- Integration checkpoint cadence:
  - Checkpoint 1 after M1 foundation.
  - Checkpoint 2 after replication interactions.
  - Checkpoint 3 after repair interactions.
  - Final full playthrough in M3.
- Verification commands (expected):
  - `bash build_game.sh`
  - `source source_me.sh && python3 -m http.server 8000`
  - Browser smoke script for core flows (automation tool selection by implementers).
- Required evidence:
  - Console error summary per checkpoint.
  - Screenshot evidence for replication and each repair path.
  - Final pass/fail matrix for critical interactions.

## Migration and compatibility policy
- Additive rollout only until M3 closure; no destructive removal of earlier interfaces mid-stream.
- Contract changes require versioned note in `parts/CONTRACTS.md` and explicit downstream update checklist.
- Legacy deletion criteria:
  - Remove temporary compatibility shims only after two consecutive clean checkpoint runs.
  - Remove deprecated state fields only after all consumers are updated and verified.

## Risk register and mitigations
- Risk R1: Cross-module data mismatch.
  - Impact: high
  - Trigger: undefined properties at runtime.
  - Owner: integration lead
  - Mitigation: mandatory contracts + checkpoint smoke tests.
- Risk R2: SVG interaction complexity causes unstable UX.
  - Impact: medium-high
  - Trigger: missed click targets/animation desync.
  - Owner: frontend interaction engineer
  - Mitigation: click-first controls, optional drag deferred.
- Risk R3: Scope expansion before core loop completion.
  - Impact: high
  - Trigger: adding extra repair pathways before MVP gates pass.
  - Owner: project manager
  - Mitigation: gate-protected backlog and explicit non-goals.
- Risk R4: Biological explanation drift from behavior.
  - Impact: medium
  - Trigger: text says one outcome, state logic shows another.
  - Owner: domain logic engineer
  - Mitigation: explanation text references the same rule outputs used for visuals.
- Risk R5: Mobile layout failures.
  - Impact: medium
  - Trigger: control overlap or hidden panels at small widths.
  - Owner: QA/release engineer
  - Mitigation: responsive breakpoint checks in M3 gate.

## Rollout and release checklist
- Confirm all milestone exit criteria are met.
- Confirm gates G1-G5 pass with recorded evidence.
- Produce final single-file HTML from approved parts.
- Run final end-to-end manual playthrough and scripted smoke check.
- Update `docs/CHANGELOG.md` with delivered patches and test notes.
- Mark plan status as complete and move to archive location after closure.

## Documentation close-out requirements
- Active plan status updates after each integration checkpoint.
- Changelog entries grouped by patch labels (`Patch 1`, `Patch 2`, ...).
- Final closure note containing:
  - Delivered scope.
  - Deferred backlog.
  - Known limitations.
  - Validation evidence summary.
- Archive this plan under docs archive location when complete (path to be created by implementers if still absent).

## Patch plan and reporting format
- Patch 1: contracts_and_build define interface contracts and module ownership.
- Patch 2: contracts_and_build add deterministic single-file build assembly.
- Patch 3: dna_scene_and_state establish DNA scaffold and stage state model.
- Patch 4: dna_scene_and_state implement transition/event backbone.
- Patch 5: enzyme_interaction_ui add replication enzyme SVG interactions.
- Patch 6: enzyme_interaction_ui add repair enzyme SVG interactions.
- Patch 7: biology_rules_and_feedback implement replication/repair rule logic.
- Patch 8: biology_rules_and_feedback attach educational explanations and hints.
- Patch 9: verification_and_release add smoke/accessibility/responsive verification.
- Patch 10: tests, migration, docs finalize release artifact and close-out docs.

## Open questions and decisions needed
- Interaction style decision: click-only vs click+drag for enzyme placement.
- Visual theme decision: light, dark, or classroom projector optimized.
- Mobile support target: full interaction parity or guided reduced mode.
- Biological depth for v1: prokaryotic-focused replication only or include eukaryotic distinctions.
- Repair pathway priority after MVP: base excision repair vs double-strand break repair.

## Assumptions due to missing planning references
- Dependency IDs and work package sizing are defined here explicitly because repository capacity/reference docs were not present.
- Milestone ordering is dependency-driven (not numeric), with explicit entry and exit criteria.
- Patch-oriented reporting is enforced in this plan to maintain manager-level execution traceability.
