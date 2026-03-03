"use strict";

var SVG_NS = "http://www.w3.org/2000/svg";
var DNA_BASES = "ATGCCGTAATCGGATCCGATATCGGCTAACG";

// Layout constants.
var DUPLEX_LEFT = 40;
var FORK_X = 280;
var SVG_W = 900;
var SVG_H = 340;
var DUPLEX_TOP = 145;
var DUPLEX_BOT = 175;
var DUPLEX_GAP = 12;
var LEAD_END_X = 820;
var LAG_END_X = 820;
var LEAD_END_Y = 50;
var LAG_END_Y = 290;
var STRAND_W = 6;

//============================================
// Drop zone layout keyed by mode.
//============================================

// Shared constant: new strand offset from template (leading +, lagging -).
var NEW_STRAND_OFFSET = 10;
// Shared constant: primer t-length along the arm.
var PRIMER_T_LEN = 0.06;
// Padding around computed zones.
var ZONE_PAD = 18;

//============================================
// Compute a bounding-box drop zone from two strand points.
// yOffset: +NEW_STRAND_OFFSET for leading, -NEW_STRAND_OFFSET for lagging.
//============================================

function strandZone(p0, p1, yOffset, id, label, color) {
  var minX = Math.min(p0.x, p1.x);
  var maxX = Math.max(p0.x, p1.x);
  var minY = Math.min(p0.y + yOffset, p1.y + yOffset);
  var maxY = Math.max(p0.y + yOffset, p1.y + yOffset);
  return {
    id: id,
    x: Math.round(minX - ZONE_PAD),
    y: Math.round(minY - ZONE_PAD),
    w: Math.round(maxX - minX + 2 * ZONE_PAD),
    h: Math.max(Math.round(maxY - minY + 2 * ZONE_PAD), 44),
    label: label,
    color: color
  };
}

//============================================
// Build replication drop zones from geometry.
// All positions derive from leadPoint/lagPoint so zones
// always align with the rendered DNA strands.
//============================================

function computeReplicationZones() {
  var duplexCx = (DUPLEX_LEFT + FORK_X) / 2;

  // Leading strand zones (new strand is below template, yOffset = +NEW_STRAND_OFFSET).
  var leadPrimer0 = leadPoint(0.02);
  var leadPrimer1 = leadPoint(0.02 + PRIMER_T_LEN);
  var leadExt0    = leadPoint(0.02 + PRIMER_T_LEN);
  var leadExt1    = leadPoint(0.9);

  // Lagging strand zones (new strand is above template, yOffset = -NEW_STRAND_OFFSET).
  // Fragment 1: t = 0.05..0.45 (nearest fork).
  var lagP1_0  = lagPoint(0.05);
  var lagP1_1  = lagPoint(0.05 + PRIMER_T_LEN);
  var lagE1_0  = lagPoint(0.05 + PRIMER_T_LEN);
  var lagE1_1  = lagPoint(0.45);
  // Fragment 2: t = 0.55..0.85 (further from fork).
  var lagP2_0  = lagPoint(0.55);
  var lagP2_1  = lagPoint(0.55 + PRIMER_T_LEN);
  var lagE2_0  = lagPoint(0.55 + PRIMER_T_LEN);
  var lagE2_1  = lagPoint(0.85);
  // Gap between fragments (for ligation): t = 0.43..0.57.
  var lagGap0  = lagPoint(0.43);
  var lagGap1  = lagPoint(0.57);

  return [
    // Duplex-based zones (hardcoded to duplex geometry).
    { id: "ahead_of_fork",
      x: Math.round(duplexCx - 50), y: DUPLEX_TOP - ZONE_PAD,
      w: 100, h: DUPLEX_BOT - DUPLEX_TOP + 2 * ZONE_PAD,
      label: "Ahead of fork", color: "#9b59b6" },
    { id: "fork_origin",
      x: Math.round(FORK_X - 40), y: DUPLEX_TOP - ZONE_PAD,
      w: 80, h: DUPLEX_BOT - DUPLEX_TOP + 2 * ZONE_PAD,
      label: "Fork", color: "#f4d03f" },

    // Leading strand.
    strandZone(leadPrimer0, leadPrimer1, NEW_STRAND_OFFSET,
      "leading_primer_site", "Lead primer", "#27ae60"),
    strandZone(leadExt0, leadExt1, NEW_STRAND_OFFSET,
      "leading_extension_zone", "Lead extend", "#2980b9"),

    // Lagging strand fragment 1 (near fork).
    strandZone(lagP1_0, lagP1_1, -NEW_STRAND_OFFSET,
      "lagging_primer_site_1", "Lag primer 1", "#27ae60"),
    strandZone(lagE1_0, lagE1_1, -NEW_STRAND_OFFSET,
      "lagging_extension_zone_1", "Lag extend 1", "#2980b9"),

    // Lagging strand fragment 2 (far from fork).
    strandZone(lagP2_0, lagP2_1, -NEW_STRAND_OFFSET,
      "lagging_primer_site_2", "Lag primer 2", "#27ae60"),
    strandZone(lagE2_0, lagE2_1, -NEW_STRAND_OFFSET,
      "lagging_extension_zone_2", "Lag extend 2", "#2980b9"),

    // Pol I on leading primer: covers the leading primer location.
    strandZone(leadPrimer0, leadPrimer1, NEW_STRAND_OFFSET,
      "leading_primer_removal", "Remove lead primer", "#0288d1"),

    // Pol I on lagging primers: spans all lagging primer positions.
    strandZone(lagP1_0, lagP2_1, -NEW_STRAND_OFFSET,
      "lagging_primer_removal", "Remove lag primers", "#0288d1"),

    // Ligation: spans the gap between the two Okazaki fragments.
    strandZone(lagGap0, lagGap1, -NEW_STRAND_OFFSET,
      "lagging_ligation_zone", "Ligate", "#e74c3c")
  ];
}

