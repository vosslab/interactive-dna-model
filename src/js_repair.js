"use strict";

// Repair step sequence: enzyme to use and where to drop it.
window.REPAIR_ACTIONS = [
	{ actionId: "repair_glycosylase", enzymeId: "glycosylase", targetId: "repair_lesion_site", explanationKey: "glycosylase_ok" },
	{ actionId: "repair_nuclease", enzymeId: "nuclease", targetId: "repair_cut_site", explanationKey: "nuclease_ok" },
	{ actionId: "repair_fill", enzymeId: "repair_poly", targetId: "repair_fill_site", explanationKey: "repair_poly_ok" },
	{ actionId: "repair_ligase", enzymeId: "ligase", targetId: "repair_seal_site", explanationKey: "repair_ligase_ok" }
];

//============================================

// Returns the expected action for the current repair step.
function repairExpectedAction(stateSnapshot) {
	return window.REPAIR_ACTIONS[stateSnapshot.repair.stepIndex] || null;
}

//============================================

// Validates an enzyme drop against the expected repair step.
// Returns { accepted, errorCode, explanationKey, statePatch }.
function evaluateRepairAction(enzymeId, targetId, stateSnapshot) {
	var expected = repairExpectedAction(stateSnapshot);
	if (!expected) {
		return {
			accepted: false,
			errorCode: "repair_done",
			explanationKey: "repair_done",
			statePatch: {}
		};
	}
	if (enzymeId !== expected.enzymeId) {
		return {
			accepted: false,
			errorCode: "wrong_enzyme",
			explanationKey: "wrong_enzyme",
			statePatch: {}
		};
	}
	if (targetId !== expected.targetId) {
		return {
			accepted: false,
			errorCode: "wrong_target",
			explanationKey: "wrong_target",
			statePatch: {}
		};
	}
	var nextIndex = stateSnapshot.repair.stepIndex + 1;
	var nextAction = window.REPAIR_ACTIONS[nextIndex] || {};
	return {
		accepted: true,
		errorCode: "",
		explanationKey: expected.explanationKey,
		statePatch: {
			repair: {
				stepIndex: nextIndex,
				expectedActionId: nextAction.actionId || ""
			}
		}
	};
}

window.evaluateRepairAction = evaluateRepairAction;
window.repairExpectedAction = repairExpectedAction;
