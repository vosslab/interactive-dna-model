"use strict";

// Short SVG animations triggered by correct enzyme placement.
// Adds temporary elements to the "enzyme-overlay" SVG group.

//============================================
// Internal helpers
//============================================

// Returns the enzyme-overlay group element.
function getOverlay() {
	var overlay = document.getElementById("enzyme-overlay");
	if (!overlay) {
		var svg = document.getElementById("dna-svg");
		overlay = document.createElementNS("http://www.w3.org/2000/svg", "g");
		overlay.setAttribute("id", "enzyme-overlay");
		svg.appendChild(overlay);
	}
	return overlay;
}

// Creates a generic SVG element in the SVG namespace.
function makeSVGEl(tag, attrs) {
	var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
	for (var key in attrs) {
		el.setAttribute(key, attrs[key]);
	}
	return el;
}

// Removes an element after ms milliseconds.
function removeAfter(el, ms) {
	setTimeout(function () {
		if (el && el.parentNode) {
			el.parentNode.removeChild(el);
		}
	}, ms);
}

// Fades an element's opacity from fromVal to toVal over ms milliseconds.
function fadeOpacity(el, fromVal, toVal, ms, onDone) {
	var startTime = null;
	var delta = toVal - fromVal;

	function step(timestamp) {
		if (!startTime) {
			startTime = timestamp;
		}
		var elapsed = timestamp - startTime;
		var progress = Math.min(elapsed / ms, 1);
		el.setAttribute("opacity", String(fromVal + delta * progress));
		if (progress < 1) {
			requestAnimationFrame(step);
		} else if (onDone) {
			onDone();
		}
	}
	requestAnimationFrame(step);
}

//============================================
// Per-enzyme animation routines
//============================================

// topoisomerase: cuts a nick in the backbone, then reseals it.
function animateTopoisomerase(overlay, resolve) {
	var zone = document.getElementById("ahead_of_fork");
	var cx = zone ? (parseFloat(zone.getAttribute("x")) + parseFloat(zone.getAttribute("width")) / 2) : 65;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 138;

	// Purple ring (topoisomerase enzyme).
	var ring = makeSVGEl("circle", {
		"cx": String(cx), "cy": String(cy),
		"r": "18", "fill": "none",
		"stroke": "#9b59b6", "stroke-width": "5",
		"opacity": "0"
	});
	overlay.appendChild(ring);

	// Nick mark: a gap in the backbone shown as two separated stubs.
	var nickLeft = makeSVGEl("line", {
		"x1": String(cx - 20), "y1": String(cy),
		"x2": String(cx - 4), "y2": String(cy),
		"stroke": "#f39c12", "stroke-width": "4",
		"stroke-linecap": "round", "opacity": "0"
	});
	var nickRight = makeSVGEl("line", {
		"x1": String(cx + 4), "y1": String(cy),
		"x2": String(cx + 20), "y2": String(cy),
		"stroke": "#f39c12", "stroke-width": "4",
		"stroke-linecap": "round", "opacity": "0"
	});
	// Gap indicator (yellow flash at the nick point).
	var nickGap = makeSVGEl("circle", {
		"cx": String(cx), "cy": String(cy),
		"r": "5", "fill": "#f1c40f", "opacity": "0"
	});
	overlay.appendChild(nickLeft);
	overlay.appendChild(nickRight);
	overlay.appendChild(nickGap);

	// Phase 1: fade in the enzyme ring.
	fadeOpacity(ring, 0, 0.9, 200, function () {
		// Phase 2: show the nick (cut).
		fadeOpacity(nickLeft, 0, 1, 200, null);
		fadeOpacity(nickRight, 0, 1, 200, null);
		fadeOpacity(nickGap, 0, 1, 200, function () {
			// Phase 3: hold, then reseal (gap closes).
			setTimeout(function () {
				fadeOpacity(nickGap, 1, 0, 300, function () {
					removeAfter(nickGap, 0);
				});
				fadeOpacity(nickLeft, 1, 0, 400, function () {
					removeAfter(nickLeft, 0);
				});
				fadeOpacity(nickRight, 1, 0, 400, function () {
					removeAfter(nickRight, 0);
				});
				fadeOpacity(ring, 0.9, 0, 500, function () {
					removeAfter(ring, 0);
					resolve();
				});
			}, 600);
		});
	});
}