window.computeReplicationZones = computeReplicationZones;

//============================================
// Helper: create SVG element with attributes.
//============================================

function svgEl(tag, attrs) {
  var el = document.createElementNS(SVG_NS, tag);
  for (var key in attrs) {
    el.setAttribute(key, attrs[key]);
  }
  return el;
}

//============================================

function complementBase(base) {
  return ({ A: "T", T: "A", G: "C", C: "G" })[base] || "N";
}

function ensureDnaState() {
  if (!window.appState.replication.leading.template) {
    window.appState.replication.leading.template = DNA_BASES;
  }
  if (!window.appState.replication.lagging.template) {
    window.appState.replication.lagging.template = DNA_BASES;
  }
}

//============================================
// Determine which visual features to show based on step progress.
// Step indices (0-based in REPLICATION_ACTIONS):
//   0: topoisomerase
//   1: helicase          -> fork opens
//   2: leading primase   -> leading primer visible
//   3: leading poliii    -> leading new strand visible
//   4: lag primase 1     -> lag primer 1 visible
//   5: lag poliii 1      -> lag okazaki 1 visible
//   6: lag primase 2     -> lag primer 2 visible
//   7: lag poliii 2      -> lag okazaki 2 visible
//   8: pol I (leading)   -> leading primer removed
//   9: pol I (lagging)   -> lagging primers removed
//  10: ligase            -> fragments joined
//============================================

function replicationVisuals() {
  var si = 0;
  if (window.appState && window.appState.stage === "replication") {
    si = window.appState.replication.stepIndex;
  }
  return {
    forkOpen:        si >= 2,
    leadPrimer:      si >= 3 && si < 9,
    leadNewStrand:   si >= 4,
    lagPrimer1:      si >= 5 && si < 10,
    lagOkazaki1:     si >= 6,
    lagPrimer2:      si >= 7 && si < 10,
    lagOkazaki2:     si >= 8,
    primersRemoved:  si >= 10,
    ligated:         si >= 11
  };
}

//============================================
// Draw the parental duplex (left, closed region).
//============================================

