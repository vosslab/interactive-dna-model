"use strict";

function defaultState() {
  return {
    stage: "repair",
    damageSource: "",
    replication: {
      stepIndex: 0,
      expectedActionId: window.REPLICATION_ACTIONS[0].actionId
    },
    repair: {
      mode: "ner",
      stepIndex: 0,
      expectedActionId: window.activeRepairSteps({ repair: { mode: "ner", stepIndex: 0 } })[0].actionId,
      lesionFixed: false
    },
    feedback: {
      level: "info",
      message: "Select a damage source to start.",
      lastErrorCode: ""
    },
    score: { attempts: 0, correct: 0 },
    drag: { active: false, enzymeId: "", pointerX: 0, pointerY: 0 }
  };
}

function currentExpectedAction() {
  if (!window.appState.damageSource) {
    return null;
  }
  if (window.appState.stage === "repair") {
    return window.repairExpectedAction(window.appState);
  }
  if (window.appState.stage === "replication") {
    return window.replicationExpectedAction(window.appState);
  }
  return null;
}

function currentExpectedActionId() {
  var action = currentExpectedAction();
  return action ? action.actionId : "";
}

function currentEnzymeSet() {
  if (window.appState.stage === "repair") {
    var steps = window.activeRepairSteps(window.appState);
    var unique = [];
    steps.forEach(function(step) {
      if (unique.indexOf(step.enzymeId) < 0) {
        unique.push(step.enzymeId);
      }
    });
    return unique;
  }
  return ["helicase", "primase", "poliii", "ligase"];
}

function renderDamageControls() {
  var list = document.getElementById("damage-source-list");
  var switches = document.getElementById("pathway-switch");
  var pathwayName = document.getElementById("pathway-name");

  list.innerHTML = "";
  window.DAMAGE_SOURCES.forEach(function(src) {
    var b = document.createElement("button");
    b.className = "damage-btn" + (src.id === window.appState.damageSource ? " active" : "");
    b.type = "button";
    b.textContent = src.label;
    b.addEventListener("click", function() {
      window.appState.damageSource = src.id;
      window.appState.repair.mode = "ner";
      window.appState.repair.stepIndex = 0;
      window.appState.repair.expectedActionId = window.REPAIR_PATHWAYS.ner.steps[0].actionId;
      window.showFeedback("Damage context set: " + src.label + ". NER started.", "info", "");
      renderAll();
    });
    list.appendChild(b);
  });

  switches.innerHTML = "";
  switches.style.display = "none";
  pathwayName.textContent = window.REPAIR_PATHWAYS.ner.label;
}

function renderNerSteps() {
  var holder = document.getElementById("ner-steps");
  if (!holder) {
    return;
  }
  var labels = [
    "1. DNA with dimer lesion",
    "2. Damage recognized + dual cut",
    "3. Damaged oligonucleotide excised",
    "4. Gap filled by DNA polymerase",
    "5. Nick sealed by DNA ligase"
  ];
  var activeIndex = 0;
  if (window.appState.damageSource) {
    activeIndex = Math.min(window.appState.repair.stepIndex + 1, 4);
    if (window.appState.stage === "summary") {
      activeIndex = 4;
    }
  } else {
    activeIndex = -1;
  }

  holder.innerHTML = "";
  labels.forEach(function(label, idx) {
    var box = document.createElement("div");
    box.className = "ner-step" + ((idx <= activeIndex) ? " active" : "");
    box.textContent = label;
    holder.appendChild(box);
    if (idx < labels.length - 1) {
      var arrow = document.createElement("div");
      arrow.className = "ner-arrow";
      arrow.textContent = "↓";
      holder.appendChild(arrow);
    }
  });
}

function renderEnzymeTray() {
  var tray = document.getElementById("enzyme-palette");
  tray.innerHTML = "";
  if (!window.appState.damageSource) {
    return;
  }
  var expected = currentExpectedAction();

  currentEnzymeSet().forEach(function(id) {
    var e = window.ENZYME_DATA[id];
    var card = document.createElement("div");
    card.className = "palette-enzyme";
    card.setAttribute("data-enzyme-id", id);
    card.setAttribute("title", e.tip);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    if (expected && expected.enzymeId === id) {
      card.classList.add("palette-enzyme-expected");
    }
    card.innerHTML = window.enzymeSvgMarkup(id) + "<div class='enzyme-label'>" + e.label + "</div>";
    tray.appendChild(card);
  });
}

function renderFeedback(feedback) {
  var el = document.getElementById("feedback-area");
  el.className = "";
  if (feedback.level === "success") {
    el.classList.add("feedback-success");
  } else if (feedback.level === "error") {
    el.classList.add("feedback-error");
  } else {
    el.classList.add("feedback-info");
  }
  el.textContent = feedback.message;
}

function feedbackMessageForError(code) {
  if (code === "wrong_enzyme") {
    return "Incorrect enzyme for this pathway step. Use the highlighted enzyme.";
  }
  if (code === "wrong_target") {
    return "Correct enzyme, wrong DNA target. Drop on the glowing zone.";
  }
  if (code === "drop_outside") {
    return "Drop onto a highlighted DNA repair zone.";
  }
  return "Invalid action for current stage.";
}