// helicase: yellow wedge appears at the fork origin zone.
function animateHelicase(overlay, resolve) {
	var zone = document.getElementById("fork_origin");
	var cx = zone ? (parseFloat(zone.getAttribute("x")) + parseFloat(zone.getAttribute("width")) / 2) : 155;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 138;

	var wedge = makeSVGEl("polygon", {
		"points": (cx - 15) + "," + (cy - 20) + " " +
		          (cx + 20) + "," + cy + " " +
		          (cx - 15) + "," + (cy + 20),
		"fill": "#f4d03f",
		"opacity": "0"
	});
	overlay.appendChild(wedge);

	fadeOpacity(wedge, 0, 0.85, 300, function () {
		setTimeout(function () {
			fadeOpacity(wedge, 0.85, 0, 400, function () {
				removeAfter(wedge, 0);
				resolve();
			});
		}, 600);
	});
}

// primase: short green line grows at the target zone.
function animatePrimase(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var startX = zone ? parseFloat(zone.getAttribute("x")) : 250;
	var primerY = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 107;

	var primer = makeSVGEl("line", {
		"x1": String(startX), "y1": String(primerY),
		"x2": String(startX), "y2": String(primerY),
		"stroke": "#27ae60", "stroke-width": "5",
		"stroke-linecap": "round", "opacity": "0"
	});
	overlay.appendChild(primer);

	var targetX2 = startX + 50;
	fadeOpacity(primer, 0, 1, 150, function () {
		var startTime = null;
		function grow(timestamp) {
			if (!startTime) startTime = timestamp;
			var progress = Math.min((timestamp - startTime) / 600, 1);
			primer.setAttribute("x2", String(startX + (targetX2 - startX) * progress));
			if (progress < 1) {
				requestAnimationFrame(grow);
			} else {
				setTimeout(function () {
					fadeOpacity(primer, 1, 0, 300, function () {
						removeAfter(primer, 0);
						resolve();
					});
				}, 400);
			}
		}
		requestAnimationFrame(grow);
	});
}

// poliii: blue rect moves rightward leaving trail dots.
function animatePolIII(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var startX = zone ? parseFloat(zone.getAttribute("x")) : 360;
	var strandY = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 101;

	var poly = makeSVGEl("rect", {
		"x": String(startX), "y": String(strandY - 12),
		"width": "36", "height": "24",
		"rx": "6", "ry": "6",
		"fill": "#2980b9", "opacity": "0"
	});
	overlay.appendChild(poly);

	var trail = [];
	var travelDistance = zone ? parseFloat(zone.getAttribute("width")) : 120;

	fadeOpacity(poly, 0, 0.9, 200, function () {
		var startTime = null;
		var duration = 900;

		function move(timestamp) {
			if (!startTime) startTime = timestamp;
			var elapsed = timestamp - startTime;
			var progress = Math.min(elapsed / duration, 1);
			var dx = travelDistance * progress;

			poly.setAttribute("x", String(startX + dx));

			// Drop a dot every 20 px.
			var expectedDots = Math.floor(dx / 20);
			while (trail.length < expectedDots) {
				var dotX = startX + trail.length * 20 + 5;
				var dot = makeSVGEl("circle", {
					"cx": String(dotX), "cy": String(strandY),
					"r": "4", "fill": "#5dade2", "opacity": "0.8"
				});
				overlay.appendChild(dot);
				trail.push(dot);
			}

			if (progress < 1) {
				requestAnimationFrame(move);
			} else {
				fadeOpacity(poly, 0.9, 0, 300, function () {
					removeAfter(poly, 0);
				});
				setTimeout(function () {
					trail.forEach(function (dot) {
						fadeOpacity(dot, 0.8, 0, 300, null);
					});
					setTimeout(function () {
						trail.forEach(function (dot) { removeAfter(dot, 0); });
						resolve();
					}, 350);
				}, 200);
			}
		}
		requestAnimationFrame(move);
	});
}

