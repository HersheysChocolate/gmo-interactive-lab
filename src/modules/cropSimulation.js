// This is an educational example-score model, not a crop-yield prediction.
import Chart from "chart.js/auto";
const $ = (id) => document.getElementById(id);
const cropNames = {
  maize: "Maize",
  cotton: "Cotton",
  rice: "Rice",
};
let selectedTrait = "resistance";
const chart = new Chart($("chart"), {
  type: "bar",
  data: {
    labels: ["Without the trait", "With the trait"],
    datasets: [
      {
        data: [0, 0],
        backgroundColor: ["rgba(145,239,173,.25)", "rgba(145,239,173,.85)"],
        borderColor: ["#528c63", "#91efad"],
        borderWidth: 1,
        borderRadius: 8,
        maxBarThickness: 70,
      },
    ],
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#10251a",
        titleColor: "#dff7e5",
        bodyColor: "#dff7e5",
        borderColor: "#31553d",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#a4b8a8" },
        border: { color: "#294333" },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: "rgba(145,180,154,.12)" },
        ticks: { color: "#8fa694", stepSize: 25 },
        border: { display: false },
      },
    },
  },
});
// Adjust the baseline for the selected conditions, then apply the feature effect.
function calculate({ crop, trait, pest, water, effectiveness }) {
  const waterPenalty = (100 - water) * 0.42;
  const pestPenalty = crop === "rice" ? pest * 0.12 : pest * 0.35;
  const baseline = Math.max(5, Math.min(100, 100 - waterPenalty - pestPenalty));
  let benefit = 0;
  if (trait === "resistance") benefit = pest * 0.35 * (effectiveness / 100);
  if (trait === "tolerance") benefit = (100 - water) * 0.42 * (effectiveness / 100);
  if (trait === "nutrition") benefit = effectiveness * 0.35 * (water / 100) * (1 - pest / 200);
  const modified = Math.max(5, Math.min(100, baseline + benefit));
  return {
    baseline: Math.round(baseline),
    modified: Math.round(modified),
    difference: Math.round(modified - baseline),
  };
}
// Read the current controls before refreshing the score and explanation.
function readInput() {
  return {
    crop: $("crop").value,
    trait: selectedTrait,
    pest: +$("pest").value,
    water: +$("water").value,
    effectiveness: +$("eff").value,
  };
}
// Describe a possible benefit and a real limitation for the chosen feature.
function getTradeoffs({ trait, pest, water, effectiveness }) {
  if (trait === "resistance") {
    let benefit;
    if (pest < 20) {
      benefit = "Few insects in this example, so there is less damage for this feature to prevent.";
    } else if (effectiveness < 25) {
      benefit = "At this setting, the model shows only a small drop in insect damage.";
    } else {
      benefit = "It may protect against some caterpillars. The EPA says Bt maize can reduce some insecticide use.";
    }

    let caution;
    if (effectiveness === 0) {
      caution = "At zero, the model gives no protection. Pests can adapt to Bt; nearby non-Bt refuge crops and pest checks help slow this.";
    } else if (pest >= 70) {
      caution = "Pests can adapt to Bt. Non-Bt refuge crops and pest checks help slow this.";
    } else {
      caution = "Pests can adapt to Bt. Nearby non-Bt refuge crops and pest checks help slow this.";
    }
    return { benefit, caution };
  }

  if (trait === "tolerance") {
    let benefit;
    if (water < 35) {
      benefit = effectiveness < 30
        ? "Water is scarce, but the model shows little help at this trait-effect setting."
        : "Low water makes this feature matter more here. USDA found different drought responses among tested crop types.";
    } else if (effectiveness < 25) {
      benefit = "At this low setting, the model shows little help.";
    } else if (water > 70) {
      benefit = "Water is plentiful here, so there is less water stress for this feature to help with.";
    } else {
      benefit = "A water-saving feature may matter more as water becomes scarce; real results vary by crop and variety.";
    }

    let caution;
    if (effectiveness < 25) {
      caution = "At this setting, the model shows little help. Even drought-tolerant plants still need water.";
    } else if (water < 20) {
      caution = "Even drought-tolerant crops need water. Severe shortages can still limit growth.";
    } else {
      caution = "This feature cannot replace water. Results depend on crop type, soil, and season.";
    }
    return { benefit, caution };
  }

  let benefit;
  if (water < 25) {
    benefit = "Very low water lowers this feature's score effect here. Added-nutrient crops may help when people lack that nutrient and eat the crop.";
  } else if (pest > 75) {
    benefit = "High insect risk lowers this feature's score effect here. Added-nutrient crops may help people who eat them and lack that nutrient.";
  } else {
    benefit = "Added-nutrient staple crops may help when people lack that nutrient and eat the crop.";
  }

  const caution = effectiveness < 25
    ? "This low setting adds little to the made-up score. The score cannot tell us how much nutrient is in a real crop."
    : "The score is not a nutrient test. Real benefit depends on diet, absorption, and how much nutrient remains after cooking or storage.";
  return { benefit, caution };
}
// Update every result together whenever a control or feature changes.
function run() {
  const input = readInput();
  $("pestVal").textContent = input.pest + "%";
  $("waterVal").textContent = input.water + "%";
  $("effVal").textContent = input.effectiveness + "%";
  const r = calculate(input);
  const tradeoffs = getTradeoffs(input);
  $("tradeoffScenario").textContent = `For ${cropNames[input.crop]}`;
  $("tradeoffBenefit").textContent = tradeoffs.benefit;
  $("tradeoffCaution").textContent = tradeoffs.caution;
  $("baseMetric").textContent = r.baseline;
  $("modMetric").textContent = r.modified;
  $("diffMetric").textContent = "+" + r.difference;
  chart.data.datasets[0].data = [r.baseline, r.modified];
  chart.update();
  if (input.trait === "nutrition") {
    if (r.difference === 0) {
      $("resultTitle").textContent = "No change in this example";
      $("resultText").textContent = "The feature adds no points at this setting.";
    } else {
      $("resultTitle").textContent = `Example nutrition effect: +${r.difference} points`;
      $("resultText").textContent =
        "Water raises this example score and insect risk lowers it. The score does not measure real nutrients.";
    }
  } else if (r.difference === 0) {
    $("resultTitle").textContent = "No score change in this example";
    $("resultText").textContent = "These settings show no extra points for this feature.";
  } else {
    $("resultTitle").textContent = `The score rises by ${r.difference} points`;
    const effect = input.trait === "resistance" ? "insect damage" : "water stress";
    $("resultText").textContent =
      `In this made-up ${cropNames[input.crop]} example, the feature reduces some ${effect}. Real crops may respond differently.`;
  }
}
["crop", "pest", "water", "eff"].forEach((id) => $(id).addEventListener("input", run));
window.addEventListener("gmo:trait-selected", (event) => {
  if (["resistance", "tolerance", "nutrition"].includes(event.detail.id)) {
    selectedTrait = event.detail.id;
    run();
  }
});
window.addEventListener("gmo:reset", () => {
  selectedTrait = "resistance";
  $("crop").value = "maize";
  $("pest").value = 60;
  $("water").value = 70;
  $("eff").value = 65;
  run();
});
run();
