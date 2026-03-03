"use strict";

function waitMs(delay) {
  return new Promise(function(resolve) {
    window.setTimeout(resolve, delay);
  });
}

function makeSvg(tag, attrs) {
  var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.keys(attrs).forEach(function(key) {
    el.setAttribute(key, attrs[key]);
  });
  return el;
}

async function playAnimation(enzymeId, targetId) {
  var overlay = document.getElementById("enzyme-overlay");
  var zone = document.getElementById(targetId);
  if (!overlay || !zone) {
    return;
  }

  var x = parseFloat(zone.getAttribute("x"));
  var y = parseFloat(zone.getAttribute("y"));
  var w = parseFloat(zone.getAttribute("width"));
  var h = parseFloat(zone.getAttribute("height"));
  var cx = x + (w / 2);
  var cy = y + (h / 2);
  var color = window.ENZYME_DATA[enzymeId].color;

  // Enzyme movement along DNA toward the active site.
  var runner = makeSvg("rect", {
    x: String(x - 110),
    y: String(y + h + 8),
    width: "18",
    height: "10",
    rx: "4",
    fill: color,
    opacity: "0.9"
  });
  overlay.appendChild(runner);
  for (var step = 0; step < 7; step += 1) {
    runner.setAttribute("x", String((x - 110) + (step * 18)));
    await waitMs(40);
  }
  runner.setAttribute("x", String(cx - 9));
  runner.setAttribute("y", String(cy + 20));
  await waitMs(70);
  if (runner.parentNode) {
    runner.parentNode.removeChild(runner);
  }

  var ring = makeSvg("circle", {
    cx: String(cx), cy: String(cy), r: "10",
    fill: "none", stroke: color, "stroke-width": "3", opacity: "0.9"
  });
  overlay.appendChild(ring);

  for (var i = 0; i < 4; i += 1) {
    var beam = makeSvg("line", {
      x1: String(cx), y1: String(cy),
      x2: String(cx + (Math.cos(i * 1.57) * 28)),
      y2: String(cy + (Math.sin(i * 1.57) * 28)),
      stroke: color, "stroke-width": "2", opacity: "0.8"
    });
    overlay.appendChild(beam);
    (function(b, idx) {
      window.setTimeout(function() { b.setAttribute("opacity", "0.15"); }, 120 + (idx * 60));
      window.setTimeout(function() { if (b.parentNode) { b.parentNode.removeChild(b); } }, 500 + (idx * 50));
    }(beam, i));
  }

  // Excision step: visibly remove a damaged segment from the DNA track.
  if (targetId === "repair_cut_site") {
    var removeBand = makeSvg("rect", {
      x: String(cx - 22), y: "145", width: "44", height: "70",
      fill: "rgba(255, 60, 95, 0.45)", stroke: "#ff7f9f", "stroke-width": "2"
    });
    var gap = makeSvg("rect", {
      x: String(cx - 20), y: "150", width: "40", height: "60",
      fill: "rgba(5, 12, 21, 0.95)", stroke: "rgba(99, 193, 255, 0.35)", "stroke-dasharray": "4 3"
    });
    overlay.appendChild(removeBand);
    await waitMs(180);
    overlay.appendChild(gap);
    await waitMs(400);
    if (removeBand.parentNode) removeBand.parentNode.removeChild(removeBand);
    await waitMs(320);
    if (gap.parentNode) gap.parentNode.removeChild(gap);
  }

  // Fill step: show nucleotide blocks moving into the opened gap.
  if (targetId === "repair_fill_site") {
    var fills = [];
    for (var k = 0; k < 4; k += 1) {
      var inBlock = makeSvg("rect", {
        x: String(cx - 34 + (k * 18)),
        y: String(108 - (k * 8)),
        width: "14",
        height: "16",
        rx: "2",
        fill: (k % 2 === 0) ? "#67b7dc" : "#f2cf5b",
        stroke: "#6b6b6b",
        "stroke-width": "1",
        opacity: "0.9"
      });
      overlay.appendChild(inBlock);
      fills.push(inBlock);
    }
    await waitMs(120);
    fills.forEach(function(block, idx) {
      block.setAttribute("y", String(156 + (idx % 2 ? 20 : 0)));
    });
    await waitMs(260);
    fills.forEach(function(block) {
      block.setAttribute("opacity", "0.35");
    });
    await waitMs(240);
    fills.forEach(function(block) {
      if (block.parentNode) {
        block.parentNode.removeChild(block);
      }
    });
  }

  if (enzymeId === "ligase") {
    var seal = makeSvg("rect", {
      x: String(x + 5), y: String(y + (h / 2) - 3),
      width: String(w - 10), height: "6", rx: "3",
      fill: "#2fdb8c", opacity: "0.0"
    });
    overlay.appendChild(seal);
    await waitMs(140);
    seal.setAttribute("opacity", "0.95");
    await waitMs(220);
    seal.setAttribute("opacity", "0.15");
    await waitMs(180);
    if (seal.parentNode) seal.parentNode.removeChild(seal);
  } else {
    await waitMs(420);
  }

  ring.setAttribute("r", "34");
  ring.setAttribute("opacity", "0.0");
  await waitMs(260);
  if (ring.parentNode) ring.parentNode.removeChild(ring);
}

window.playAnimation = playAnimation;
