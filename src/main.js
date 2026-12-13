// App entry point: connect the page styles and interactive modules.
import "./style.css";
import { initNavigation } from "./modules/navigation.js";
import { initDnaExplorer } from "./modules/dnaExplorer.js";
import "./modules/cropSimulation.js";

initNavigation();
const dna = initDnaExplorer();

window.addEventListener("gmo:viewchange", (e) => {
  if (e.detail.view === "lab") requestAnimationFrame(() => dna.resize());
});
window.addEventListener("resize", () => dna.resize());

const traitOptions = [...document.querySelectorAll(".trait-option")];
const traitInfo = {
  resistance: { label: "Insect defense", color: "#f2a94a" },
  tolerance: { label: "Water saving", color: "#55c7b5" },
  nutrition: { label: "Extra nutrition", color: "#d779bd" },
};
// Keep the DNA marker, selected card, and crop model on the same feature.
function selectTrait(id) {
  const info = traitInfo[id];
  if (!info) return;
  dna.setTrait({ id, label: info.label, color: info.color });
  traitOptions.forEach((card) => {
    const isSelected = card.dataset.trait === id;
    card.setAttribute("aria-pressed", String(isSelected));
  });
  document.querySelector("#activeTrait").textContent = info.label;
  document.querySelector("#dna-trait-result").textContent =
    `${info.label} selected. The marker and crop score update together.`;
  window.dispatchEvent(
    new CustomEvent("gmo:trait-selected", { detail: { id } }),
  );
}
traitOptions.forEach((card) => {
  card.addEventListener("click", () => selectTrait(card.dataset.trait));
});

// Load the real-life maize example into the controls with one click.
document.querySelector("#try-maize-scenario").addEventListener("click", () => {
  document.querySelector("#crop").value = "maize";
  document.querySelector("#pest").value = 85;
  document.querySelector("#water").value = 65;
  document.querySelector("#eff").value = 70;
  selectTrait("resistance");
  ["crop", "pest", "water", "eff"].forEach((id) => {
    const control = document.querySelector(`#${id}`);
    control.dispatchEvent(new Event("input", { bubbles: true }));
  });
});
window.addEventListener("gmo:reset", () => selectTrait("resistance"));
selectTrait("resistance");

const exhibitButton = document.querySelector("#exhibit-toggle");
// Remember the large-screen presentation setting between visits.
function setExhibitionMode(enabled) {
  document.body.classList.toggle("exhibition-mode", enabled);
  exhibitButton.setAttribute("aria-pressed", String(enabled));
  exhibitButton.textContent = enabled ? "Exit exhibition mode" : "Exhibition mode";
  try {
    localStorage.setItem("gmo-exhibition-mode", String(enabled));
  } catch {
    // The mode still works for this visit if browser storage is unavailable.
  }
  requestAnimationFrame(() => dna.resize());
}
exhibitButton.addEventListener("click", async () => {
  const enabled = !document.body.classList.contains("exhibition-mode");
  setExhibitionMode(enabled);
  if (enabled && document.documentElement.requestFullscreen) {
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // The layout can still be used when the browser blocks full-screen mode.
    }
  } else if (!enabled && document.fullscreenElement) {
    try {
      await document.exitFullscreen();
    } catch {
      // Keep the exhibition layout usable if full-screen exit is unavailable.
    }
  }
});
document.addEventListener("fullscreenchange", () => {
  const modeIsActive = document.body.classList.contains("exhibition-mode");
  if (!document.fullscreenElement && modeIsActive) setExhibitionMode(false);
});
try {
  if (localStorage.getItem("gmo-exhibition-mode") === "true") setExhibitionMode(true);
} catch {
  // Exhibition mode remains available even when browser storage is disabled.
}
