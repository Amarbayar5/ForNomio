/* ============================================================
   Little for you — interactions
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;
  const main = $("#main");

  const fmt = (value) => {
    if (!Number.isFinite(value) || value < 0) return "0:00";
    const mins = Math.floor(value / 60);
    const secs = Math.floor(value % 60);
    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  /* ------------------------------------------------------------
     Night skies
     ------------------------------------------------------------ */
  function makeSky(target, count) {
    if (!target) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement("span");
      const size = (0.6 + Math.random() * 1.9).toFixed(2);
      star.className = "star";
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.opacity = (0.2 + Math.random() * 0.55).toFixed(2);
      star.style.setProperty("--twinkle", `${(3 + Math.random() * 4.5).toFixed(1)}s`);
      star.style.setProperty("--tw", `${(-Math.random() * 7).toFixed(1)}s`);
      frag.appendChild(star);
    }
    target.appendChild(frag);
  }

  function addMeteor(target, top, left, delay) {
    if (!target || reducedMotion) return;
    const meteor = document.createElement("span");
    meteor.className = "meteor";
    meteor.style.top = `${top}%`;
    meteor.style.left = `${left}%`;
    meteor.style.setProperty("--md", `${delay}s`);
    target.appendChild(meteor);
  }

  makeSky($("#lockSky"), 90);
  makeSky($("#introSky"), 65);
  makeSky($("#finaleSky"), 80);
  addMeteor($("#introSky"), 18, 78, 5);
  addMeteor($("#introSky"), 42, 92, 11);
  addMeteor($("#finaleSky"), 12, 84, 7);

  /* ------------------------------------------------------------
     Ambient music (generated, no external audio)
     ------------------------------------------------------------ */
  const ambient = (() => {
    let ctx = null;
    let master = null;
    let filter = null;
    let pluckBus = null;
    let timer = null;
    let started = false;
    let enabled = true;
    let ducked = false;

    const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const patterns = [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [0, 3, 5],
      [4, 6, 1],
      [2, 5, 7],
    ];

    function supported() {
      return Boolean(window.AudioContext || window.webkitAudioContext);
    }

    function pluck(freq, when, velocity = 1) {
      if (!ctx || !pluckBus) return;
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const gain2 = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;
      osc.detune.value = (Math.random() - 0.5) * 5;
      osc2.type = "triangle";
      osc2.frequency.value = freq * 2;
      osc2.detune.value = (Math.random() - 0.5) * 4;

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(0.105 * velocity, when + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 4.4);

      gain2.gain.setValueAtTime(0.0001, when);
      gain2.gain.linearRampToValueAtTime(0.016 * velocity, when + 0.015);
      gain2.gain.exponentialRampToValueAtTime(0.0001, when + 2.6);

      osc.connect(gain);
      osc2.connect(gain2);
      gain.connect(pluckBus);
      gain2.connect(pluckBus);

      osc.start(when);
      osc2.start(when);
      osc.stop(when + 4.5);
      osc2.stop(when + 2.7);
    }

    function schedule() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!ctx) return;
        if (!document.hidden) {
          const now = ctx.currentTime + 0.08;
          const pattern = patterns[Math.floor(Math.random() * patterns.length)];
          const extra = Math.random() < 0.34 ? 1 : 0;
          pluck(notes[pattern[0]], now, 0.85);
          if (extra) pluck(notes[pattern[1]], now + 0.62, 0.55);
          if (Math.random() < 0.22) pluck(notes[pattern[2]], now + 1.3, 0.35);
        }
        schedule();
      }, 2900 + Math.random() * 3200);
    }

    function ensure() {
      if (ctx || !supported()) return ctx;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtor();

      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1250;
      filter.Q.value = 0.45;
      filter.connect(master);

      const delay = ctx.createDelay(1.2);
      delay.delayTime.value = 0.46;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.29;
      delay.connect(feedback);
      feedback.connect(delay);
      const wet = ctx.createGain();
      wet.gain.value = 0.3;
      delay.connect(wet);
      wet.connect(filter);

      const padGain = ctx.createGain();
      padGain.gain.value = 0.016;
      padGain.connect(filter);

      [130.81, 196.0, 261.63].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = (index - 1) * 4;
        gain.gain.value = index === 0 ? 0.55 : 0.2;
        osc.connect(gain);
        gain.connect(padGain);
        osc.start();
      });

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.055;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      pluckBus = ctx.createGain();
      pluckBus.gain.value = 0.9;
      pluckBus.connect(filter);
      pluckBus.connect(delay);

      started = true;
      schedule();
      return ctx;
    }

    function applyGain() {
      if (!ctx || !master) return;
      const target = !enabled ? 0.0001 : ducked ? 0.13 : 0.52;
      master.gain.setTargetAtTime(target, ctx.currentTime, 0.65);
    }

    function resume() {
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    }

    function prime() {
      ensure();
      resume();
    }

    function start() {
      ensure();
      if (!ctx) return;
      resume();
      applyGain();
    }

    function toggle() {
      ensure();
      enabled = !enabled;
      resume();
      applyGain();
      return enabled;
    }

    function setDucked(value) {
      ducked = Boolean(value);
      applyGain();
    }

    function chime() {
      ensure();
      if (!ctx || !enabled) return;
      resume();
      const now = ctx.currentTime + 0.06;
      pluck(523.25, now, 0.9);
      pluck(659.25, now + 0.19, 0.68);
      pluck(783.99, now + 0.38, 0.42);
    }

    function suspend() {
      if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    }

    function resumeIfEnabled() {
      if (enabled) {
        resume();
        applyGain();
      }
    }

    return { ensure, prime, start, toggle, setDucked, chime, suspend, resumeIfEnabled, supported, get started() { return started; } };
  })();

  function syncDuck() {
    const filmPlaying = $$(".film").some((film) => film.classList.contains("is-playing"));
    const voicePlaying = $(".player")?.classList.contains("is-playing");
    ambient.setDucked(Boolean(filmPlaying || voicePlaying));
  }

  /* ------------------------------------------------------------
     Passcode
     ------------------------------------------------------------ */
  const CODE = "1111";
  const lockCard = $(".lock__card");
  const lockMsg = $("#lockMsg");
  const dots = $$("#lockDots span");
  const keypad = $("#keypad");
  const defaultMsg = "4 оронтой кодоо оруулаарай 🤍";
  let entered = "";
  let unlocked = false;

  function paintDots() {
    dots.forEach((dot, index) => dot.classList.toggle("filled", index < entered.length));
  }

  function resetLockMessage() {
    lockMsg.textContent = defaultMsg;
    lockMsg.classList.remove("error", "ok");
  }

  function unlock() {
    unlocked = true;
    lockMsg.textContent = "Зөв 🤍 Тавтай морил, Номио.";
    lockMsg.classList.add("ok");
    dots.forEach((dot) => dot.classList.add("filled"));

    window.setTimeout(() => {
      body.classList.remove("is-locked");
      body.classList.add("is-unlocked");
      main.setAttribute("aria-hidden", "false");
      main.inert = false;
      window.scrollTo(0, 0);
      ambient.start();
      ambient.chime();
      startReveals();
      window.setTimeout(() => {
        const intro = $(".intro");
        if (intro) intro.classList.add("is-live");
      }, 300);
    }, 420);
  }

  function checkCode() {
    if (entered === CODE) {
      unlock();
      return;
    }
    lockMsg.textContent = "Тийм биш юм шиг... дахин оролдоорой 🤍";
    lockMsg.classList.add("error");
    lockCard.classList.add("shake");
    window.setTimeout(() => {
      entered = "";
      paintDots();
      lockCard.classList.remove("shake");
      resetLockMessage();
    }, 700);
  }

  function pressKey(key) {
    if (unlocked) return;
    ambient.prime();
    if (key === "back") {
      entered = entered.slice(0, -1);
      paintDots();
      resetLockMessage();
      return;
    }
    if (!/^\d$/.test(key) || entered.length >= 4) return;
    entered += key;
    paintDots();
    resetLockMessage();
    if (entered.length === 4) window.setTimeout(checkCode, 200);
  }

  keypad?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-key]");
    if (!button) return;
    pressKey(button.dataset.key);
  });

  document.addEventListener("keydown", (event) => {
    if (!body.classList.contains("is-locked")) return;
    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      pressKey(event.key);
    } else if (event.key === "Backspace") {
      event.preventDefault();
      pressKey("back");
    }
  });

  paintDots();
  main.inert = true;

  /* ------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------ */
  let revealStarted = false;
  let revealObserver = null;

  function startReveals() {
    if (revealStarted) return;
    revealStarted = true;
    const elements = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("in"));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );
    elements.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------
     Photos
     ------------------------------------------------------------ */
  const PHOTOS = [
    { f: "1391.jpg", w: 1400, h: 1050, c: "Намрын навчис, чиний инээд — хоёулаа миний дуртай." },
    { f: "1548.jpg", w: 720, h: 1080, c: "Энэ мөчийг хэдэн зуун удаа харсан ч дахин хармаар байдаг." },
    { f: "1960.jpg", w: 1400, h: 1050, c: "Чиний хажууд байхад камер ч гэсэн инээмсэглэдэг юм шиг." },
    { f: "1389.jpg", w: 933, h: 1400, c: "Фото зураг авах бүрт чи миний хажууд байдаг." },
    { f: "1439.jpg", w: 590, h: 885, c: "Хар цагаан ч гэсэн бидний өнгө үргэлж дулаахан." },
    { f: "2092.jpg", w: 843, h: 1124, c: "Энгийн нэг өдөр, гэхдээ миний хувьд онцгой." },
    { f: "2438.jpg", w: 843, h: 1124, c: "Инээдээ нууж чаддаггүй нь чиний хамгийн хөөрхөн тал." },
    { f: "2963.jpg", w: 843, h: 1124, c: "Чи байхад бүх зүйл илүү зөөлөн санагддаг." },
    { f: "2982.jpg", w: 843, h: 1124, c: "Хамтдаа байх жижигхэн мөчүүд л хамгийн үнэтэй нь." },
    { f: "3275.jpg", w: 843, h: 1124, c: "Хүйтэн өдөр ч чиний дэргэд дулаахан." },
    { f: "3278.jpg", w: 1080, h: 810, c: "Чамайг тэвэрч байхдаа цаг зогсоосой гэж боддог." },
    { f: "3281.jpg", w: 1080, h: 720, c: "Биднийг хамт харах бүрт зүрх өөрөө инээмсэглэдэг." },
    { f: "3286.jpg", w: 1080, h: 810, c: "Кафе, кофе, чи — миний дуртай гурван зүйл." },
    { f: "3541.jpg", w: 843, h: 1124, c: "Ижил малгай, ижил инээд, нэг л зүрх." },
    { f: "3542.jpg", w: 843, h: 1124, c: "Чамтай хаашаа ч явсан гэр шиг санагддаг." },
    { f: "3842.jpg", w: 1050, h: 1400, c: "Чамайг үнсэх бүрт дэлхий бага зэрэг чимээгүй болдог." },
    { f: "3906.jpg", w: 1080, h: 810, c: "Хайр гэдэг үг чамтай байх үед л бүрэн утгатай болдог." },
    { f: "3909.jpg", w: 1080, h: 810, c: "Хоёулаа тэнэглэж байсан ч энэ миний хамгийн дуртай зураг." },
    { f: "3924.jpg", w: 1050, h: 1400, c: "Чиний нүд рүү харах бүрт дахин дурладаг." },
    { f: "4047.jpg", w: 843, h: 1124, c: "Чиний инээд миний өдрийн хамгийн сайхан мэдээ." },
    { f: "4057.jpg", w: 1050, h: 1400, c: "Шөнийн хот, чи, би — өөр юу ч хэрэггүй." },
    { f: "4201.jpg", w: 1080, h: 810, c: "Хамтдаа хүйтэнд чичирсэн ч зүрх дулаахан байсан." },
    { f: "4293.jpg", w: 720, h: 1080, c: "Бидний жижигхэн адал явдал бүр том дурсамж болдог." },
    { f: "4299.jpg", w: 720, h: 1080, c: "Цасан дунд ч чамайг амархан олчихдог." },
    { f: "4389.jpg", w: 843, h: 1124, c: "Чамтай байх нь миний хамгийн энгийн бөгөөд хамгийн сайхан зуршил." },
    { f: "4395.jpg", w: 1080, h: 810, c: "Хамтдаа өнгөрүүлсэн энгийн үдэш хүртэл надад баяр баясгалан." },
    { f: "629d6580-7018-470a-a63b-c4691071b9ba.jpg", w: 843, h: 1124, c: "Өвлийн хүйтэн салхи ч чиний инээмсэглэлийг хулгайлж чадахгүй." },
    { f: "634713e0-1502-46a0-9445-4cb045b6262a-1_all_1871.jpg", w: 1400, h: 1050, c: "Чамайг харах бүрт \"ямар азтай юм бэ\" гэж боддог." },
    { f: "7dc86fff-b616-456c-8d18-59116cc9a9eb.jpg", w: 1080, h: 810, c: "Чиний гаргасан жижигхэн гэнэтийн зүйл бүр миний зүрхэнд үлддэг." },
  ];

  function makePolaroid(photo, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "polaroid reveal";
    button.dataset.index = String(index);
    button.style.setProperty("--delay", `${(index % 4) * 0.07}s`);
    button.setAttribute("aria-label", `Зургийг томоор үзэх: ${photo.c}`);

    const photoWrap = document.createElement("span");
    photoWrap.className = "polaroid__photo";

    const img = document.createElement("img");
    img.src = `assets/img/${photo.f}`;
    img.alt = photo.c;
    img.width = photo.w;
    img.height = photo.h;
    img.loading = "lazy";
    img.decoding = "async";
    img.draggable = false;
    photoWrap.appendChild(img);

    const caption = document.createElement("span");
    caption.className = "polaroid__caption";
    caption.textContent = photo.c;

    button.append(photoWrap, caption);
    return button;
  }

  function renderGallery() {
    const galleryA = $("#galleryA");
    const galleryB = $("#galleryB");
    if (!galleryA || !galleryB) return;
    PHOTOS.forEach((photo, index) => {
      const card = makePolaroid(photo, index);
      (index < 12 ? galleryA : galleryB).appendChild(card);
    });
  }

  renderGallery();

  /* ------------------------------------------------------------
     Photo lightbox
     ------------------------------------------------------------ */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxCount = $("#lightboxCount");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  let lightboxIndex = 0;
  let lightboxOpen = false;
  let lastLightboxFocus = null;
  let touchStartX = 0;
  let touchStartY = 0;

  let pageLocked = false;
  let savedScrollY = 0;

  function lockPage() {
    if (pageLocked) return;
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    body.style.top = `-${savedScrollY}px`;
    body.classList.add("scroll-locked");
    pageLocked = true;
    main.inert = true;
  }

  function unlockPage() {
    if (!pageLocked) return;
    body.classList.remove("scroll-locked");
    body.style.top = "";
    pageLocked = false;
    main.inert = false;
    window.requestAnimationFrame(() => window.scrollTo(0, savedScrollY));
  }

  function updateLightbox() {
    const photo = PHOTOS[lightboxIndex];
    if (!photo) return;
    lightboxImg.src = `assets/img/${photo.f}`;
    lightboxImg.alt = photo.c;
    lightboxCaption.textContent = photo.c;
    lightboxCount.textContent = `${lightboxIndex + 1} / ${PHOTOS.length}`;
    lightboxImg.style.animation = "none";
    void lightboxImg.offsetWidth;
    lightboxImg.style.animation = "";
  }

  function openLightbox(index) {
    lightboxIndex = (index + PHOTOS.length) % PHOTOS.length;
    lastLightboxFocus = document.activeElement;
    if (!lightboxOpen) {
      lightbox.hidden = false;
      lockPage();
      window.requestAnimationFrame(() => lightbox.classList.add("is-open"));
      lightboxOpen = true;
    }
    updateLightbox();
    window.setTimeout(() => lightboxClose.focus({ preventScroll: true }), 80);
  }

  function closeLightbox() {
    if (!lightboxOpen) return;
    lightboxOpen = false;
    lightbox.classList.remove("is-open");
    unlockPage();
    window.setTimeout(() => {
      if (!lightboxOpen) lightbox.hidden = true;
    }, 350);
    if (lastLightboxFocus && document.contains(lastLightboxFocus)) {
      lastLightboxFocus.focus({ preventScroll: true });
    }
  }

  function stepLightbox(direction) {
    lightboxIndex = (lightboxIndex + direction + PHOTOS.length) % PHOTOS.length;
    updateLightbox();
  }

  document.addEventListener("click", (event) => {
    const card = event.target.closest(".polaroid");
    if (card) openLightbox(Number(card.dataset.index));
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  lightboxNext?.addEventListener("click", () => stepLightbox(1));
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );
  lightbox?.addEventListener(
    "touchend",
    (event) => {
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        stepLightbox(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------
     Letter
     ------------------------------------------------------------ */
  const letterOverlay = $("#letterOverlay");
  const openLetterBtn = $("#openLetter");
  const closeLetterTop = $("#closeLetterTop");
  const closeLetterBtn = $("#closeLetter");
  const letterAfter = $("#letterAfter");
  let letterOpen = false;
  let letterOpening = false;
  let lastLetterFocus = null;

  function openLetter() {
    if (letterOpen) return;
    letterOpen = true;
    lastLetterFocus = document.activeElement;
    letterOverlay.hidden = false;
    letterOverlay.scrollTop = 0;
    lockPage();
    window.requestAnimationFrame(() => letterOverlay.classList.add("is-open"));
    window.setTimeout(() => closeLetterTop.focus({ preventScroll: true }), 360);
  }

  function closeLetter() {
    if (!letterOpen) return;
    letterOpen = false;
    letterOverlay.classList.remove("is-open");
    openLetterBtn?.classList.remove("is-opening");
    unlockPage();
    letterAfter?.classList.add("is-visible");
    window.setTimeout(() => {
      if (!letterOpen) letterOverlay.hidden = true;
    }, 600);
    if (lastLetterFocus && document.contains(lastLetterFocus)) {
      window.setTimeout(() => lastLetterFocus.focus({ preventScroll: true }), 620);
    }
  }

  openLetterBtn?.addEventListener("click", () => {
    if (letterOpen || letterOpening) return;
    letterOpening = true;
    openLetterBtn.classList.add("is-opening");
    window.setTimeout(() => {
      openLetter();
      letterOpening = false;
    }, 520);
  });

  closeLetterTop?.addEventListener("click", closeLetter);
  closeLetterBtn?.addEventListener("click", closeLetter);
  $("[data-close-letter]")?.addEventListener("click", closeLetter);
  $("#letterAgain")?.addEventListener("click", openLetter);

  /* ------------------------------------------------------------
     Films
     ------------------------------------------------------------ */
  const films = $$(".film");
  const filmObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              const video = $("video", entry.target);
              if (video && !video.paused) video.pause();
            }
          });
        },
        { threshold: 0.14 }
      )
    : null;

  films.forEach((film) => {
    const video = $("video", film);
    const screen = $(".film__screen", film);
    const playButton = $(".film__play", film);
    const toggleButton = $(".film__toggle", film);
    const seek = $(".film__seek", film);
    const time = $(".film__time", film);
    const muteButton = $(".film__mute", film);
    const fullButton = $(".film__full", film);
    const durationLabel = $(".film__dur", film);

    if (!video || !screen) return;

    const toggle = () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    playButton?.addEventListener("click", toggle);
    toggleButton?.addEventListener("click", toggle);
    screen.addEventListener("click", (event) => {
      if (event.target.closest("button") || event.target.closest("input")) return;
      toggle();
    });

    video.addEventListener("play", () => {
      films.forEach((other) => {
        if (other !== film) {
          const otherVideo = $("video", other);
          if (otherVideo && !otherVideo.paused) otherVideo.pause();
        }
      });
      film.classList.add("is-playing");
      syncDuck();
    });

    video.addEventListener("pause", () => {
      film.classList.remove("is-playing");
      syncDuck();
    });

    video.addEventListener("ended", () => {
      film.classList.remove("is-playing");
      video.currentTime = 0;
      if (seek) seek.value = "0";
      if (time) time.textContent = "0:00";
      syncDuck();
    });

    video.addEventListener("loadedmetadata", () => {
      if (durationLabel && Number.isFinite(video.duration)) {
        durationLabel.textContent = fmt(video.duration);
      }
      if (time) time.textContent = fmt(video.currentTime);
    });

    video.addEventListener("timeupdate", () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      if (seek) seek.value = String((video.currentTime / video.duration) * 100);
      if (time) time.textContent = fmt(video.currentTime);
    });

    seek?.addEventListener("input", () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      video.currentTime = (Number(seek.value) / 100) * video.duration;
    });

    muteButton?.addEventListener("click", () => {
      video.muted = !video.muted;
      film.classList.toggle("is-muted", video.muted);
      muteButton.setAttribute("aria-label", video.muted ? "Дуу асаах" : "Дуу хаах");
    });

    fullButton?.addEventListener("click", () => {
      if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      } else if (screen.requestFullscreen) {
        screen.requestFullscreen().catch(() => {});
      }
    });

    filmObserver?.observe(film);
  });

  /* ------------------------------------------------------------
     Voice note
     ------------------------------------------------------------ */
  const voice = $("#voiceAudio");
  const player = $(".player");
  const record = $("#record");
  const waveform = $("#waveform");
  const voiceToggle = $("#voiceToggle");
  const voiceTime = $("#voiceTime");
  const voiceDur = $("#voiceDur");
  const voiceProgress = $("#voiceProgress");
  const voiceBars = [];

  let seed = 19;
  function rand() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }

  if (waveform) {
    for (let i = 0; i < 56; i += 1) {
      const bar = document.createElement("span");
      const height = 15 + Math.round(rand() * 76);
      bar.style.setProperty("--h", `${height}%`);
      waveform.appendChild(bar);
      voiceBars.push(bar);
    }
  }

  function updateVoiceUI() {
    if (!voice) return;
    const duration = Number.isFinite(voice.duration) ? voice.duration : 0;
    const current = Number.isFinite(voice.currentTime) ? voice.currentTime : 0;
    const progress = duration > 0 ? Math.min(1, current / duration) : 0;
    const active = Math.round(progress * voiceBars.length);

    voiceBars.forEach((bar, index) => bar.classList.toggle("on", index < active));
    if (voiceProgress) voiceProgress.style.width = `${progress * 100}%`;
    if (voiceTime) voiceTime.textContent = `${fmt(current)} / ${fmt(duration)}`;
  }

  function syncVoiceMeta() {
    if (!voice) return;
    if (Number.isFinite(voice.duration) && voice.duration > 0) {
      if (voiceDur) voiceDur.textContent = fmt(voice.duration);
      updateVoiceUI();
    }
  }

  voice?.addEventListener("loadedmetadata", syncVoiceMeta);
  voice?.addEventListener("durationchange", syncVoiceMeta);

  if (voice && voice.readyState >= 1) syncVoiceMeta();

  voice?.addEventListener("play", () => {
    player?.classList.add("is-playing");
    record?.classList.add("is-playing");
    $$(".film video").forEach((video) => {
      if (!video.paused) video.pause();
    });
    syncDuck();
  });

  voice?.addEventListener("pause", () => {
    player?.classList.remove("is-playing");
    record?.classList.remove("is-playing");
    syncDuck();
  });

  voice?.addEventListener("ended", () => {
    player?.classList.remove("is-playing");
    record?.classList.remove("is-playing");
    voice.currentTime = 0;
    updateVoiceUI();
    syncDuck();
  });

  voice?.addEventListener("timeupdate", updateVoiceUI);

  voiceToggle?.addEventListener("click", () => {
    if (!voice) return;
    if (voice.paused) {
      voice.play().catch(() => {});
    } else {
      voice.pause();
    }
  });

  function seekVoice(clientX, element) {
    if (!voice || !Number.isFinite(voice.duration) || voice.duration <= 0) return;
    const rect = element.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    voice.currentTime = ratio * voice.duration;
    updateVoiceUI();
  }

  waveform?.addEventListener("click", (event) => seekVoice(event.clientX, waveform));
  voiceProgress?.addEventListener("click", (event) => seekVoice(event.clientX, voiceProgress));

  /* ------------------------------------------------------------
     Ambient sound button
     ------------------------------------------------------------ */
  const soundBtn = $("#soundBtn");
  if (!ambient.supported() && soundBtn) {
    soundBtn.hidden = true;
  } else if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      const isOn = ambient.toggle();
      soundBtn.classList.toggle("is-muted", !isOn);
      soundBtn.setAttribute("aria-pressed", String(isOn));
      soundBtn.setAttribute("aria-label", isOn ? "Хөгжмийг хаах" : "Хөгжмийг асаах");
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ambient.suspend();
    else ambient.resumeIfEnabled();
  });

  /* ------------------------------------------------------------
     Progress, chapters, petals, replay
     ------------------------------------------------------------ */
  const progressFill = $("#progressFill");
  const chapterLinks = $$(".chapter-nav a");
  const chapterSections = chapterLinks
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  function updateProgress() {
    if (!progressFill) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressFill.style.transform = `scaleX(${ratio})`;
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  if ("IntersectionObserver" in window && chapterSections.length) {
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          chapterLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    chapterSections.forEach((section) => chapterObserver.observe(section));
  }

  const petalHolder = $("#petals");
  let petalsMade = false;

  function makePetals() {
    if (!petalHolder || petalsMade || reducedMotion) return;
    petalsMade = true;
    for (let i = 0; i < 18; i += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      petal.style.setProperty("--dur", `${(12 + Math.random() * 10).toFixed(1)}s`);
      petal.style.setProperty("--delay", `${(-Math.random() * 20).toFixed(1)}s`);
      petal.style.setProperty("--drift", `${(Math.random() * 160 - 80).toFixed(0)}px`);
      petal.style.setProperty("--spin", `${Math.round(180 + Math.random() * 420)}deg`);
      petal.style.opacity = String(0.35 + Math.random() * 0.45);
      petalHolder.appendChild(petal);
    }
  }

  if ("IntersectionObserver" in window && petalHolder) {
    const petalObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          makePetals();
          petalObserver.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    petalObserver.observe($("#finale"));
  } else {
    makePetals();
  }

  $("#replayBtn")?.addEventListener("click", () => window.location.reload());

  /* ------------------------------------------------------------
     Overlay keyboard support
     ------------------------------------------------------------ */
  function trapFocus(event, container) {
    if (event.key !== "Tab" || !container) return;
    const focusable = $$(
      'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      container
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", (event) => {
    if (body.classList.contains("is-locked")) return;

    if (letterOpen) {
      if (event.key === "Escape") closeLetter();
      else trapFocus(event, letterOverlay);
      return;
    }

    if (lightboxOpen) {
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") stepLightbox(-1);
      else if (event.key === "ArrowRight") stepLightbox(1);
      else trapFocus(event, lightbox);
    }
  });
})();
