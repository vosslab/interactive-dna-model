# Repair-focused data contracts (codex workspace)

## Runtime state

```javascript
// window.appState = {
//   stage: "repair" | "replication" | "summary",
//   damageSource: string,
//   repair: {
//     mode: "mmr" | "ber" | "ner" | "hr" | "nhej",
//     stepIndex: number,
//     expectedActionId: string,
//     lesionFixed: boolean
//   },
//   replication: { stepIndex: number, expectedActionId: string },
//   score: { attempts: number, correct: number },
//   feedback: { level: "info" | "success" | "error", message: string, lastErrorCode: string },
//   drag: { active: boolean, enzymeId: string, pointerX: number, pointerY: number }
// }
```

## Repair contracts

```javascript
// DAMAGE_SOURCES: [{id, label, defaultPathway}]
// REPAIR_PATHWAYS[pathway].steps = [
//   { actionId, enzymeId, targetId },
//   ...
// ]
// activeRepairSteps(state) -> step[]
// repairExpectedAction(state) -> current step | null
// evaluateRepairAction(enzymeId, targetId, state) ->
//   { accepted, errorCode, explanationKey, statePatch }
```

## Drag/drop contracts

```javascript
// dnaDragStart(enzymeId, {x, y})
// dnaDragMove({x, y})
// dnaDropAttempt(enzymeId, targetId) ->
//   { accepted, errorCode, nextExpectedActionId }
```

## Stable DOM IDs

- `damage-source-list`, `pathway-switch`, `pathway-name`
- `dna-svg`, `dna-group`, `drop-zone-layer`, `damage-layer`, `enzyme-overlay`
- `enzyme-palette`, `keyboard-assist`, `feedback-area`, `progress-fill`

## Repair drop zone IDs

- `repair_detect_site`
- `repair_cut_site`
- `repair_fill_site`
- `repair_seal_site`
