const stimuli = [
  { id: "S01", russian: "Нарастание", audio: "нарастание_2.wav" },
  { id: "S02", russian: "Гриб", audio: "гриб_2.wav" },
  { id: "S03", russian: "Индия", audio: "индия_1.wav" },
  { id: "S04", russian: "Глаз", audio: "глаз_1.wav" },
  { id: "S05", russian: "Враг", audio: "враг_2.wav" },
  { id: "S06", russian: "Рот", audio: "рот_1.wav" },
  { id: "S07", russian: "Лес", audio: "лес_1.wav" },
  { id: "S08", russian: "Повторяемый", audio: "повторяемый_1.wav" },
  { id: "S09", russian: "В институт", audio: "в_институт_1.wav" },
  { id: "S10", russian: "Код", audio: "код_2.wav" },
  { id: "S11", russian: "Об Игоре", audio: "об_игоре_2.wav" },
  { id: "S12", russian: "Суп", audio: "суп_2.wav" },
  { id: "S13", russian: "Лук", audio: "лук_2.wav" },
  { id: "S14", russian: "Игра", audio: "игра_1.wav" },
  { id: "S15", russian: "Род", audio: "род_1.wav" },
  { id: "S16", russian: "Словосочетание", audio: "словосочетание_2.wav" },
  { id: "S17", russian: "Луг", audio: "луг_2.wav" },
  { id: "S18", russian: "Игорь", audio: "игорь_1.wav" },
  { id: "S19", russian: "Сок", audio: "сок_2.wav" },
  { id: "S20", russian: "Уморительно", audio: "уморительно_2.wav" },
  { id: "S21", russian: "В Индии", audio: "в_индии_1.wav" },
  { id: "S22", russian: "Грипп", audio: "грипп_2.wav" },
  { id: "S23", russian: "Лез", audio: "лез_1.wav" },
  { id: "S24", russian: "В игре", audio: "в_игре_1.wav" },
  { id: "S25", russian: "Институт", audio: "институт_1.wav" },
  { id: "S26", russian: "Кот", audio: "кот_2.wav" },
  { id: "S27", russian: "Глас", audio: "глас_1.wav" },
  { id: "S28", russian: "Хлеб", audio: "хлеб_2.wav" }
];

const $ = (id) => document.getElementById(id);
const setup = $("setup-screen");
const runner = $("runner-screen");
const complete = $("complete-screen");
const audioRevision = "native-filenames-second-pass-shuffle-20261130-v4";
const instructions = {
  orthography: "Say the item aloud once at a natural pace, then select Next.",
  audio: "Press Play. After the recording finishes, repeat the item aloud once at a natural pace, then select Next."
};

const byId = (id) => stimuli.find((item) => item.id === id);

// First presentations use the requested list order. Second presentations are fixed,
// reproducible shuffles, and neither order label is displayed on the page.
const firstSet = [
  "S01", "S02", "S03", "S04", "S05", "S06", "S07",
  "S08", "S09", "S10", "S11", "S12", "S13", "S14"
].map(byId);
const firstSetSecondPresentation = [
  "S12", "S03", "S10", "S06", "S14", "S01", "S08",
  "S13", "S05", "S11", "S07", "S02", "S09", "S04"
].map(byId);
const secondSet = [
  "S15", "S16", "S17", "S18", "S19", "S20", "S21",
  "S22", "S23", "S24", "S25", "S26", "S27", "S28"
].map(byId);
const secondSetSecondPresentation = [
  "S24", "S17", "S26", "S21", "S28", "S16", "S23",
  "S19", "S25", "S15", "S22", "S18", "S20", "S27"
].map(byId);

let blocks = [];
let currentBlock = 0;
let currentTrial = 0;
let currentAudio = null;
let audioFinished = false;

function start() {
  blocks = [
    { part: 1, type: "orthography", items: [...firstSet] },
    { part: 2, type: "audio", items: [...firstSetSecondPresentation] },
    { part: 3, type: "audio", items: [...secondSet] },
    { part: 4, type: "orthography", items: [...secondSetSecondPresentation] }
  ];
  currentBlock = 0;
  currentTrial = 0;
  setup.classList.add("hidden");
  runner.classList.remove("hidden");
  renderTrial();
}

function current() {
  return blocks[currentBlock].items[currentTrial];
}

function stopAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

function setNextEnabled(enabled) {
  $("next-button").disabled = !enabled;
  $("next-button").setAttribute("aria-disabled", String(!enabled));
}

function renderTrial() {
  stopAudio();
  audioFinished = false;
  const block = blocks[currentBlock];
  const item = current();
  const type = block.type;
  $("stage-label").textContent = `Stage ${currentBlock + 1} of ${blocks.length}`;
  $("counter").textContent = `${currentTrial + 1} / ${block.items.length}`;
  $("progress-bar").style.width = `${((currentTrial + 1) / block.items.length) * 100}%`;
  $("instruction").textContent = instructions[type];
  $("prompt").textContent = item.russian;
  $("prompt").classList.toggle("hidden", type === "audio");
  $("audio-controls").classList.toggle("hidden", type !== "audio");
  $("audio-status").textContent = type === "audio" ? "Press Play to hear the item." : "";
  $("next-button").textContent = "Next";
  setNextEnabled(type !== "audio");
}

function next() {
  const block = blocks[currentBlock];
  if (block.type === "audio" && !audioFinished) return;
  if (currentTrial < block.items.length - 1) {
    currentTrial += 1;
    renderTrial();
    return;
  }
  if (currentBlock < blocks.length - 1) {
    currentBlock += 1;
    currentTrial = 0;
    renderTrial();
    return;
  }
  runner.classList.add("hidden");
  complete.classList.remove("hidden");
  $("completion-summary").textContent = "All items are complete.";
}

function playCurrentAudio() {
  const item = current();
  stopAudio();
  setNextEnabled(false);
  currentAudio = new Audio(`audio/${item.audio}?rev=${audioRevision}`);
  $("audio-status").textContent = "Loading recording…";
  currentAudio.addEventListener("canplay", () => {
    $("audio-status").textContent = "Playing. Repeat after it finishes.";
  }, { once: true });
  currentAudio.addEventListener("ended", () => {
    audioFinished = true;
    $("audio-status").textContent = "Now repeat the item aloud once, then select Next.";
    setNextEnabled(true);
  });
  currentAudio.addEventListener("error", () => {
    $("audio-status").textContent = `This recording could not be found: audio/${item.audio}`;
  }, { once: true });
  currentAudio.play().catch(() => {
    $("audio-status").textContent = "The recording could not play. Reload the page and try again.";
  });
}

$("begin-button").addEventListener("click", start);
$("next-button").addEventListener("click", next);
$("play-audio").addEventListener("click", playCurrentAudio);
$("restart-button").addEventListener("click", () => {
  complete.classList.add("hidden");
  setup.classList.remove("hidden");
});