function drawParentalDuplex(group, showNick) {
  var nickX = (DUPLEX_LEFT + FORK_X) / 2;
  var nickGap = 6;

  if (showNick) {
    // Top strand split into two segments with a gap (nick).
    group.appendChild(svgEl("line", {
      x1: String(DUPLEX_LEFT), y1: String(DUPLEX_TOP),
      x2: String(nickX - nickGap), y2: String(DUPLEX_TOP),
      stroke: "#3498db", "stroke-width": String(STRAND_W),
      "stroke-linecap": "round"
    }));
    group.appendChild(svgEl("line", {
      x1: String(nickX + nickGap), y1: String(DUPLEX_TOP),
      x2: String(FORK_X), y2: String(DUPLEX_TOP),
      stroke: "#3498db", "stroke-width": String(STRAND_W),
      "stroke-linecap": "round"
    }));
    // Nick indicator (yellow dot).
    group.appendChild(svgEl("circle", {
      cx: String(nickX), cy: String(DUPLEX_TOP),
      r: "4", fill: "#f1c40f", opacity: "0.9"
    }));
    // "nick" label.
    var nickLabel = svgEl("text", {
      x: String(nickX), y: String(DUPLEX_TOP + 18),
      "class": "annotation-label", "text-anchor": "middle"
    });
    nickLabel.textContent = "nick";
    group.appendChild(nickLabel);
  } else {
    // Continuous top strand.
    group.appendChild(svgEl("line", {
      x1: String(DUPLEX_LEFT), y1: String(DUPLEX_TOP),
      x2: String(FORK_X), y2: String(DUPLEX_TOP),
      stroke: "#3498db", "stroke-width": String(STRAND_W),
      "stroke-linecap": "round"
    }));
  }

  // Bottom template strand (blue, 3' on left) - always continuous.
  group.appendChild(svgEl("line", {
    x1: String(DUPLEX_LEFT), y1: String(DUPLEX_BOT),
    x2: String(FORK_X), y2: String(DUPLEX_BOT),
    stroke: "#3498db", "stroke-width": String(STRAND_W),
    "stroke-linecap": "round"
  }));

  // Base pair rungs (white dashes) along the duplex.
  var numRungs = 18;
  var rungSpacing = (FORK_X - DUPLEX_LEFT - 10) / numRungs;
  for (var i = 0; i < numRungs; i++) {
    var rx = DUPLEX_LEFT + 8 + i * rungSpacing;
    group.appendChild(svgEl("line", {
      x1: String(rx), y1: String(DUPLEX_TOP + 3),
      x2: String(rx), y2: String(DUPLEX_BOT - 3),
      stroke: "#5a7a9a", "stroke-width": "2",
      opacity: "0.7"
    }));
  }

  // "Parental duplex" label.
  var label = svgEl("text", {
    x: String((DUPLEX_LEFT + FORK_X) / 2), y: String(DUPLEX_TOP - 14),
    "class": "strand-label", "text-anchor": "middle"
  });
  label.textContent = "parental duplex";
  group.appendChild(label);

  // 5' / 3' end labels on the left.
  var topEndLabel = svgEl("text", {
    x: String(DUPLEX_LEFT - 6), y: String(DUPLEX_TOP + 2),
    "class": "end-label", "text-anchor": "end"
  });
  topEndLabel.textContent = "5'";
  group.appendChild(topEndLabel);

  var botEndLabel = svgEl("text", {
    x: String(DUPLEX_LEFT - 6), y: String(DUPLEX_BOT + 2),
    "class": "end-label", "text-anchor": "end"
  });
  botEndLabel.textContent = "3'";
  group.appendChild(botEndLabel);
}

//============================================
// Draw the fork junction and separated template strands.
//============================================

