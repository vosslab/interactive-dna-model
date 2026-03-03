"use strict";

var DNA_BASES = "ATGCCGTAATCGGATCCGATATCGGCTAACG";
var REPAIR_LOCUS = { x: 500, y: 180 };

function repairZonesFromAnchor() {
  var zoneY = 132;
  var zoneW = 95;
  var zoneH = 50;
  var gap = 12;
  var startX = REPAIR_LOCUS.x - ((zoneW * 2) + (gap * 1.5));
  return [
    { id: "repair_detect_site", x: startX + 0, y: zoneY, w: zoneW, h: zoneH, label: "Damage detect" },
    { id: "repair_cut_site", x: startX + (zoneW + gap), y: zoneY, w: zoneW, h: zoneH, label: "Incise/process" },
    { id: "repair_fill_site", x: startX + ((zoneW + gap) * 2), y: zoneY, w: zoneW, h: zoneH, label: "Resynthesis" },
    { id: "repair_seal_site", x: startX + ((zoneW + gap) * 3), y: zoneY, w: zoneW, h: zoneH, label: "Ligation" }
  ];
}

window.DROP_ZONE_LAYOUT = {
  replication: [
    { id: "fork_origin", x: 130, y: 132, w: 90, h: 50, label: "Fork" },
    { id: "leading_primer_site", x: 290, y: 105, w: 95, h: 42, label: "Primer" },
    { id: "leading_extension_zone", x: 405, y: 94, w: 180, h: 48, label: "Extend" },
    { id: "lagging_ligation_zone", x: 560, y: 208, w: 200, h: 40, label: "Ligate" }
  ],
  repair: repairZonesFromAnchor()
};

function complementBase(base) {
  return ({ A: "T", T: "A", G: "C", C: "G" })[base] || "N";
}

function buildSinePath(centerY, amp, phase, x0, x1, points) {
  var d = "";
  for (var i = 0; i <= points; i += 1) {
    var t = i / points;
    var x = x0 + ((x1 - x0) * t);
    var y = centerY + (Math.sin((t * Math.PI * 8) + phase) * amp);
    d += (i === 0 ? "M " : " L ") + x.toFixed(2) + " " + y.toFixed(2);
  }
  return d;
}

function nerVisualStage(state) {
  if (!state || !state.damageSource) {
    return 0;
  }
  if (state.stage === "summary") {
    return 4;
  }
  return state.repair.stepIndex;
}

