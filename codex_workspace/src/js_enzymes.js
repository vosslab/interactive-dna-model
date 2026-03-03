"use strict";

var ENZYME_DATA = {
  msh2: { id: "msh2", label: "MSH2-MSH6", color: "#70d6ff", shape: "sensor", tip: "Mismatch sensor complex" },
  exonuclease: { id: "exonuclease", label: "Exonuclease 1", color: "#ff8b7b", shape: "wedge", tip: "Excises damaged tract" },
  pol_delta: { id: "pol_delta", label: "Pol delta", color: "#4db8ff", shape: "capsule", tip: "Resynthesizes DNA" },
  glycosylase: { id: "glycosylase", label: "DNA Glycosylase", color: "#ffd166", shape: "rect", tip: "Removes modified base" },
  ape1: { id: "ape1", label: "APE1", color: "#ff6a88", shape: "wedge", tip: "Cuts AP site" },
  pol_beta: { id: "pol_beta", label: "Pol beta", color: "#4db8ff", shape: "capsule", tip: "Fills BER gap" },
  xpc: { id: "xpc", label: "XPC", color: "#b3f27f", shape: "sensor", tip: "NER damage recognition" },
  tfiih: { id: "tfiih", label: "TFIIH", color: "#ff8b7b", shape: "wedge", tip: "Local unwinding/incision prep" },
  mrn: { id: "mrn", label: "MRN Complex", color: "#f2a7ff", shape: "sensor", tip: "Double-strand break sensing" },
  rad51: { id: "rad51", label: "RAD51", color: "#83ffc9", shape: "ring", tip: "Homologous pairing" },
  ku70: { id: "ku70", label: "Ku70/80", color: "#ffd166", shape: "ring", tip: "NHEJ end capture" },
  dnapk: { id: "dnapk", label: "DNA-PKcs", color: "#ff8b7b", shape: "rect", tip: "NHEJ end processing" },
  pol_mu: { id: "pol_mu", label: "Pol mu", color: "#4db8ff", shape: "capsule", tip: "Gap fill in NHEJ" },
  ligase: { id: "ligase", label: "Ligase", color: "#2fdb8c", shape: "diamond", tip: "Final phosphodiester seal" },
  helicase: { id: "helicase", label: "Helicase", color: "#f4d03f", shape: "wedge", tip: "Replication fork opening" },
  primase: { id: "primase", label: "Primase", color: "#27ae60", shape: "rect", tip: "Primer synthesis" },
  poliii: { id: "poliii", label: "Pol III", color: "#2980b9", shape: "capsule", tip: "Replication polymerase" }
};

function enzymeShape(shape, color) {
  if (shape === "wedge") {
    return "<polygon points='6,6 35,20 6,34' fill='" + color + "' stroke='#07111c' stroke-width='1.5'></polygon>";
  }
  if (shape === "diamond") {
    return "<polygon points='20,4 36,20 20,36 4,20' fill='" + color + "' stroke='#07111c' stroke-width='1.5'></polygon>";
  }
  if (shape === "ring") {
    return "<circle cx='20' cy='20' r='13' fill='none' stroke='" + color + "' stroke-width='7'></circle>";
  }
  if (shape === "sensor") {
    return "<path d='M5 20 Q20 3 35 20 Q20 37 5 20' fill='" + color + "' stroke='#07111c' stroke-width='1.2'></path>";
  }
  if (shape === "capsule") {
    return "<rect x='5' y='11' width='30' height='18' rx='9' fill='" + color + "' stroke='#07111c' stroke-width='1.2'></rect>";
  }
  return "<rect x='7' y='7' width='26' height='26' rx='4' fill='" + color + "' stroke='#07111c' stroke-width='1.2'></rect>";
}

function enzymeSvgMarkup(enzymeId) {
  var data = ENZYME_DATA[enzymeId];
  if (!data) {
    return "";
  }
  var shapeMarkup = enzymeShape(data.shape, data.color);
  return "<svg class='enzyme-icon' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'>" + shapeMarkup + "</svg>";
}

window.ENZYME_DATA = ENZYME_DATA;
window.enzymeSvgMarkup = enzymeSvgMarkup;
