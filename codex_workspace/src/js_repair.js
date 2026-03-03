"use strict";

window.DAMAGE_SOURCES = [
  { id: "uv_light", label: "UV light", defaultPathway: "ner" },
  { id: "polyaromatic_hydrocarbons", label: "Polyaromatic hydrocarbons", defaultPathway: "ner" },
  { id: "chemotherapeutics", label: "Bulky chemotherapy adduct", defaultPathway: "ner" },
  { id: "ionizing_radiation", label: "Mixed lesion (NER-relevant)", defaultPathway: "ner" }
];

window.REPAIR_PATHWAYS = {
  mmr: {
    label: "Mismatch Repair (MMR)",
    steps: [
      { actionId: "mmr_detect", enzymeId: "msh2", targetId: "repair_detect_site" },
      { actionId: "mmr_excise", enzymeId: "exonuclease", targetId: "repair_cut_site" },
      { actionId: "mmr_fill", enzymeId: "pol_delta", targetId: "repair_fill_site" },
      { actionId: "mmr_seal", enzymeId: "ligase", targetId: "repair_seal_site" }
    ]
  },
  ber: {
    label: "Base Excision Repair (BER)",
    steps: [
      { actionId: "ber_detect", enzymeId: "glycosylase", targetId: "repair_detect_site" },
      { actionId: "ber_cut", enzymeId: "ape1", targetId: "repair_cut_site" },
      { actionId: "ber_fill", enzymeId: "pol_beta", targetId: "repair_fill_site" },
      { actionId: "ber_seal", enzymeId: "ligase", targetId: "repair_seal_site" }
    ]
  },
  ner: {
    label: "Nucleotide Excision Repair (NER)",
    steps: [
      { actionId: "ner_detect", enzymeId: "xpc", targetId: "repair_detect_site" },
      { actionId: "ner_unwind", enzymeId: "tfiih", targetId: "repair_cut_site" },
      { actionId: "ner_fill", enzymeId: "pol_delta", targetId: "repair_fill_site" },
      { actionId: "ner_seal", enzymeId: "ligase", targetId: "repair_seal_site" }
    ]
  },
  hr: {
    label: "Homologous Recombination (HR)",
    steps: [
      { actionId: "hr_detect", enzymeId: "mrn", targetId: "repair_detect_site" },
      { actionId: "hr_pair", enzymeId: "rad51", targetId: "repair_cut_site" },
      { actionId: "hr_fill", enzymeId: "pol_delta", targetId: "repair_fill_site" },
      { actionId: "hr_seal", enzymeId: "ligase", targetId: "repair_seal_site" }
    ]
  },
  nhej: {
    label: "Non-Homologous End Joining (NHEJ)",
    steps: [
      { actionId: "nhej_capture", enzymeId: "ku70", targetId: "repair_detect_site" },
      { actionId: "nhej_process", enzymeId: "dnapk", targetId: "repair_cut_site" },
      { actionId: "nhej_fill", enzymeId: "pol_mu", targetId: "repair_fill_site" },
      { actionId: "nhej_ligate", enzymeId: "ligase", targetId: "repair_seal_site" }
    ]
  }
};

window.REPLICATION_ACTIONS = [
  { actionId: "repl_helicase_fork", enzymeId: "helicase", targetId: "fork_origin" },
  { actionId: "repl_primase_lead", enzymeId: "primase", targetId: "leading_primer_site" },
  { actionId: "repl_poliii_lead", enzymeId: "poliii", targetId: "leading_extension_zone" },
  { actionId: "repl_ligase", enzymeId: "ligase", targetId: "lagging_ligation_zone" }
];

function activeRepairSteps(stateSnapshot) {
  var pathway = stateSnapshot.repair.mode;
  if (!window.REPAIR_PATHWAYS[pathway]) {
    pathway = "ber";
  }
  return window.REPAIR_PATHWAYS[pathway].steps;
}

function repairExpectedAction(stateSnapshot) {
  var steps = activeRepairSteps(stateSnapshot);
  return steps[stateSnapshot.repair.stepIndex] || null;
}

function replicationExpectedAction(stateSnapshot) {
  return window.REPLICATION_ACTIONS[stateSnapshot.replication.stepIndex] || null;
}

function evaluateRepairAction(enzymeId, targetId, stateSnapshot) {
  var expected = repairExpectedAction(stateSnapshot);
  if (!expected) {
    return { accepted: false, errorCode: "repair_done", explanationKey: "repair_done", statePatch: {} };
  }
  if (enzymeId !== expected.enzymeId) {
    return { accepted: false, errorCode: "wrong_enzyme", explanationKey: "wrong_enzyme", statePatch: {} };
  }
  if (targetId !== expected.targetId) {
    return { accepted: false, errorCode: "wrong_target", explanationKey: "wrong_target", statePatch: {} };
  }
  var nextIndex = stateSnapshot.repair.stepIndex + 1;
  var nextAction = activeRepairSteps(stateSnapshot)[nextIndex] || {};
  return {
    accepted: true,
    errorCode: "",
    explanationKey: "repair_step_ok",
    statePatch: {
      repair: {
        stepIndex: nextIndex,
        expectedActionId: nextAction.actionId || ""
      }
    }
  };
}

function evaluateReplicationAction(enzymeId, targetId, stateSnapshot) {
  var expected = replicationExpectedAction(stateSnapshot);
  if (!expected) {
    return { accepted: false, errorCode: "replication_done", explanationKey: "replication_done", statePatch: {} };
  }
  if (enzymeId !== expected.enzymeId) {
    return { accepted: false, errorCode: "wrong_enzyme", explanationKey: "wrong_enzyme", statePatch: {} };
  }
  if (targetId !== expected.targetId) {
    return { accepted: false, errorCode: "wrong_target", explanationKey: "wrong_target", statePatch: {} };
  }
  var nextIndex = stateSnapshot.replication.stepIndex + 1;
  var nextAction = window.REPLICATION_ACTIONS[nextIndex] || {};
  return {
    accepted: true,
    errorCode: "",
    explanationKey: "replication_step_ok",
    statePatch: {
      replication: {
        stepIndex: nextIndex,
        expectedActionId: nextAction.actionId || ""
      }
    }
  };
}

window.activeRepairSteps = activeRepairSteps;
window.repairExpectedAction = repairExpectedAction;
window.replicationExpectedAction = replicationExpectedAction;
window.evaluateRepairAction = evaluateRepairAction;
window.evaluateReplicationAction = evaluateReplicationAction;