function drawHelix(group, state) {
  var x0 = 70;
  var pairW = 24;
  var pairGap = 4;
  var topRailY = 128;
  var topBaseY = 140;
  var botBaseY = 196;
  var botRailY = 226;
  var baseCount = 28;
  var palette = ["#67b7dc", "#f2cf5b", "#f2a65a", "#66c2a5"];
  var stage = nerVisualStage(state);
  var lesionStart = 12;
  var lesionCount = 3;
  var lesionEnd = lesionStart + lesionCount - 1;
  var removed = stage >= 2 && stage < 3;
  var repaired = stage >= 3;
  var leftRailW;
  var rightRailX;
  var rightRailW;

  if (removed) {
    leftRailW = ((pairW + pairGap) * lesionStart) + 8;
    rightRailX = x0 + ((pairW + pairGap) * (lesionEnd + 1));
    rightRailW = ((pairW + pairGap) * (baseCount - (lesionEnd + 1))) + 10;

    var topRailLeft = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    topRailLeft.setAttribute("x", String(x0 - 10));
    topRailLeft.setAttribute("y", String(topRailY));
    topRailLeft.setAttribute("width", String(leftRailW));
    topRailLeft.setAttribute("height", "12");
    topRailLeft.setAttribute("class", "backbone-rail");
    group.appendChild(topRailLeft);

    var topRailRight = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    topRailRight.setAttribute("x", String(rightRailX));
    topRailRight.setAttribute("y", String(topRailY));
    topRailRight.setAttribute("width", String(rightRailW));
    topRailRight.setAttribute("height", "12");
    topRailRight.setAttribute("class", "backbone-rail");
    group.appendChild(topRailRight);
  } else {
    var topRail = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    topRail.setAttribute("x", String(x0 - 10));
    topRail.setAttribute("y", String(topRailY));
    topRail.setAttribute("width", String((pairW + pairGap) * baseCount + 20));
    topRail.setAttribute("height", "12");
    topRail.setAttribute("class", "backbone-rail");
    group.appendChild(topRail);
  }

  var botRail = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  botRail.setAttribute("x", String(x0 - 10));
  botRail.setAttribute("y", String(botRailY));
  botRail.setAttribute("width", String((pairW + pairGap) * baseCount + 20));
  botRail.setAttribute("height", "12");
  botRail.setAttribute("class", "backbone-rail");
  group.appendChild(botRail);

  for (var j = 0; j < baseCount; j += 1) {
    var x = x0 + (j * (pairW + pairGap));
    var color = palette[j % palette.length];
    var isLesion = j >= lesionStart && j <= lesionEnd;
    var hideTopBase = removed && isLesion;

    if (!hideTopBase) {
      var topBase = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      topBase.setAttribute("x", String(x));
      topBase.setAttribute("y", String(topBaseY));
      topBase.setAttribute("width", String(pairW));
      topBase.setAttribute("height", "26");
      topBase.setAttribute("class", "base-block base-block-top");
      topBase.style.animationDelay = String((j % 7) * 0.14) + "s";
      topBase.setAttribute("fill", (repaired && isLesion) ? "#9ed6ff" : color);
      group.appendChild(topBase);
    }

    var botBase = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    botBase.setAttribute("x", String(x));
    botBase.setAttribute("y", String(botBaseY));
    botBase.setAttribute("width", String(pairW));
    botBase.setAttribute("height", "26");
    botBase.setAttribute("class", "base-block base-block-bottom");
    botBase.style.animationDelay = String((j % 7) * 0.14) + "s";
    botBase.setAttribute("fill", palette[(j + 1) % palette.length]);
    group.appendChild(botBase);

    if (!hideTopBase) {
      var stem = document.createElementNS("http://www.w3.org/2000/svg", "line");
      stem.setAttribute("x1", String(x + (pairW / 2)));
      stem.setAttribute("y1", String(topBaseY + 26));
      stem.setAttribute("x2", String(x + (pairW / 2)));
      stem.setAttribute("y2", String(botBaseY));
      stem.setAttribute("class", "base-pair-line");
      group.appendChild(stem);
    }
  }

  if (removed) {
    // Show the excised oligonucleotide fragment above the strand.
    var fragX = x0 + ((pairW + pairGap) * lesionStart) - 6;
    var fragW = ((pairW + pairGap) * lesionCount) + 12;
    var fragRail = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    fragRail.setAttribute("x", String(fragX));
    fragRail.setAttribute("y", "92");
    fragRail.setAttribute("width", String(fragW));
    fragRail.setAttribute("height", "10");
    fragRail.setAttribute("class", "backbone-rail");
    group.appendChild(fragRail);

    for (var q = 0; q < lesionCount; q += 1) {
      var fragBase = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      fragBase.setAttribute("x", String(fragX + 6 + (q * (pairW + pairGap))));
      fragBase.setAttribute("y", "104");
      fragBase.setAttribute("width", String(pairW));
      fragBase.setAttribute("height", "22");
      fragBase.setAttribute("class", "base-block base-block-top");
      fragBase.setAttribute("fill", "#f2a65a");
      group.appendChild(fragBase);
    }
  }
}

function drawDamageGlyphs(layer, source, coreX) {
  if (source === "uv_light") {
    // UV pyrimidine dimer: two adjacent bases linked with an arc.
    var a = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    a.setAttribute("cx", String(coreX - 10));
    a.setAttribute("cy", "160");
    a.setAttribute("r", "8");
    a.setAttribute("fill", "#cfff69");
    layer.appendChild(a);

    var b = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    b.setAttribute("cx", String(coreX + 10));
    b.setAttribute("cy", "160");
    b.setAttribute("r", "8");
    b.setAttribute("fill", "#cfff69");
    layer.appendChild(b);

    var arc = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arc.setAttribute("d", "M " + (coreX - 13) + " 148 Q " + coreX + " 136 " + (coreX + 13) + " 148");
    arc.setAttribute("stroke", "#b5ff45");
    arc.setAttribute("stroke-width", "3");
    arc.setAttribute("fill", "none");
    layer.appendChild(arc);
    return;
  }

  if (source === "ionizing_radiation" || source === "chemotherapeutics") {
    // Inter-strand cross-link: vertical bridge between strands.
    var cross = document.createElementNS("http://www.w3.org/2000/svg", "line");
    cross.setAttribute("x1", String(coreX));
    cross.setAttribute("y1", "152");
    cross.setAttribute("x2", String(coreX));
    cross.setAttribute("y2", "208");
    cross.setAttribute("stroke", "#ff83f6");
    cross.setAttribute("stroke-width", "4");
    cross.setAttribute("stroke-linecap", "round");
    layer.appendChild(cross);
    return;
  }

  // Base lesion default.
  var lesion = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  lesion.setAttribute("x", String(coreX - 8));
  lesion.setAttribute("y", "155");
  lesion.setAttribute("width", "16");
  lesion.setAttribute("height", "14");
  lesion.setAttribute("rx", "3");
  lesion.setAttribute("fill", "#ff6f91");
  layer.appendChild(lesion);
}