// ligase: shows gap between fragments closing, then a seal flash.
function animateLigase(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var zoneX = zone ? parseFloat(zone.getAttribute("x")) : 455;
	var w = zone ? parseFloat(zone.getAttribute("width")) : 210;
	var y = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 227;

	// Two fragment stubs with a gap between them.
	var gapCx = zoneX + w / 2;
	var leftStub = makeSVGEl("line", {
		"x1": String(zoneX), "y1": String(y),
		"x2": String(gapCx - 12), "y2": String(y),
		"stroke": "#e74c3c", "stroke-width": "5",
		"stroke-linecap": "round", "opacity": "0"
	});
	var rightStub = makeSVGEl("line", {
		"x1": String(gapCx + 12), "y1": String(y),
		"x2": String(zoneX + w), "y2": String(y),
		"stroke": "#e74c3c", "stroke-width": "5",
		"stroke-linecap": "round", "opacity": "0"
	});
	// Gap flash (yellow dot showing the nick).
	var gapDot = makeSVGEl("circle", {
		"cx": String(gapCx), "cy": String(y),
		"r": "6", "fill": "#f1c40f", "opacity": "0"
	});
	// Sealed backbone (continuous red line).
	var sealed = makeSVGEl("line", {
		"x1": String(zoneX), "y1": String(y),
		"x2": String(zoneX + w), "y2": String(y),
		"stroke": "#e74c3c", "stroke-width": "5",
		"stroke-linecap": "round", "opacity": "0"
	});
	overlay.appendChild(leftStub);
	overlay.appendChild(rightStub);
	overlay.appendChild(gapDot);
	overlay.appendChild(sealed);

	// Phase 1: show gapped fragments.
	fadeOpacity(leftStub, 0, 1, 200, null);
	fadeOpacity(rightStub, 0, 1, 200, null);
	fadeOpacity(gapDot, 0, 1, 200, function () {
		// Phase 2: gap closes and sealed line appears.
		setTimeout(function () {
			fadeOpacity(gapDot, 1, 0, 200, function () { removeAfter(gapDot, 0); });
			fadeOpacity(leftStub, 1, 0, 200, function () { removeAfter(leftStub, 0); });
			fadeOpacity(rightStub, 1, 0, 200, function () { removeAfter(rightStub, 0); });
			fadeOpacity(sealed, 0, 1, 300, function () {
				// Phase 3: hold, then fade out.
				setTimeout(function () {
					fadeOpacity(sealed, 1, 0, 400, function () {
						removeAfter(sealed, 0);
						resolve();
					});
				}, 500);
			});
		}, 500);
	});
}

// poli (replication): blue rect sweeps across primer removal zone.
function animatePolI(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var startX = zone ? parseFloat(zone.getAttribute("x")) : 260;
	var w = zone ? parseFloat(zone.getAttribute("width")) : 180;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 227;

	var rect = makeSVGEl("rect", {
		"x": String(startX), "y": String(cy - 10),
		"width": "30", "height": "20",
		"rx": "5", "ry": "5",
		"fill": "#0288d1", "opacity": "0"
	});
	overlay.appendChild(rect);

	fadeOpacity(rect, 0, 0.9, 200, function () {
		var startTime = null;
		function sweep(timestamp) {
			if (!startTime) startTime = timestamp;
			var progress = Math.min((timestamp - startTime) / 800, 1);
			rect.setAttribute("x", String(startX + (w - 30) * progress));
			if (progress < 1) {
				requestAnimationFrame(sweep);
			} else {
				fadeOpacity(rect, 0.9, 0, 300, function () {
					removeAfter(rect, 0);
					resolve();
				});
			}
		}
		requestAnimationFrame(sweep);
	});
}