function drawOpenFork(group, vis) {
  // Top template strand angles upward (leading strand template, 3' at tip).
  group.appendChild(svgEl("line", {
    x1: String(FORK_X), y1: String(DUPLEX_TOP),
    x2: String(LEAD_END_X), y2: String(LEAD_END_Y),
    stroke: "#3498db", "stroke-width": String(STRAND_W),
    "stroke-linecap": "round"
  }));
  // Bottom template strand angles downward (lagging strand template, 5' at tip).
  group.appendChild(svgEl("line", {
    x1: String(FORK_X), y1: String(DUPLEX_BOT),
    x2: String(LAG_END_X), y2: String(LAG_END_Y),
    stroke: "#3498db", "stroke-width": String(STRAND_W),
    "stroke-linecap": "round"
  }));

  // 3' / 5' end labels at the open tips.
  var topTip = svgEl("text", {
    x: String(LEAD_END_X + 12), y: String(LEAD_END_Y + 4),
    "class": "end-label", "text-anchor": "start"
  });
  topTip.textContent = "3'";
  group.appendChild(topTip);

  var botTip = svgEl("text", {
    x: String(LAG_END_X + 12), y: String(LAG_END_Y + 4),
    "class": "end-label", "text-anchor": "start"
  });
  botTip.textContent = "5'";
  group.appendChild(botTip);

  // "Leading strand" label along the top arm.
  var leadLabel = svgEl("text", {
    x: String(550), y: String(40),
    "class": "strand-label", "text-anchor": "middle"
  });
  leadLabel.textContent = "leading strand";
  group.appendChild(leadLabel);

  // "Lagging strand" label along the bottom arm.
  var lagLabel = svgEl("text", {
    x: String(550), y: String(LAG_END_Y + 24),
    "class": "strand-label", "text-anchor": "middle"
  });
  lagLabel.textContent = "lagging strand";
  group.appendChild(lagLabel);

  // Fork progression arrow (points left, showing fork moves leftward).
  var arrowY = (DUPLEX_TOP + DUPLEX_BOT) / 2 + 30;
  group.appendChild(svgEl("line", {
    x1: String(FORK_X - 10), y1: String(arrowY),
    x2: String(FORK_X - 70), y2: String(arrowY),
    stroke: "#7d8c3e", "stroke-width": "3",
    "marker-end": "url(#arrowhead-green)"
  }));
  var fpLabel = svgEl("text", {
    x: String(FORK_X - 40), y: String(arrowY + 16),
    "class": "strand-label", "text-anchor": "middle",
    "font-size": "10"
  });
  fpLabel.textContent = "fork progression";
  group.appendChild(fpLabel);

  // Draw new strand segments based on progress.
  drawNewStrands(group, vis);
}

//============================================
// Interpolate a point along a template strand arm.
// t: 0 = fork junction, 1 = strand tip.
//============================================

function leadPoint(t) {
  return {
    x: FORK_X + (LEAD_END_X - FORK_X) * t,
    y: DUPLEX_TOP + (LEAD_END_Y - DUPLEX_TOP) * t
  };
}

function lagPoint(t) {
  return {
    x: FORK_X + (LAG_END_X - FORK_X) * t,
    y: DUPLEX_BOT + (LAG_END_Y - DUPLEX_BOT) * t
  };
}

//============================================
// Draw new (red) strands, green primers, and Okazaki fragments.
//============================================