function drawDamageLayer(state) {
  var layer = document.getElementById("damage-layer");
  layer.innerHTML = "";
  if (state.stage !== "repair") {
    return;
  }

  var source = state.damageSource || "oxygen_radicals";
  var coreX = REPAIR_LOCUS.x;

  for (var i = 0; i < 5; i += 1) {
    var spark = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    spark.setAttribute("cx", String(coreX - 18 + (i * 9)));
    spark.setAttribute("cy", String(180 + ((i % 2 === 0) ? -14 : 14)));
    spark.setAttribute("r", String(3 + (i % 2)));
    spark.setAttribute("fill", (source === "uv_light") ? "#cfff69" : "#ffb547");
    spark.setAttribute("class", "damage-spark");
    layer.appendChild(spark);
  }

  var band = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  band.setAttribute("x", String(coreX - 34));
  band.setAttribute("y", "132");
  band.setAttribute("width", "68");
  band.setAttribute("height", "100");
  band.setAttribute("fill", "rgba(255, 92, 122, 0.10)");
  band.setAttribute("stroke", "rgba(255, 92, 122, 0.35)");
  band.setAttribute("stroke-dasharray", "4 4");
  layer.appendChild(band);

  drawDamageGlyphs(layer, source, coreX);
}

function drawDropZones(state) {
  var layer = document.getElementById("drop-zone-layer");
  layer.innerHTML = "";
  var zones = (state.stage === "repair") ? window.DROP_ZONE_LAYOUT.repair : window.DROP_ZONE_LAYOUT.replication;
  zones.forEach(function(zone) {
    var rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("id", zone.id);
    rect.setAttribute("x", String(zone.x));
    rect.setAttribute("y", String(zone.y));
    rect.setAttribute("width", String(zone.w));
    rect.setAttribute("height", String(zone.h));
    rect.setAttribute("rx", "9");
    rect.setAttribute("class", "drop-zone");
    rect.setAttribute("data-drop-target", "1");
    rect.setAttribute("data-label", zone.label);
    rect.setAttribute("tabindex", "0");
    rect.setAttribute("role", "button");
    rect.setAttribute("aria-label", zone.label);
    layer.appendChild(rect);
  });
}

function renderDropHighlights(validTargetIds) {
  var zones = document.querySelectorAll(".drop-zone");
  zones.forEach(function(zone) {
    if (validTargetIds.indexOf(zone.id) >= 0) {
      zone.classList.add("drop-zone-valid");
    } else {
      zone.classList.remove("drop-zone-valid");
    }
  });
}

function updateProgress() {
  var fill = document.getElementById("progress-fill");
  var done = 0;
  var total = 1;
  if (window.appState.stage === "repair") {
    done = window.appState.repair.stepIndex;
    total = window.activeRepairSteps(window.appState).length;
  } else if (window.appState.stage === "replication") {
    done = window.appState.replication.stepIndex;
    total = window.REPLICATION_ACTIONS.length;
  } else {
    done = 1;
  }
  fill.style.width = String(Math.floor((done / total) * 100)) + "%";
}

function renderDnaScene(state) {
  var dnaGroup = document.getElementById("dna-group");
  var overlay = document.getElementById("enzyme-overlay");
  dnaGroup.innerHTML = "";
  overlay.innerHTML = "";
  drawHelix(dnaGroup, state);
  drawDropZones(state);
  drawDamageLayer(state);
  updateProgress();
}

window.renderDnaScene = renderDnaScene;
window.renderDropHighlights = renderDropHighlights;