function feedbackMessageForSuccess() {
  if (window.appState.stage === "summary") {
    return "Repair cascade complete for " + window.REPAIR_PATHWAYS[window.appState.repair.mode].label + ".";
  }
  return "Correct step. Continue through the repair cascade.";
}

function showFeedback(message, level, errorCode) {
  window.appState.feedback = {
    level: level,
    message: message,
    lastErrorCode: errorCode || ""
  };
  renderFeedback(window.appState.feedback);
}

function updateHeaderAndScore() {
  var modeName = document.getElementById("mode-name");
  var score = document.getElementById("score-display");
  modeName.textContent = (window.appState.stage === "repair") ? "Repair" : (window.appState.stage === "replication" ? "Replication" : "Summary");
  score.textContent = "Attempts: " + window.appState.score.attempts + " | Correct: " + window.appState.score.correct;
}

function renderKeyboardAssist() {
  var wrap = document.getElementById("keyboard-assist");
  if (!window.appState.damageSource) {
    wrap.innerHTML = "";
    return;
  }
  var action = currentExpectedAction();
  if (!action) {
    wrap.innerHTML = "<p><strong>Repair complete.</strong> Pick another pathway or reset.</p>";
    return;
  }

  var options = currentEnzymeSet().map(function(id) {
    var selected = (id === action.enzymeId) ? " selected" : "";
    return "<option value='" + id + "'" + selected + ">" + window.ENZYME_DATA[id].label + "</option>";
  }).join("");

  wrap.innerHTML = "<label for='kb-enzyme'>Keyboard assist:</label>"
    + " <select id='kb-enzyme'>" + options + "</select>"
    + " <button id='kb-drop-btn' type='button'>Place on required target</button>";

  document.getElementById("kb-drop-btn").addEventListener("click", async function() {
    var enzymeId = document.getElementById("kb-enzyme").value;
    var result = window.dnaDropAttempt(enzymeId, action.targetId);
    if (!result.accepted) {
      showFeedback(feedbackMessageForError(result.errorCode), "error", result.errorCode);
      renderAll();
      return;
    }
    await window.playAnimation(enzymeId, action.targetId);
    showFeedback(feedbackMessageForSuccess(), "success", "");
    renderAll();
  });
}

function renderAll() {
  var simShell = document.getElementById("sim-shell");
  var startGate = document.getElementById("start-gate");
  if (!window.appState.damageSource) {
    simShell.classList.add("hidden");
    startGate.style.display = "block";
  } else {
    simShell.classList.remove("hidden");
    startGate.style.display = "none";
    renderDnaScene(window.appState);
  }
  renderDamageControls();
  renderNerSteps();
  renderEnzymeTray();
  updateHeaderAndScore();
  renderFeedback(window.appState.feedback);

  var action = currentExpectedAction();
  var stepEl = document.getElementById("current-step");
  if (stepEl) {
    if (!window.appState.damageSource) {
      stepEl.innerHTML = "<strong>Current step:</strong> Pick a damage source to reveal the simulation.";
    } else if (action) {
      stepEl.innerHTML = "<strong>Current step:</strong> Drag <em>"
        + window.ENZYME_DATA[action.enzymeId].label
        + "</em> to the glowing NER target.";
    } else {
      stepEl.innerHTML = "<strong>Current step:</strong> Pathway complete. Choose another damage source or press Reset.";
    }
  }
  if (window.appState.damageSource) {
    window.renderDropHighlights(action ? [action.targetId] : []);
  }
  renderKeyboardAssist();
  window.refreshDragBindings();
}

function resetGame() {
  window.appState = defaultState();
  renderAll();
}

function toggleMode() {
  if (window.appState.stage === "summary") {
    window.appState.stage = "repair";
    window.appState.repair.stepIndex = 0;
    window.appState.repair.expectedActionId = window.activeRepairSteps(window.appState)[0].actionId;
  } else {
    window.appState.stage = (window.appState.stage === "repair") ? "replication" : "repair";
  }
  window.showFeedback("Mode switched to " + window.appState.stage + ".", "info", "");
  renderAll();
}

function initUI() {
  window.appState = defaultState();
  document.getElementById("reset-btn").addEventListener("click", resetGame);
  document.getElementById("mode-toggle").addEventListener("click", toggleMode);
  renderAll();
  window.initDragDrop();
}

window.currentExpectedAction = currentExpectedAction;
window.currentExpectedActionId = currentExpectedActionId;
window.renderEnzymeTray = renderEnzymeTray;
window.renderFeedback = renderFeedback;
window.feedbackMessageForError = feedbackMessageForError;
window.feedbackMessageForSuccess = feedbackMessageForSuccess;
window.showFeedback = showFeedback;
window.renderAll = renderAll;
window.resetGame = resetGame;
window.toggleMode = toggleMode;
window.initUI = initUI;

document.addEventListener("DOMContentLoaded", initUI);
