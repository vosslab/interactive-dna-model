"use strict";

var dragGhost = null;

function getPointerMeta(event) {
  return { x: event.clientX, y: event.clientY };
}

function dnaDragStart(enzymeId, pointerMeta) {
  window.appState.drag.active = true;
  window.appState.drag.enzymeId = enzymeId;
  window.appState.drag.pointerX = pointerMeta.x;
  window.appState.drag.pointerY = pointerMeta.y;

  dragGhost = document.createElement("div");
  dragGhost.className = "drag-ghost";
  dragGhost.innerHTML = window.enzymeSvgMarkup(enzymeId);
  dragGhost.style.left = String(pointerMeta.x - 20) + "px";
  dragGhost.style.top = String(pointerMeta.y - 20) + "px";
  document.body.appendChild(dragGhost);

  var validTargets = currentValidTargets();
  window.renderDropHighlights(validTargets);
}

function dnaDragMove(pointerMeta) {
  if (!window.appState.drag.active || !dragGhost) {
    return;
  }
  window.appState.drag.pointerX = pointerMeta.x;
  window.appState.drag.pointerY = pointerMeta.y;
  dragGhost.style.left = String(pointerMeta.x - 20) + "px";
  dragGhost.style.top = String(pointerMeta.y - 20) + "px";
}

function endDragVisuals() {
  if (dragGhost && dragGhost.parentNode) {
    dragGhost.parentNode.removeChild(dragGhost);
  }
  dragGhost = null;
  window.renderDropHighlights([]);
  window.appState.drag.active = false;
  window.appState.drag.enzymeId = "";
}

async function handleDropAtPoint(clientX, clientY) {
  var draggedEnzymeId = window.appState.drag.enzymeId;
  if (!draggedEnzymeId) {
    endDragVisuals();
    return;
  }

  var hit = document.elementFromPoint(clientX, clientY);
  var zone = hit ? hit.closest("[data-drop-target]") : null;
  if (!zone) {
    window.showFeedback("Drop onto a highlighted DNA repair zone.", "error", "drop_outside");
    endDragVisuals();
    return;
  }

  var result = dnaDropAttempt(draggedEnzymeId, zone.id);
  if (!result.accepted) {
    window.showFeedback(window.feedbackMessageForError(result.errorCode), "error", result.errorCode);
    endDragVisuals();
    window.renderAll();
    return;
  }

  await window.playAnimation(draggedEnzymeId, zone.id);
  window.showFeedback(window.feedbackMessageForSuccess(), "success", "");
  endDragVisuals();
  window.renderAll();
}

function dnaDropAttempt(enzymeId, targetId) {
  var decision;
  if (window.appState.stage === "repair") {
    decision = window.evaluateRepairAction(enzymeId, targetId, JSON.parse(JSON.stringify(window.appState)));
    if (decision.accepted) {
      window.appState.repair.stepIndex = decision.statePatch.repair.stepIndex;
      window.appState.repair.expectedActionId = decision.statePatch.repair.expectedActionId;
      window.appState.score.correct += 1;
      if (window.appState.repair.stepIndex >= window.activeRepairSteps(window.appState).length) {
        window.appState.repair.lesionFixed = true;
        window.appState.stage = "summary";
      }
    }
  } else if (window.appState.stage === "replication") {
    decision = window.evaluateReplicationAction(enzymeId, targetId, JSON.parse(JSON.stringify(window.appState)));
    if (decision.accepted) {
      window.appState.replication.stepIndex = decision.statePatch.replication.stepIndex;
      window.appState.replication.expectedActionId = decision.statePatch.replication.expectedActionId;
      window.appState.score.correct += 1;
      if (window.appState.replication.stepIndex >= window.REPLICATION_ACTIONS.length) {
        window.appState.stage = "repair";
        window.appState.repair.stepIndex = 0;
        window.appState.repair.expectedActionId = window.activeRepairSteps(window.appState)[0].actionId;
      }
    }
  } else {
    decision = { accepted: false, errorCode: "not_playing" };
  }

  window.appState.score.attempts += 1;
  return {
    accepted: !!decision.accepted,
    errorCode: decision.errorCode || "",
    nextExpectedActionId: window.currentExpectedActionId()
  };
}

function currentValidTargets() {
  var action = window.currentExpectedAction();
  return action ? [action.targetId] : [];
}

function addPaletteDragHandlers() {
  var palette = document.getElementById("enzyme-palette");
  palette.querySelectorAll(".palette-enzyme").forEach(function(item) {
    item.addEventListener("pointerdown", function(event) {
      dnaDragStart(item.getAttribute("data-enzyme-id"), getPointerMeta(event));
    });
  });
}

function initDragDrop() {
  document.addEventListener("pointermove", function(event) {
    dnaDragMove(getPointerMeta(event));
  });

  document.addEventListener("pointerup", function(event) {
    if (window.appState.drag.active) {
      handleDropAtPoint(event.clientX, event.clientY);
    }
  });

  addPaletteDragHandlers();
}

window.initDragDrop = initDragDrop;
window.refreshDragBindings = addPaletteDragHandlers;
window.dnaDragStart = dnaDragStart;
window.dnaDragMove = dnaDragMove;
window.dnaDropAttempt = dnaDropAttempt;
