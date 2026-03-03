"use strict";

// Central data registry for all enzymes used in the game.
// Each entry contains: id, display label, fill color, SVG shape type, and tooltip text.
// The "tip" field is used by the UI for palette card titles.
var ENZYME_DATA = {
	topoisomerase: { id: "topoisomerase", label: "Topoisomerase", color: "#9b59b6", shape: "ring",  tip: "Relieves supercoiling tension ahead of the replication fork" },
	helicase:     { id: "helicase",     label: "Helicase",        color: "#f4d03f", shape: "wedge",   tip: "Unwinds double helix at replication fork" },
	primase:      { id: "primase",      label: "Primase",         color: "#27ae60", shape: "rect",    tip: "Synthesizes RNA primer" },
	poliii:       { id: "poliii",       label: "Pol III",         color: "#2980b9", shape: "rrect",   tip: "Synthesizes new DNA strand 5' to 3'" },
	poli:         { id: "poli",         label: "Pol I",           color: "#0288d1", shape: "rrect",   tip: "Removes RNA primers and replaces them with DNA" },
	ligase:       { id: "ligase",       label: "Ligase",          color: "#e74c3c", shape: "diamond", tip: "Seals nicks in the sugar-phosphate backbone" }
};

//============================================

// Draws a triangle/arrow pointing to the right, centered in a 40x40 icon box.
function _drawWedgeShape(color) {
	return "<polygon points='6,8 6,32 36,20' fill='" + color + "' stroke='#333' stroke-width='1.5' />";
}

//============================================

// Draws a plain rectangle filling most of the 40x40 icon box.
function _drawRectShape(color) {
	return "<rect x='5' y='8' width='30' height='24' fill='" + color + "' stroke='#333' stroke-width='1.5' />";
}

//============================================

// Draws a rectangle with rounded corners.
function _drawRrectShape(color) {
	return "<rect x='5' y='8' width='30' height='24' rx='7' ry='7' fill='" + color + "' stroke='#333' stroke-width='1.5' />";
}

//============================================

// Draws a donut/ring shape: outer circle with white inner cutout.
function _drawRingShape(color) {
	var outer = "<circle cx='20' cy='20' r='16' fill='" + color + "' stroke='#333' stroke-width='1.5' />";
	var inner = "<circle cx='20' cy='20' r='8' fill='white' stroke='#333' stroke-width='1' />";
	return outer + inner;
}

//============================================

// Draws a diamond (rotated square) centered in the 40x40 icon box.
function _drawDiamondShape(color) {
	return "<rect x='10' y='10' width='20' height='20' rx='2' ry='2' fill='" + color + "' stroke='#333' stroke-width='1.5' transform='rotate(45,20,20)' />";
}

//============================================

// Dispatches to the correct shape-drawing helper based on the shape field.
function _buildShapeMarkup(shape, color) {
	if (shape === "wedge")   return _drawWedgeShape(color);
	if (shape === "rect")    return _drawRectShape(color);
	if (shape === "rrect")   return _drawRrectShape(color);
	if (shape === "diamond") return _drawDiamondShape(color);
	if (shape === "ring")    return _drawRingShape(color);
	// Fallback: plain rectangle
	return _drawRectShape(color);
}

//============================================

// Returns a complete inline SVG string for a 40x40 enzyme icon.
function enzymeSvgMarkup(enzymeId) {
	var data = ENZYME_DATA[enzymeId];
	if (!data) {
		return "";
	}

	var shapeMarkup = _buildShapeMarkup(data.shape, data.color);
	var svg = "<svg xmlns='http://www.w3.org/2000/svg'"
		+ " width='40' height='40'"
		+ " viewBox='0 0 40 40'>"
		+ shapeMarkup
		+ "</svg>";
	return svg;
}

window.ENZYME_DATA = ENZYME_DATA;
window.enzymeSvgMarkup = enzymeSvgMarkup;
