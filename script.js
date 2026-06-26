(function () {
  "use strict";

  const PROPOSAL_DATE = new Date("2025-06-01T00:00:00");
  const CRUSH_START = new Date("2024-01-01T00:00:00");
  const TYPING_MESSAGE =
    "I rehearsed this more than I'd like to admit. I'm not good with websites — I literally paid someone to help me — but saying this to you felt worth every shilling…";

  /* —— Floating hearts —— */
  const heartsLayer = document.getElementById("heartsLayer");
  const heartSymbols = ["♥", "💜", "✦", "♡"];

  function spawnHeart() {
    if (!heartsLayer) return;
    const el = document.createElement("span");
    el.className = "heart-float";
    el.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
    el.style.left = Math.random() * 100 + "%";
    el.style.fontSize = 0.8 + Math.random() * 1.4 + "rem";
    el.style.animationDuration = 6 + Math.random() * 8 + "s";
    heartsLayer.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }

  setInterval(spawnHeart, 700);

  /* —— Falling petals —— */
  const petalsLayer = document.getElementById("petalsLayer");

  function spawnPetal() {
    if (!petalsLayer) return;
    const el = document.createElement("div");
    el.className = "petal";
    el.style.left = Math.random() * 100 + "%";
    el.style.animationDuration = 8 + Math.random() * 6 + "s";
    el.style.animationDelay = Math.random() * 2 + "s";
    petalsLayer.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }

  setInterval(spawnPetal, 900);

  /* —— Photo love carousel —— */
  const CAROUSEL_INTERVAL = 5500;
  const CAPTIONS = [
    "The first time I looked a little too long.",
    "Cool without even trying.",
    "That smile I couldn't forget.",
    "Quiet confidence — my favourite version of you.",
    "Proud of you, even when you didn't know I was watching.",
    "The way you win without needing to show off.",
    "Dressed up, still effortlessly you.",
    "Every photo of you stayed in my head longer than it should.",
  ];

  const carousel = document.querySelector(".love-carousel");
  const photoSlides = document.querySelectorAll(".love-carousel__slide");
  const captionEl = document.getElementById("carouselCaption");
  const progressBar = document.getElementById("carouselProgress");
  const dotsContainer = document.getElementById("carouselDots");
  const carouselPrevBtn = document.getElementById("carouselPrev");
  const carouselNextBtn = document.getElementById("carouselNext");

  let currentIndex = 0;
  let progressTimer = null;
  let autoTimer = null;
  let progressStart = 0;
  let paused = false;
  let touchStartX = 0;

  if (photoSlides.length && dotsContainer) {
    photoSlides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "love-carousel__dot" + (i === 0 ? " is-active" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", "Photo " + (i + 1));
      dot.addEventListener("click", () => goToSlide(i, true));
      dotsContainer.appendChild(dot);
    });
  }

  const dots = () => document.querySelectorAll(".love-carousel__dot");

  function resetProgress() {
    if (!progressBar) return;
    progressBar.style.width = "0%";
    progressStart = Date.now();
    cancelAnimationFrame(progressTimer);
    if (paused) return;

    function tick() {
      const elapsed = Date.now() - progressStart;
      const pct = Math.min(100, (elapsed / CAROUSEL_INTERVAL) * 100);
      progressBar.style.width = pct + "%";
      if (pct < 100) progressTimer = requestAnimationFrame(tick);
    }

    progressTimer = requestAnimationFrame(tick);
  }

  function updateCaption(index) {
    if (!captionEl) return;
    captionEl.classList.add("is-fading");
    setTimeout(() => {
      captionEl.textContent = CAPTIONS[index] || "";
      captionEl.classList.remove("is-fading");
    }, 220);
  }

  function goToSlide(index, userTriggered) {
    if (!photoSlides.length || index === currentIndex) return;

    const prev = photoSlides[currentIndex];
    currentIndex = (index + photoSlides.length) % photoSlides.length;
    const next = photoSlides[currentIndex];

    prev.classList.remove("is-active");
    prev.classList.add("is-leaving");
    next.classList.add("is-active");

    const carouselFlash = document.getElementById("carouselFlash");
    if (carouselFlash) {
      carouselFlash.classList.remove("is-flashing");
      void carouselFlash.offsetWidth;
      carouselFlash.classList.add("is-flashing");
    }

    dots().forEach((d, i) => d.classList.toggle("is-active", i === currentIndex));
    updateCaption(currentIndex);
    resetProgress();

    setTimeout(() => prev.classList.remove("is-leaving"), 1200);

    if (userTriggered) restartAuto();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1, false);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1, false);
  }

  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(nextSlide, CAROUSEL_INTERVAL);
  }

  carouselPrevBtn?.addEventListener("click", () => {
    prevSlide();
    restartAuto();
  });

  carouselNextBtn?.addEventListener("click", () => {
    nextSlide();
    restartAuto();
  });

  carousel?.addEventListener("mouseenter", () => {
    paused = true;
    carousel.classList.add("is-paused");
    cancelAnimationFrame(progressTimer);
  });

  carousel?.addEventListener("mouseleave", () => {
    paused = false;
    carousel.classList.remove("is-paused");
    resetProgress();
  });

  const viewport = document.getElementById("photoCarousel");
  viewport?.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  viewport?.addEventListener(
    "touchend",
    (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) < 40) return;
      if (diff < 0) nextSlide();
      else prevSlide();
      restartAuto();
    },
    { passive: true }
  );

  if (photoSlides.length) {
    updateCaption(0);
    resetProgress();
    restartAuto();
  }

  /* —— Scroll reveal —— */
  const revealEls = document.querySelectorAll("[data-reveal]");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  /* —— Reasons carousel —— */
  const reasonSlides = document.querySelectorAll(".reasons__slide");
  const prevBtn = document.getElementById("prevReason");
  const nextBtn = document.getElementById("nextReason");
  const counter = document.getElementById("reasonCounter");
  let currentSlide = 0;

  function showSlide(index) {
    reasonSlides.forEach((s, i) => s.classList.toggle("active", i === index));
    if (counter) counter.textContent = index + 1 + " / " + reasonSlides.length;
  }

  prevBtn?.addEventListener("click", () => {
    currentSlide = (currentSlide - 1 + reasonSlides.length) % reasonSlides.length;
    showSlide(currentSlide);
  });

  nextBtn?.addEventListener("click", () => {
    currentSlide = (currentSlide + 1) % reasonSlides.length;
    showSlide(currentSlide);
  });

  setInterval(() => {
    currentSlide = (currentSlide + 1) % reasonSlides.length;
    showSlide(currentSlide);
  }, 4500);

  /* —— Love counter —— */
  function updateCounter() {
    const now = new Date();
    const daysEl = document.getElementById("daysCount");
    const hoursEl = document.getElementById("hoursCount");

    if (daysEl) {
      const days = Math.floor((now - CRUSH_START) / (1000 * 60 * 60 * 24));
      daysEl.textContent = days.toLocaleString();
    }

    if (hoursEl) {
      const hours = Math.floor((now - PROPOSAL_DATE) / (1000 * 60 * 60));
      hoursEl.textContent = Math.max(0, hours).toLocaleString();
    }
  }

  updateCounter();
  setInterval(updateCounter, 60000);

  /* —— Typing effect —— */
  const typingEl = document.getElementById("typingText");
  let charIndex = 0;
  let typingStarted = false;

  function typeChar() {
    if (!typingEl || charIndex >= TYPING_MESSAGE.length) return;
    typingEl.textContent += TYPING_MESSAGE.charAt(charIndex);
    charIndex += 1;
    setTimeout(typeChar, 38);
  }

  const typingObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !typingStarted) {
        typingStarted = true;
        typingEl.textContent = "";
        typeChar();
      }
    },
    { threshold: 0.5 }
  );

  if (typingEl) typingObserver.observe(typingEl);

  /* —— Proposal buttons —— */
  const yesBtn = document.getElementById("yesBtn");
  const maybeBtn = document.getElementById("maybeBtn");
  const yesResponse = document.getElementById("yesResponse");
  const confettiLayer = document.getElementById("confettiLayer");

  function burstConfetti() {
    if (!confettiLayer) return;
    const colors = ["#c77dff", "#e0aaff", "#7b2cbf", "#ffd6e7", "#faf8ff"];

    for (let i = 0; i < 120; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "%";
      piece.style.top = "-10px";
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = 2 + Math.random() * 2 + "s";
      piece.style.animationDelay = Math.random() * 0.5 + "s";
      confettiLayer.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  yesBtn?.addEventListener("click", () => {
    yesResponse?.classList.remove("hidden");
    burstConfetti();
    for (let i = 0; i < 20; i++) setTimeout(spawnHeart, i * 80);
    yesBtn.disabled = true;
    maybeBtn.disabled = true;
    yesBtn.textContent = "That says everything ♥";
  });

  let maybeClicks = 0;
  const maybeTexts = [
    "Give me a moment…",
    "Okay… I'm in.",
    "You make it hard to pretend.",
    "Fine. Me too.",
  ];

  maybeBtn?.addEventListener("click", () => {
    maybeClicks += 1;
    if (maybeClicks >= maybeTexts.length - 1) {
      maybeBtn.textContent = maybeTexts[maybeTexts.length - 1];
      yesResponse?.classList.remove("hidden");
      burstConfetti();
      maybeBtn.disabled = true;
      yesBtn.disabled = true;
    } else {
      maybeBtn.textContent = maybeTexts[maybeClicks];
      maybeBtn.style.transform = `scale(${1 - maybeClicks * 0.08})`;
    }
  });

  /* —— I Found the Love (YouTube) —— */
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const musicCurtain = document.getElementById("musicCurtain");
  const SONG_TITLE = "I Found the Love";
  const YT_VIDEO_ID = "cNGjD0VG4R8";
  let ytPlayer = null;
  let ytReady = false;
  let musicUnlocked = false;

  function hideCurtain() {
    musicCurtain?.classList.add("is-hidden");
  }

  function showCurtain() {
    musicCurtain?.classList.remove("is-hidden");
  }

  function setMusicUi(playing) {
    musicToggle?.classList.toggle("playing", playing);
    if (musicLabel) {
      musicLabel.textContent = playing ? "Pause · " + SONG_TITLE : SONG_TITLE;
    }
    if (playing) hideCurtain();
  }

  function startYtPlayback(unmute) {
    if (!ytReady || !ytPlayer) return;
    try {
      if (unmute) ytPlayer.unMute();
      ytPlayer.setVolume(80);
      ytPlayer.playVideo();
      setMusicUi(true);
      musicToggle?.classList.remove("needs-tap");
    } catch (_) {
      showCurtain();
    }
  }

  function pauseYt() {
    if (!ytReady || !ytPlayer) return;
    ytPlayer.pauseVideo();
    setMusicUi(false);
    if (musicLabel) musicLabel.textContent = SONG_TITLE;
  }

  function unlockMusic() {
    if (musicUnlocked) return;
    musicUnlocked = true;
    startYtPlayback(true);
    hideCurtain();
  }

  window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player("ytPlayerWrap", {
      height: "0",
      width: "0",
      videoId: YT_VIDEO_ID,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: YT_VIDEO_ID,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: function (event) {
          ytReady = true;
          event.target.mute();
          event.target.playVideo();
          setMusicUi(true);
          showCurtain();
          if (musicLabel) musicLabel.textContent = "Tap anywhere · " + SONG_TITLE;
          musicToggle?.classList.add("needs-tap");
        },
        onStateChange: function (event) {
          if (event.data === YT.PlayerState.PLAYING) {
            setMusicUi(true);
          }
        },
      },
    });
  };

  musicToggle?.addEventListener("click", () => {
    musicUnlocked = true;
    if (!ytReady || !ytPlayer) return;
    const state = ytPlayer.getPlayerState();
    if (state === YT.PlayerState.PLAYING) {
      pauseYt();
    } else {
      startYtPlayback(true);
    }
  });

  musicCurtain?.addEventListener("click", unlockMusic);

  ["click", "touchstart", "keydown", "scroll"].forEach((eventName) => {
    document.addEventListener(eventName, unlockMusic, { once: true, passive: true });
  });

  setTimeout(hideCurtain, 5000);

  /* —— Cursor sparkle trail on proposal section —— */
  const proposal = document.getElementById("proposal");
  proposal?.addEventListener("mousemove", (e) => {
    if (Math.random() > 0.85) {
      const spark = document.createElement("span");
      spark.textContent = "✦";
      spark.style.cssText =
        "position:fixed;pointer-events:none;z-index:998;color:#e0aaff;font-size:12px;" +
        "left:" +
        e.clientX +
        "px;top:" +
        e.clientY +
        "px;animation:fadeIn 0.8s ease forwards;";
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 800);
    }
  });
})();