// glycosylase: flash a brown marker at the lesion site.
function animateGlycosylase(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var cx = zone ? (parseFloat(zone.getAttribute("x")) + parseFloat(zone.getAttribute("width")) / 2) : 395;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 135;

	var marker = makeSVGEl("circle", {
		"cx": String(cx), "cy": String(cy),
		"r": "14", "fill": "#795548", "opacity": "0"
	});
	overlay.appendChild(marker);

	fadeOpacity(marker, 0, 0.9, 300, function () {
		setTimeout(function () {
			fadeOpacity(marker, 0.9, 0, 500, function () {
				removeAfter(marker, 0);
				resolve();
			});
		}, 500);
	});
}

// nuclease (AP endonuclease): two stubs show a nick at the cut site.
function animateNuclease(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var cx = zone ? (parseFloat(zone.getAttribute("x")) + parseFloat(zone.getAttribute("width")) / 2) : 505;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 135;

	var leftStub = makeSVGEl("line", {
		"x1": String(cx - 18), "y1": String(cy),
		"x2": String(cx - 4), "y2": String(cy),
		"stroke": "#e91e63", "stroke-width": "4",
		"stroke-linecap": "round", "opacity": "0"
	});
	var rightStub = makeSVGEl("line", {
		"x1": String(cx + 4), "y1": String(cy),
		"x2": String(cx + 18), "y2": String(cy),
		"stroke": "#e91e63", "stroke-width": "4",
		"stroke-linecap": "round", "opacity": "0"
	});
	overlay.appendChild(leftStub);
	overlay.appendChild(rightStub);

	fadeOpacity(leftStub, 0, 1, 300, null);
	fadeOpacity(rightStub, 0, 1, 300, function () {
		setTimeout(function () {
			fadeOpacity(leftStub, 1, 0, 400, null);
			fadeOpacity(rightStub, 1, 0, 400, function () {
				removeAfter(leftStub, 0);
				removeAfter(rightStub, 0);
				resolve();
			});
		}, 700);
	});
}

// repair_poly (Pol I): blue circle fills in the gap.
function animateRepairPoly(overlay, targetId, resolve) {
	var zone = document.getElementById(targetId);
	var cx = zone ? (parseFloat(zone.getAttribute("x")) + parseFloat(zone.getAttribute("width")) / 2) : 615;
	var cy = zone ? (parseFloat(zone.getAttribute("y")) + parseFloat(zone.getAttribute("height")) / 2) : 135;

	var newBase = makeSVGEl("circle", {
		"cx": String(cx), "cy": String(cy),
		"r": "10", "fill": "#0288d1", "opacity": "0"
	});
	overlay.appendChild(newBase);

	fadeOpacity(newBase, 0, 1, 400, function () {
		setTimeout(function () {
			fadeOpacity(newBase, 1, 0, 400, function () {
				removeAfter(newBase, 0);
				resolve();
			});
		}, 600);
	});
}

//============================================
// Public API
//============================================

// playAnimation(enzymeId, targetId) -> Promise<void>
// Plays a short SVG animation for the given enzyme action.
function playAnimation(enzymeId, targetId) {
	return new Promise(function (resolve) {
		var overlay = getOverlay();

		if (enzymeId === "topoisomerase") {
			animateTopoisomerase(overlay, resolve);
		} else if (enzymeId === "helicase") {
			animateHelicase(overlay, resolve);
		} else if (enzymeId === "primase") {
			animatePrimase(overlay, targetId, resolve);
		} else if (enzymeId === "poliii") {
			animatePolIII(overlay, targetId, resolve);
		} else if (enzymeId === "poli") {
			animatePolI(overlay, targetId, resolve);
		} else if (enzymeId === "ligase") {
			animateLigase(overlay, targetId, resolve);
		} else {
			resolve();
		}
	});
}

window.playAnimation = playAnimation;