function drawNewStrands(group, vis) {
  var primerLen = PRIMER_T_LEN;
  var newStrandOffset = NEW_STRAND_OFFSET;

  // Leading strand primer (green rectangle near start of leading arm).
  if (vis.leadPrimer) {
    var lp0 = leadPoint(0.02);
    var lp1 = leadPoint(0.02 + primerLen);
    group.appendChild(svgEl("line", {
      x1: String(lp0.x), y1: String(lp0.y + newStrandOffset),
      x2: String(lp1.x), y2: String(lp1.y + newStrandOffset),
      stroke: "#27ae60", "stroke-width": "8",
      "stroke-linecap": "round", opacity: "0.9"
    }));
    // "RNA primer" label near the leading primer.
    var primerLabel = svgEl("text", {
      x: String((lp0.x + lp1.x) / 2), y: String(lp0.y + newStrandOffset + 16),
      "class": "annotation-label", "text-anchor": "middle"
    });
    primerLabel.textContent = "RNA primer";
    group.appendChild(primerLabel);
  }

  // Leading new strand (red, continuous from primer to near the tip).
  if (vis.leadNewStrand) {
    var ls0 = leadPoint(vis.leadPrimer ? 0.02 + primerLen : 0.02);
    var ls1 = leadPoint(0.9);
    group.appendChild(svgEl("line", {
      x1: String(ls0.x), y1: String(ls0.y + newStrandOffset),
      x2: String(ls1.x), y2: String(ls1.y + newStrandOffset),
      stroke: "#e74c3c", "stroke-width": String(STRAND_W),
      "stroke-linecap": "round"
    }));
    // 5' label at the new strand tip.
    var leadNewTip = svgEl("text", {
      x: String(ls1.x + 14), y: String(ls1.y + newStrandOffset + 4),
      "class": "end-label", "text-anchor": "start"
    });
    leadNewTip.textContent = "5'";
    group.appendChild(leadNewTip);
  }

  // Lagging strand: Okazaki fragments with primers.
  // Fragment 1 occupies t = 0.05..0.40 along the lagging arm.
  // Fragment 2 occupies t = 0.45..0.80.
  // Okazaki fragments are synthesized toward the fork (5'->3').
  // Fragment 1 is nearest the fork, fragment 2 is further away.
  // Each fragment's primer is at its 5' end (far from fork),
  // and it extends toward the fork (3' end closer to fork).
  var frags = [
    { tStart: 0.55, tEnd: 0.85, primer: vis.lagPrimer2, strand: vis.lagOkazaki2, label: "Okazaki fragment 2" },
    { tStart: 0.05, tEnd: 0.45, primer: vis.lagPrimer1, strand: vis.lagOkazaki1, label: "Okazaki fragment 1" }
  ];

  frags.forEach(function(frag) {
    // Green primer at the 5' end of this Okazaki fragment.
    if (frag.primer) {
      var pp0 = lagPoint(frag.tStart);
      var pp1 = lagPoint(frag.tStart + primerLen);
      group.appendChild(svgEl("line", {
        x1: String(pp0.x), y1: String(pp0.y - newStrandOffset),
        x2: String(pp1.x), y2: String(pp1.y - newStrandOffset),
        stroke: "#27ae60", "stroke-width": "8",
        "stroke-linecap": "round", opacity: "0.9"
      }));
    }

    // Red new strand for this Okazaki fragment.
    if (frag.strand) {
      var fs0 = lagPoint(frag.primer ? frag.tStart + primerLen : frag.tStart);
      var fs1 = lagPoint(frag.tEnd);
      group.appendChild(svgEl("line", {
        x1: String(fs0.x), y1: String(fs0.y - newStrandOffset),
        x2: String(fs1.x), y2: String(fs1.y - newStrandOffset),
        stroke: "#e74c3c", "stroke-width": String(STRAND_W),
        "stroke-linecap": "round"
      }));

      // Okazaki fragment label.
      var midT = (frag.tStart + frag.tEnd) / 2;
      var midP = lagPoint(midT);
      var fragLabel = svgEl("text", {
        x: String(midP.x), y: String(midP.y - newStrandOffset - 10),
        "class": "annotation-label", "text-anchor": "middle"
      });
      fragLabel.textContent = frag.label;
      group.appendChild(fragLabel);
    }
  });

  // After Pol I: primers are gone (not drawn above due to vis flags).
  // After ligase: fragments are joined into one continuous line.
  if (vis.ligated) {
    var jStart = lagPoint(0.05);
    var jEnd = lagPoint(0.80);
    group.appendChild(svgEl("line", {
      x1: String(jStart.x), y1: String(jStart.y - newStrandOffset),
      x2: String(jEnd.x), y2: String(jEnd.y - newStrandOffset),
      stroke: "#e74c3c", "stroke-width": String(STRAND_W),
      "stroke-linecap": "round"
    }));
  }
}

//============================================
// Draw the closed duplex for repair mode.
//============================================

function drawRepairDuplex(group) {
  // Full-width duplex for repair.
  group.appendChild(svgEl("line", {
    x1: String(DUPLEX_LEFT), y1: String(DUPLEX_TOP),
    x2: String(SVG_W - 40), y2: String(DUPLEX_TOP),
    stroke: "#3498db", "stroke-width": String(STRAND_W),
    "stroke-linecap": "round"
  }));
  group.appendChild(svgEl("line", {
    x1: String(DUPLEX_LEFT), y1: String(DUPLEX_BOT),
    x2: String(SVG_W - 40), y2: String(DUPLEX_BOT),
    stroke: "#3498db", "stroke-width": String(STRAND_W),
    "stroke-linecap": "round"
  }));

  // Base pair rungs.
  var numRungs = 40;
  var rungSpacing = (SVG_W - 80 - 10) / numRungs;
  for (var i = 0; i < numRungs; i++) {
    var rx = DUPLEX_LEFT + 8 + i * rungSpacing;
    group.appendChild(svgEl("line", {
      x1: String(rx), y1: String(DUPLEX_TOP + 3),
      x2: String(rx), y2: String(DUPLEX_BOT - 3),
      stroke: "#5a7a9a", "stroke-width": "2",
      opacity: "0.7"
    }));
  }

  // Damage marker (red X) at the lesion site.
  var dmgX = 395;
  var dmgY = (DUPLEX_TOP + DUPLEX_BOT) / 2;
  group.appendChild(svgEl("circle", {
    cx: String(dmgX), cy: String(dmgY),
    r: "10", fill: "#e74c3c", opacity: "0.5"
  }));
  group.appendChild(svgEl("line", {
    x1: String(dmgX - 6), y1: String(dmgY - 6),
    x2: String(dmgX + 6), y2: String(dmgY + 6),
    stroke: "#c0392b", "stroke-width": "2"
  }));
  group.appendChild(svgEl("line", {
    x1: String(dmgX + 6), y1: String(dmgY - 6),
    x2: String(dmgX - 6), y2: String(dmgY + 6),
    stroke: "#c0392b", "stroke-width": "2"
  }));
  var dmgLabel = svgEl("text", {
    x: String(dmgX), y: String(DUPLEX_TOP - 14),
    "class": "annotation-label", "text-anchor": "middle"
  });
  dmgLabel.textContent = "damaged base";
  group.appendChild(dmgLabel);
}

