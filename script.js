const opening = document.querySelector("#opening");
const openButton = document.querySelector("#openInvitation");
const flowerConfetti = document.querySelector("#flowerConfetti");
const music = document.querySelector("#music");
const musicButton = document.querySelector("#musicButton");
const musicTip = document.querySelector("#musicTip");
const musicStartSeconds = 95;

let musicPlaying = false;
let autoScrollFrame;
let autoScrollLastTime;
let autoScrollController;
let autoScrollPosition;

function setMusicState(playing) {
  musicPlaying = playing;
  musicButton.classList.toggle("playing", playing);
  musicButton.setAttribute("aria-pressed", String(playing));
  musicButton.setAttribute("aria-label", playing ? "Хөгжмийг түр зогсоох" : "Хөгжим тоглуулах");
}

async function playMusic() {
  try {
    if (music.currentTime === 0) music.currentTime = musicStartSeconds;
    await music.play();
    setMusicState(true);
  } catch {
    setMusicState(false);
    musicTip.classList.add("visible");
    window.setTimeout(() => musicTip.classList.remove("visible"), 2600);
  }
}

function releaseFlowerConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const symbols = ["✿", "❀", "❁", "✦"];
  const colors = ["#36735d", "#79ab95", "#a5ceba", "#cce4d6", "#f3faf5", "#e6cdd0"];
  const origin = openButton.getBoundingClientRect();
  const originX = origin.left + origin.width / 2;
  const originY = origin.top + origin.height / 2;

  flowerConfetti.replaceChildren();
  for (let index = 0; index < 30; index += 1) {
    const piece = document.createElement("span");
    const angle = (Math.PI * 2 * index) / 30 + (Math.random() - 0.5) * 0.35;
    const distance = 170 + Math.random() * Math.min(window.innerWidth * 0.28, 390);

    piece.className = "confetti-piece";
    piece.textContent = symbols[index % symbols.length];
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    piece.style.color = colors[index % colors.length];
    piece.style.setProperty("--confetti-x", `${Math.cos(angle) * distance}px`);
    piece.style.setProperty("--confetti-y", `${Math.sin(angle) * distance - 65}px`);
    piece.style.setProperty("--confetti-rotation", `${180 + Math.random() * 540}deg`);
    piece.style.setProperty("--confetti-scale", String(0.75 + Math.random() * 0.75));
    piece.style.animationDelay = `${Math.random() * 120}ms`;
    flowerConfetti.append(piece);
  }
}

function stopAutoScroll() {
  if (autoScrollFrame) window.cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = undefined;
  autoScrollLastTime = undefined;
  autoScrollPosition = undefined;
  autoScrollController?.abort();
  autoScrollController = undefined;
}

function startAutoScroll() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  stopAutoScroll();
  autoScrollController = new AbortController();
  const { signal } = autoScrollController;
  const interactionEvents = ["wheel", "touchstart", "pointerdown"];
  interactionEvents.forEach((eventName) => {
    window.addEventListener(eventName, stopAutoScroll, { passive: true, signal });
  });
  window.addEventListener("keydown", stopAutoScroll, { signal });

  const scrollSpeed = 48;
  autoScrollPosition = window.scrollY;
  const scrollStep = (time) => {
    if (autoScrollLastTime === undefined) autoScrollLastTime = time;
    const elapsed = Math.min(time - autoScrollLastTime, 50);
    autoScrollLastTime = time;
    autoScrollPosition += (scrollSpeed * elapsed) / 1000;
    window.scrollTo(0, autoScrollPosition);

    const pageBottom = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY < pageBottom - 1) {
      autoScrollFrame = window.requestAnimationFrame(scrollStep);
    } else {
      stopAutoScroll();
    }
  };

  autoScrollFrame = window.requestAnimationFrame(scrollStep);
}

function openInvitation() {
  if (opening.classList.contains("is-opening")) return;

  openButton.disabled = true;
  opening.classList.add("is-opening");
  releaseFlowerConfetti();
  playMusic();

  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 950;
  window.setTimeout(() => {
    opening.classList.add("hidden");
    document.body.classList.add("opened");
    window.setTimeout(() => flowerConfetti.replaceChildren(), 500);
    window.setTimeout(startAutoScroll, 900);
  }, delay);
}

openButton.addEventListener("click", openInvitation);

if (new URLSearchParams(window.location.search).has("open")) {
  opening.classList.add("hidden");
  window.setTimeout(() => musicTip.classList.add("visible"), 700);
  window.setTimeout(() => musicTip.classList.remove("visible"), 3400);
}

musicButton.addEventListener("click", async () => {
  if (musicPlaying) {
    music.pause();
    setMusicState(false);
  } else {
    await playMusic();
  }
});

music.addEventListener("pause", () => setMusicState(false));
music.addEventListener("play", () => setMusicState(true));

const calendarGrid = document.querySelector("#calendarGrid");
const leadingBlanks = 1;
for (let index = 0; index < leadingBlanks; index += 1) {
  calendarGrid.append(document.createElement("span"));
}
for (let day = 1; day <= 31; day += 1) {
  const cell = document.createElement("span");
  cell.textContent = String(day);
  if (day === 16) {
    cell.className = "wedding-day";
    cell.setAttribute("aria-label", "Хуримын өдөр, арван хоёрдугаар сарын 16");
  }
  calendarGrid.append(cell);
}

const countdown = document.querySelector("#countdown");
const countdownDays = document.querySelector("#countdownDays");
const countdownHours = document.querySelector("#countdownHours");
const countdownMinutes = document.querySelector("#countdownMinutes");
const countdownSeconds = document.querySelector("#countdownSeconds");
const weddingTime = new Date("2026-12-16T17:00:00+08:00").getTime();
let countdownTimer;

function updateCountdown() {
  const remainingSeconds = Math.max(0, Math.floor((weddingTime - Date.now()) / 1000));
  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;

  countdownDays.textContent = String(days);
  countdownHours.textContent = String(hours).padStart(2, "0");
  countdownMinutes.textContent = String(minutes).padStart(2, "0");
  countdownSeconds.textContent = String(seconds).padStart(2, "0");
  countdown.setAttribute(
    "aria-label",
    `Хурим болоход ${days} өдөр ${hours} цаг ${minutes} минут ${seconds} секунд`,
  );

  if (remainingSeconds === 0) window.clearInterval(countdownTimer);
}

updateCountdown();
if (weddingTime > Date.now()) {
  countdownTimer = window.setInterval(updateCountdown, 1000);
}

const lightbox = document.querySelector("#lightbox");
const photoCard = document.querySelector(".photo-card");

photoCard.addEventListener("click", () => lightbox.showModal());

document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
