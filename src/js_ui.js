"use strict";

function defaultState() {
  return {
    stage: "replication",
    replication: {
      stepIndex: 0,
      expectedActionId: window.REPLICATION_ACTIONS[0].actionId,
      leading: { template: "", newStrand: "", complete: false },
      lagging: {
        template: "",
        okazakiFragments: [
          { id: "frag_1", primed: false, extended: false, sequence: "" },
          { id: "frag_2", primed: false, extended: false, sequence: "" }
        ],
        ligated: false
      }
    },
    repair: {
      mode: "excision",
      stepIndex: 0,
      expectedActionId: "",
      lesionFixed: false
    },
    feedback: {
      level: "info",
      message: "Drag the highlighted enzyme target in order.",
      lastErrorCode: ""
    },
    score: { attempts: 0, correct: 0 },
    drag: { active: false, enzymeId: "", pointerX: 0, pointerY: 0 }
  };
}

function currentExpectedAction() {
  if (window.appState.stage === "replication") {
    return window.replicationExpectedAction(window.appState);
  }
  return null;
}

function currentExpectedActionId() {
  const action = currentExpectedAction();
  return action ? action.actionId : "";
}

function currentEnzymeSet() {
  if (window.appState.stage === "replication") {
    return ["topoisomerase", "helicase", "primase", "poliii", "poli", "ligase"];
  }
  return [];
}

function renderEnzymeTray() {
  const tray = document.getElementById("enzyme-palette");
  tray.innerHTML = "";
  const expected = currentExpectedAction();
  currentEnzymeSet().forEach(function(id) {
    const e = window.ENZYME_DATA[id];
    const card = document.createElement("div");
    card.className = "palette-enzyme";
    card.setAttribute("data-enzyme-id", id);
    card.setAttribute("title", e.tip);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");

    if (expected && expected.enzymeId === id) {
      card.classList.add("palette-enzyme-expected");
    }

    card.innerHTML = window.enzymeSvgMarkup(id) + '<div class="enzyme-label">' + e.label + "</div>";
    tray.appendChild(card);
  });
}

function renderFeedback(feedback) {
  const el = document.getElementById("feedback-area");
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
    return "Wrong enzyme for this step. Use the highlighted enzyme next.";
  }
  if (code === "wrong_target") {
    return "Right enzyme, wrong DNA site. Drop only on the highlighted zone.";
  }
  if (code === "drop_outside") {
    return "Drop onto a highlighted DNA zone.";
  }
  return "That action is not valid right now. Try the required next step.";
}

function feedbackMessageForSuccess() {
  if (window.appState.stage === "summary") {
    return "DNA replication complete! All enzymes placed correctly.";
  }
  return "Correct step. Continue in order.";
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
  const modeName = document.getElementById("mode-name");
  const score = document.getElementById("score-display");
  if (window.appState.stage === "summary") {
    modeName.textContent = "Complete";
  } else {
    modeName.textContent = "Replication";
  }
  score.textContent = "Attempts: " + window.appState.score.attempts + " | Correct: " + window.appState.score.correct;
}

function renderKeyboardAssist() {
  const wrap = document.getElementById("keyboard-assist");
  const action = currentExpectedAction();
  if (!action) {
    wrap.innerHTML = "<p><strong>Complete:</strong> All required steps finished.</p>";
    return;
  }
  const options = currentEnzymeSet().map(function(id) {
    const selected = (id === action.enzymeId) ? " selected" : "";
    return '<option value="' + id + '"' + selected + '>' + window.ENZYME_DATA[id].label + "</option>";
  }).join("");

  wrap.innerHTML = '<label for="kb-enzyme">Keyboard assist:</label> '
    + '<select id="kb-enzyme">' + options + "</select>"
    + '<button id="kb-drop-btn" type="button">Place on required target</button>';

  document.getElementById("kb-drop-btn").addEventListener("click", async function() {
    const enzymeId = document.getElementById("kb-enzyme").value;
    const result = window.dnaDropAttempt(enzymeId, action.targetId);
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
  renderDnaScene(window.appState);
  renderEnzymeTray(window.appState);
  updateHeaderAndScore();
  renderFeedback(window.appState.feedback);
  // Drop zone rendering now only shows the current target (handled in drawDropZones).
  renderKeyboardAssist();
  window.refreshDragBindings();
}

function resetGame() {
  window.appState = defaultState();
  renderAll();
}

function toggleMode() {
  resetGame();
}

function initUI() {
  window.appState = defaultState();
  const resetBtn = document.getElementById("reset-btn");
  const toggleBtn = document.getElementById("mode-toggle");
  resetBtn.addEventListener("click", resetGame);
  toggleBtn.addEventListener("click", toggleMode);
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