//============================================
// Draw drop zones as transparent SVG rects.
//============================================

function drawDropZones() {
  var layer = document.getElementById("drop-zone-layer");
  layer.innerHTML = "";

  // Only render the current expected drop zone so there are no overlaps.
  var action = window.currentExpectedAction ? window.currentExpectedAction() : null;
  if (!action) return;

  var allZones = computeReplicationZones();
  var zone = null;
  for (var i = 0; i < allZones.length; i++) {
    if (allZones[i].id === action.targetId) {
      zone = allZones[i];
      break;
    }
  }
  if (!zone) return;

  var rect = svgEl("rect", {
    id: zone.id,
    x: String(zone.x), y: String(zone.y),
    width: String(zone.w), height: String(zone.h),
    rx: "8",
    "class": "drop-zone drop-zone-valid",
    "data-drop-target": "1",
    "data-label": zone.label,
    "data-color": zone.color,
    tabindex: "0",
    role: "button",
    "aria-label": zone.label + " drop zone"
  });
  layer.appendChild(rect);
}

function renderDropHighlights(validTargetIds) {
  var zoneEls = document.querySelectorAll(".drop-zone");
  zoneEls.forEach(function(zone) {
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
  if (window.appState.stage === "replication") {
    done = window.appState.replication.stepIndex;
    total = window.REPLICATION_ACTIONS.length;
  } else if (window.appState.stage === "summary") {
    done = 1;
    total = 1;
  }
  var percent = Math.floor((done / total) * 100);
  fill.style.width = String(percent) + "%";
}

//============================================
// SVG marker defs for arrowheads.
//============================================

function ensureArrowDefs() {
  var svg = document.getElementById("dna-svg");
  if (svg.querySelector("#arrowhead")) return;
  var defs = document.createElementNS(SVG_NS, "defs");

  // Dark arrow for general use.
  var marker = svgEl("marker", {
    id: "arrowhead", markerWidth: "10", markerHeight: "7",
    refX: "10", refY: "3.5", orient: "auto"
  });
  marker.appendChild(svgEl("path", { d: "M 0 0 L 10 3.5 L 0 7 Z", fill: "#555" }));
  defs.appendChild(marker);

  // Green arrow for fork progression.
  var markerG = svgEl("marker", {
    id: "arrowhead-green", markerWidth: "10", markerHeight: "7",
    refX: "10", refY: "3.5", orient: "auto"
  });
  markerG.appendChild(svgEl("path", { d: "M 0 0 L 10 3.5 L 0 7 Z", fill: "#7d8c3e" }));
  defs.appendChild(markerG);

  svg.insertBefore(defs, svg.firstChild);
}

//============================================
// Main render entry point.
//============================================

function renderDnaScene(state) {
  ensureDnaState();
  ensureArrowDefs();
  var dnaGroup = document.getElementById("dna-group");
  var overlay = document.getElementById("enzyme-overlay");
  dnaGroup.innerHTML = "";
  overlay.innerHTML = "";

  var vis = replicationVisuals();
  // Show nick after topoisomerase (si>=1) but before fork fully opens.
  var si = (window.appState && window.appState.stage === "replication") ? window.appState.replication.stepIndex : 0;
  var showNick = (si >= 1 && si < 2);
  drawParentalDuplex(dnaGroup, showNick);
  if (vis.forkOpen) {
    drawOpenFork(dnaGroup, vis);
  }

  drawDropZones();
  updateProgress();
}

window.renderDnaScene = renderDnaScene;
window.renderDropHighlights = renderDropHighlights;
