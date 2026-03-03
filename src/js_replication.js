"use strict";

// Replication step sequence: enzyme to use and where to drop it.
window.REPLICATION_ACTIONS = [
	{ actionId: "repl_topo_ahead", enzymeId: "topoisomerase", targetId: "ahead_of_fork", explanationKey: "topo_ok" },
	{ actionId: "repl_helicase_fork", enzymeId: "helicase", targetId: "fork_origin", explanationKey: "helicase_ok" },
	{ actionId: "repl_primase_leading", enzymeId: "primase", targetId: "leading_primer_site", explanationKey: "primase_leading_ok" },
	{ actionId: "repl_poliii_leading", enzymeId: "poliii", targetId: "leading_extension_zone", explanationKey: "poliii_leading_ok" },
	{ actionId: "repl_primase_lag1", enzymeId: "primase", targetId: "lagging_primer_site_1", explanationKey: "primase_lag1_ok" },
	{ actionId: "repl_poliii_lag1", enzymeId: "poliii", targetId: "lagging_extension_zone_1", explanationKey: "poliii_lag1_ok" },
	{ actionId: "repl_primase_lag2", enzymeId: "primase", targetId: "lagging_primer_site_2", explanationKey: "primase_lag2_ok" },
	{ actionId: "repl_poliii_lag2", enzymeId: "poliii", targetId: "lagging_extension_zone_2", explanationKey: "poliii_lag2_ok" },
	{ actionId: "repl_poli_leading", enzymeId: "poli", targetId: "leading_primer_removal", explanationKey: "poli_lead_ok" },
	{ actionId: "repl_poli_lagging", enzymeId: "poli", targetId: "lagging_primer_removal", explanationKey: "poli_lag_ok" },
	{ actionId: "repl_ligase_finish", enzymeId: "ligase", targetId: "lagging_ligation_zone", explanationKey: "ligase_ok" }
];

//============================================

// Returns the expected action for the current replication step.
function replicationExpectedAction(stateSnapshot) {
	return window.REPLICATION_ACTIONS[stateSnapshot.replication.stepIndex] || null;
}

//============================================

// Validates an enzyme drop against the expected replication step.
// Returns { accepted, errorCode, explanationKey, statePatch }.
function evaluateReplicationAction(enzymeId, targetId, stateSnapshot) {
	var expected = replicationExpectedAction(stateSnapshot);
	if (!expected) {
		return {
			accepted: false,
			errorCode: "replication_done",
			explanationKey: "replication_done",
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
	var nextIndex = stateSnapshot.replication.stepIndex + 1;
	var nextAction = window.REPLICATION_ACTIONS[nextIndex] || {};
	return {
		accepted: true,
		errorCode: "",
		explanationKey: expected.explanationKey,
		statePatch: {
			replication: {
				stepIndex: nextIndex,
				expectedActionId: nextAction.actionId || ""
			}
		}
	};
}

window.evaluateReplicationAction = evaluateReplicationAction;
window.replicationExpectedAction = replicationExpectedAction;
