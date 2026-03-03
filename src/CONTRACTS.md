# Data contracts

## Runtime state

```javascript
// window.appState = {
//   stage: "setup" | "replication" | "repair" | "summary",
//   replication: {
//     stepIndex: number,
//     expectedActionId: string,
//     leading: { template: string, newStrand: string, complete: boolean },
//     lagging: {
//       template: string,
//       okazakiFragments: [
//         { id: string, primed: boolean, extended: boolean, sequence: string }
//       ],
//       ligated: boolean
//     }
//   },
//   repair: {
//     mode: "mismatch" | "excision",
//     stepIndex: number,
//     expectedActionId: string,
//     lesionFixed: boolean
//   },
//   feedback: { level: "info" | "success" | "error", message: string, lastErrorCode: string },
//   score: { attempts: number, correct: number },
//   drag: { active: boolean, enzymeId: string, pointerX: number, pointerY: number }
// }
```

## Interaction contract

```javascript
// dnaDragStart(enzymeId: string, pointerMeta: {x: number, y: number}) -> void
// dnaDragMove(pointerMeta: {x: number, y: number}) -> void
// dnaDropAttempt(enzymeId: string, targetId: string) ->
//   { accepted: boolean, errorCode: string, nextExpectedActionId: string }
```

## Rules contract

```javascript
// evaluateReplicationAction(enzymeId: string, targetId: string, stateSnapshot: object) ->
//   { accepted: boolean, errorCode: string, explanationKey: string, statePatch: object }
//
// evaluateRepairAction(enzymeId: string, targetId: string, stateSnapshot: object) ->
//   { accepted: boolean, errorCode: string, explanationKey: string, statePatch: object }
```

## Rendering contract

```javascript
// renderDnaScene(state: object) -> void
// renderEnzymeTray(state: object) -> void
// renderFeedback(feedback: object) -> void
// renderDropHighlights(validTargetIds: string[]) -> void
```

## Stable DOM IDs

- `dna-svg`: root SVG canvas.
- `dna-group`: DNA rendering group.
- `drop-zone-layer`: invisible drop zone rectangles.
- `enzyme-overlay`: transient placement and animation markers.
- `enzyme-palette`: draggable enzyme palette.
- `feedback-area`: status and error guidance.
- `progress-fill`: progress bar fill.
- `keyboard-assist`: keyboard fallback control region.

## Drop zone IDs

### Replication
- `fork_origin`
- `leading_primer_site`
- `leading_extension_zone`
- `lagging_primer_site_1`
- `lagging_extension_zone_1`
- `lagging_primer_site_2`
- `lagging_extension_zone_2`
- `lagging_ligation_zone`

### Repair
- `repair_lesion_site`
- `repair_cut_site`
- `repair_fill_site`
- `repair_seal_site`
