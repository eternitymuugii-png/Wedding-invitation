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

    const pageBottom = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    autoScrollPosition = Math.min(pageBottom, autoScrollPosition + (scrollSpeed * elapsed) / 1000);
    // The frame loop supplies the smooth motion. A new browser animation each frame can stall it.
    window.scrollTo({ top: autoScrollPosition, behavior: "instant" });

    if (autoScrollPosition < pageBottom) {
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
    scheduleCarouselAutoplay();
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
const lightboxImage = document.querySelector("#lightboxImage");
const photoCards = [...document.querySelectorAll(".photo-card")];

const carousel = document.querySelector("#photoCarousel");
const carouselViewport = carousel.querySelector(".carousel-viewport");
const carouselTrack = carousel.querySelector(".carousel-track");
const carouselSlides = [...carousel.querySelectorAll(".carousel-slide")];
const carouselDots = [...carousel.querySelectorAll(".carousel-dots button")];
const carouselStatus = carousel.querySelector(".carousel-status");
const carouselAutoplay = carousel.querySelector(".carousel-autoplay");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const carouselDelay = 2000;
const degreesPerSlide = 360 / carouselSlides.length;
let autoplayEnabled = !reducedMotion.matches;
let autoplayTimer;
let carouselInView = false;
let mouseOverCarousel = false;
let currentSlide = 0;
let carouselRotation = 0;
let touchStartX = null;

function scheduleCarouselAutoplay() {
  window.clearTimeout(autoplayTimer);
  if (
    !autoplayEnabled || !carouselInView || document.hidden || lightbox.open ||
    !opening.classList.contains("hidden") || mouseOverCarousel || touchStartX !== null ||
    carousel.querySelector("button:not(.carousel-autoplay):focus-visible")
  ) return;

  autoplayTimer = window.setTimeout(() => showSlide(currentSlide - 1, false), carouselDelay);
}

function updateCarouselAutoplay() {
  carouselAutoplay.setAttribute("aria-label", autoplayEnabled
    ? "Зургийг автоматаар солихыг түр зогсоох"
    : "Зургийг автоматаар тоглуулах");
  carouselAutoplay.firstElementChild.textContent = autoplayEnabled ? "Ⅱ" : "▶";
  scheduleCarouselAutoplay();
}

function showSlide(index, announce = true) {
  const focusedPhoto = carousel.querySelector(".photo-card:focus");
  const slideCount = carouselSlides.length;
  const forwardSteps = (index - currentSlide + slideCount) % slideCount;
  const steps = forwardSteps > slideCount / 2 ? forwardSteps - slideCount : forwardSteps;
  // Keep the angle continuous so crossing between the first and last slides takes one step.
  carouselRotation -= steps * degreesPerSlide;
  currentSlide = (index + slideCount) % slideCount;
  carouselTrack.style.setProperty("--carousel-rotation", `${carouselRotation}deg`);

  carouselSlides[currentSlide].inert = false;
  carouselSlides[currentSlide].removeAttribute("aria-hidden");
  if (focusedPhoto && focusedPhoto !== photoCards[currentSlide]) {
    photoCards[currentSlide].focus({ preventScroll: true });
  }

  carouselSlides.forEach((slide, slideIndex) => {
    if (slideIndex === currentSlide) return;
    slide.setAttribute("aria-hidden", "true");
    slide.inert = true;
  });

  carouselDots.forEach((dot, dotIndex) => {
    if (dotIndex === currentSlide) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  if (announce) {
    carouselStatus.textContent = `${carouselSlides.length} зургийн ${currentSlide + 1}-р зураг`;
  }
  scheduleCarouselAutoplay();
}

carousel.querySelector(".carousel-previous").addEventListener("click", () => showSlide(currentSlide - 1));
carousel.querySelector(".carousel-next").addEventListener("click", () => showSlide(currentSlide + 1));
carouselDots.forEach((dot, index) => dot.addEventListener("click", () => showSlide(index)));

carousel.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showSlide(currentSlide - 1);
  }
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showSlide(currentSlide + 1);
  }
});

carouselViewport.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
  scheduleCarouselAutoplay();
}, { passive: true });

carouselViewport.addEventListener("touchend", (event) => {
  if (touchStartX === null) return;
  const swipeDistance = event.changedTouches[0].clientX - touchStartX;
  touchStartX = null;
  if (Math.abs(swipeDistance) >= 45) {
    showSlide(currentSlide + (swipeDistance < 0 ? 1 : -1));
  } else {
    scheduleCarouselAutoplay();
  }
}, { passive: true });

carouselViewport.addEventListener("touchcancel", () => {
  touchStartX = null;
  scheduleCarouselAutoplay();
});

carouselAutoplay.addEventListener("click", () => {
  autoplayEnabled = !autoplayEnabled;
  updateCarouselAutoplay();
});

carousel.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  mouseOverCarousel = true;
  scheduleCarouselAutoplay();
});

carousel.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return;
  mouseOverCarousel = false;
  scheduleCarouselAutoplay();
});

carousel.addEventListener("focusin", scheduleCarouselAutoplay);
carousel.addEventListener("focusout", () => queueMicrotask(scheduleCarouselAutoplay));
document.addEventListener("visibilitychange", scheduleCarouselAutoplay);
reducedMotion.addEventListener("change", (event) => {
  if (!event.matches) return;
  autoplayEnabled = false;
  updateCarouselAutoplay();
});

const carouselObserver = new IntersectionObserver(([entry]) => {
  carouselInView = entry.isIntersecting && entry.intersectionRatio >= 0.2;
  scheduleCarouselAutoplay();
}, { threshold: 0.2 });
carouselObserver.observe(carouselViewport);

showSlide(0, false);
carouselAutoplay.hidden = false;
updateCarouselAutoplay();

photoCards.forEach((photoCard) => {
  photoCard.addEventListener("click", () => {
    const image = photoCard.querySelector("img");
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
    scheduleCarouselAutoplay();
  });
});

document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("close", scheduleCarouselAutoplay);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
