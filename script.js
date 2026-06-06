/* =========================================================
   Best-Woman – Interaktivität & Animationen
   ========================================================= */

// Bei jedem Laden/Neuladen oben im Intro starten (kein Wiederherstellen)
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

document.addEventListener("DOMContentLoaded", () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo(0, 0);

    // Bilder asynchron dekodieren → kein Blockieren des Hauptthreads
    document.querySelectorAll("img").forEach((img) => {
        if (!img.hasAttribute("decoding")) img.decoding = "async";
    });

    /* ---------- Lenis: sanftes Scrollen ---------- */
    // Sorgt für ein weiches, träges Scroll-Gefühl (Desktop & Maus).
    // Auf Touch-Geräten bleibt das native Scrollen aktiv (bestes Mobil-Feeling).
    let lenis = null;
    if (typeof Lenis !== "undefined" && !prefersReduced) {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.6,
        });
        const raf = (time) => {
            lenis.raf(time);
            requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
    }

    /* ---------- Sanftes Scrollen zu Anker-Links ---------- */
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            const id = link.getAttribute("href");
            if (!id || id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(target, { offset: -70, duration: 1.2 });
            } else {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    /* ---------- Intro-„Deckel": scroll-gesteuerte Steuerung ---------- */
    const nav = document.getElementById("nav");
    const intro = document.getElementById("intro");
    const introLines = Array.from(document.querySelectorAll(".intro-line"));
    const introCue = document.getElementById("introCue");
    const introCake = document.getElementById("introCake");
    const introBar = document.getElementById("introBar");
    const introThresholds = [0.18, 0.46, 0.74];
    let introRevealed = false;

    if (intro) document.body.classList.add("intro-active");

    // Layout-Werte cachen: vermeidet erzwungene Reflows (offsetHeight/innerHeight)
    // bei jedem Scroll-Frame. Neu berechnet nur bei Resize/Load.
    let cachedVh = window.innerHeight;
    let cachedPinRange = intro ? intro.offsetHeight - cachedVh : 0;
    const recalcLayout = () => {
        cachedVh = window.innerHeight;
        if (intro) cachedPinRange = intro.offsetHeight - cachedVh;
    };

    const updateIntro = () => {
        if (!intro) return;
        const y = lenis ? lenis.scroll : window.scrollY;
        const vh = cachedVh;
        // Phase 1 (Text): solange die Bühne oben „klebt"
        const pinRange = cachedPinRange;
        const progress = pinRange > 0 ? Math.min(1, Math.max(0, y / pinRange)) : 1;

        if (introBar) introBar.style.width = (progress * 100).toFixed(1) + "%";

        introLines.forEach((line, i) => {
            line.classList.toggle("show", progress >= introThresholds[i]);
        });

        // Kuchen erscheint, sobald die letzte Zeile sichtbar ist
        if (introCake) introCake.classList.toggle("show", progress >= introThresholds[2]);

        if (introCue) introCue.classList.toggle("hidden", progress > 0.05);

        // Phase 2 (Deckel schiebt sich weg): Navigation einblenden,
        // sobald der Deckel etwa zur Hälfte nach oben gewandert ist.
        const revealed = y >= pinRange + vh * 0.5;
        if (revealed !== introRevealed) {
            introRevealed = revealed;
            document.body.classList.toggle("intro-active", !revealed);
        }
    };

    /* ---------- Navigation: Scroll-Effekt + Intro-Update ---------- */
    let lastNavY = 0;
    const onScroll = () => {
        const y = lenis ? lenis.scroll : window.scrollY;
        nav.classList.toggle("scrolled", y > 40);

        // Navi beim Runterscrollen verstecken, beim Hochscrollen zeigen.
        // Oben (y < 120), im Intro oder bei offenem Menü immer sichtbar lassen.
        if (y < 120 || document.body.classList.contains("menu-open")) {
            nav.classList.remove("nav-hidden");
        } else if (!document.body.classList.contains("intro-active")) {
            if (y > lastNavY + 4) nav.classList.add("nav-hidden");
            else if (y < lastNavY - 4) nav.classList.remove("nav-hidden");
        }
        lastNavY = y;

        updateIntro();
    };
    onScroll();
    if (lenis) {
        lenis.on("scroll", onScroll);
    } else {
        window.addEventListener("scroll", onScroll, { passive: true });
    }
    window.addEventListener("resize", () => {
        recalcLayout();
        updateIntro();
    }, { passive: true });
    // Nach vollständigem Laden sicher oben starten (manche Browser stellen die Position wieder her)
    window.addEventListener("load", () => {
        if (lenis) lenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
        recalcLayout();
        updateIntro();
    });

    /* ---------- Mobiles Menü ---------- */
    const navToggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");
    navToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open");
        navToggle.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
    });
    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            navToggle.classList.remove("open");
            document.body.classList.remove("menu-open");
        });
    });

    /* ---------- Gestaffelte Verzögerung für Gruppen ---------- */
    // Jede Gruppe mit [data-stagger] verteilt die Verzögerung gleichmäßig
    // auf ihre .reveal-Kinder, damit Elemente nacheinander hereinfliegen.
    document.querySelectorAll("[data-stagger]").forEach((group) => {
        const step = parseFloat(group.dataset.stagger) || 0.1;
        const base = parseFloat(group.dataset.staggerBase) || 0;
        const items = group.querySelectorAll(":scope > .reveal, :scope > * > .reveal");
        items.forEach((el, i) => {
            el.style.setProperty("--reveal-delay", (base + i * step).toFixed(2) + "s");
        });
    });

    /* ---------- Scroll-Reveal ---------- */
    const reveals = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    io.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));

    /* ---------- Schwebende Herzen ---------- */
    const heartsContainer = document.getElementById("hearts");
    const heartChars = ["♥", "💕", "💖", "🌸", "✨"];
    const spawnHeart = () => {
        if (document.hidden) return;
        const heart = document.createElement("span");
        heart.className = "heart";
        heart.textContent = heartChars[Math.floor(Math.random() * heartChars.length)];
        const size = Math.random() * 1.4 + 0.7;
        heart.style.left = Math.random() * 100 + "vw";
        heart.style.fontSize = size + "rem";
        heart.style.animationDuration = Math.random() * 6 + 7 + "s";
        heartsContainer.appendChild(heart);
        setTimeout(() => heart.remove(), 14000);
    };
    for (let i = 0; i < 6; i++) setTimeout(spawnHeart, i * 600);
    setInterval(spawnHeart, 1500);

    /* ---------- Hero Karussell ---------- */
    const track = document.getElementById("carouselTrack");
    const slides = track ? Array.from(track.children) : [];
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const dotsWrap = document.getElementById("carouselDots");
    let index = 0;
    let autoTimer = null;

    if (slides.length) {
        slides.forEach((_, i) => {
            const dot = document.createElement("button");
            dot.setAttribute("aria-label", "Bild " + (i + 1));
            dot.addEventListener("click", () => goTo(i));
            dotsWrap.appendChild(dot);
        });
        const dots = Array.from(dotsWrap.children);

        const update = () => {
            track.style.transform = `translateX(-${index * 100}%)`;
            dots.forEach((d, i) => d.classList.toggle("active", i === index));
        };
        const goTo = (i) => {
            index = (i + slides.length) % slides.length;
            update();
            restartAuto();
        };
        window.goTo = goTo;

        const next = () => goTo(index + 1);
        const prev = () => goTo(index - 1);
        nextBtn.addEventListener("click", next);
        prevBtn.addEventListener("click", prev);

        const startAuto = () => (autoTimer = setInterval(next, 4000));
        const restartAuto = () => {
            clearInterval(autoTimer);
            startAuto();
        };

        // Touch-Wisch-Geste
        let startX = 0;
        track.addEventListener(
            "touchstart",
            (e) => (startX = e.touches[0].clientX),
            { passive: true }
        );
        track.addEventListener(
            "touchend",
            (e) => {
                const diff = e.changedTouches[0].clientX - startX;
                if (diff > 50) prev();
                else if (diff < -50) next();
            },
            { passive: true }
        );

        update();
        startAuto();
    }

    /* ---------- Überraschungs-Button: Konfetti ---------- */
    const surpriseBtn = document.getElementById("surpriseBtn");
    if (surpriseBtn) {
        surpriseBtn.addEventListener("click", () => {
            launchConfetti();
            surpriseBtn.textContent = "Kocham Cię, Klaudia! 💕";
        });
    }

    function launchConfetti() {
        const colors = ["#eb2f96", "#ff85c0", "#ffadd2", "#c41d7f", "#ffd6e7", "#fff0f6"];
        const total = 120;
        for (let i = 0; i < total; i++) {
            const piece = document.createElement("div");
            piece.className = "confetti";
            piece.style.left = Math.random() * 100 + "vw";
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.animationDuration = Math.random() * 2 + 2.5 + "s";
            piece.style.animationDelay = Math.random() * 0.6 + "s";
            if (Math.random() > 0.5) piece.style.borderRadius = "50%";
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            document.body.appendChild(piece);
            setTimeout(() => piece.remove(), 6000);
        }
    }

    /* ---------- Gründe: Flip-Karten zum Aufdecken ---------- */
    document.querySelectorAll(".reason-inner").forEach((inner) => {
        const card = inner.closest(".reason-card");
        if (!card) return;
        const toggle = () => {
            const flipped = card.classList.toggle("flipped");
            inner.setAttribute("aria-pressed", flipped ? "true" : "false");
        };
        inner.addEventListener("click", toggle);
        inner.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggle();
            }
        });
    });

    /* ---------- Liebes-Skala (1–10) ---------- */
    const scaleRange = document.getElementById("scaleRange");
    const scaleValue = document.getElementById("scaleValue");
    const scaleConfirm = document.getElementById("scaleConfirm");
    const scaleResult = document.getElementById("scaleResult");

    if (scaleRange) {
        const min = +scaleRange.min || 1;
        const max = +scaleRange.max || 10;
        const updateScale = () => {
            const v = +scaleRange.value;
            const pct = ((v - min) / (max - min)) * 100;
            scaleRange.style.setProperty("--fill", pct + "%");
            if (scaleValue) {
                scaleValue.textContent = v;
                scaleValue.style.transform = "scale(1.18)";
                setTimeout(() => { scaleValue.style.transform = ""; }, 170);
            }
        };
        scaleRange.addEventListener("input", updateScale);
        updateScale();

        if (scaleConfirm && scaleResult) {
            const tooLittle = [
                "Immer noch zu wenig… Kochanie 😏",
                "Co to kurde zu wenig diese 💕",
                "Viel zu wenig – geht da nicht mehr? 😄",
                "Auch das ist mir viel zu wenig ♥",
            ];
            let confirmCount = 0;
            scaleConfirm.addEventListener("click", () => {
                const v = +scaleRange.value;
                let msg;
                if (v === min) {
                    msg = "Eine 1?! Willst du dich etwa als dein Geburtstagsgeschenk eine befreiung, oder was? 😳💔";
                } else if (v < max) {
                    msg = "Nur eine " + v + "? Das ist viel zu wenig… 😏";
                } else {
                    msg = tooLittle[confirmCount % tooLittle.length];
                    confirmCount++;
                }
                scaleResult.textContent = msg;
                // Übergang neu starten, damit der Text bei jedem Klick einblendet
                scaleResult.classList.remove("show");
                void scaleResult.offsetWidth;
                scaleResult.classList.add("show");
            });
        }
    }

    /* ---------- Video-Botschaft: Zoom-Lightbox mit Ton ---------- */
    const playTrigger = document.getElementById("playTrigger");
    const lightbox = document.getElementById("videoLightbox");
    const video = document.getElementById("botschaftVideo");
    const videoClose = document.getElementById("videoClose");
    const botschaft = document.getElementById("botschaft");

    // Solange das Video noch nicht einmal gestartet wurde, ist das
    // Weiterscrollen nach unten gesperrt – man wird sanft zurückgezogen.
    let videoUnlocked = false;
    let pullingBack = false;
    let nudgeTimer = null;

    const nudgeButton = () => {
        if (!playTrigger || playTrigger.classList.contains("nudge")) return;
        playTrigger.classList.add("nudge");
        clearTimeout(nudgeTimer);
        nudgeTimer = setTimeout(() => playTrigger.classList.remove("nudge"), 600);
    };

    const getLockY = () => {
        const anchor = playTrigger || botschaft;
        if (!anchor) return Infinity;
        const cur = lenis ? lenis.scroll : window.scrollY;
        const absTop = anchor.getBoundingClientRect().top + cur;
        // Noch später sperren: man darf deutlich weiter scrollen,
        // bis der Button im oberen Bilddrittel sitzt (~25 % der Höhe)
        return Math.max(0, absTop - cachedVh * 0.25);
    };

    const enforceLock = () => {
        if (videoUnlocked || !botschaft) return;
        const max = getLockY();
        const cur = lenis ? lenis.scroll : window.scrollY;
        if (cur > max + 2) {
            if (lenis) {
                if (!pullingBack) {
                    pullingBack = true;
                    lenis.scrollTo(max, {
                        duration: 0.45,
                        lock: true,
                        onComplete: () => { pullingBack = false; },
                    });
                }
            } else {
                window.scrollTo(0, max);
            }
            nudgeButton();
        }
    };

    if (lenis) lenis.on("scroll", enforceLock);
    else window.addEventListener("scroll", enforceLock, { passive: true });

    // Gibt den letzten Bereich frei und hebt die Scroll-Sperre auf –
    // erst nachdem das Video gelaufen (bzw. geschlossen) wurde.
    const revealEnding = () => {
        if (videoUnlocked) return;
        videoUnlocked = true;
        document.querySelectorAll(".gated").forEach((el) => el.classList.remove("gated"));
        if (lenis && typeof lenis.resize === "function") lenis.resize();
    };

    const openVideo = () => {
        if (!lightbox || !video) return;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
        // Scrollen sperren, solange das Video läuft
        if (lenis) lenis.stop();
        document.body.style.overflow = "hidden";
        // Ton sofort an (der Klick zählt als Nutzergeste → erlaubt)
        video.currentTime = 0;
        video.muted = false;
        video.volume = 1;
        const playPromise = video.play();
        if (playPromise && playPromise.catch) {
            // Falls der Browser Ton blockt: notfalls stumm starten
            playPromise.catch(() => {
                video.muted = true;
                video.play().catch(() => {});
            });
        }
        // kleiner festlicher Konfetti-Gruß
        if (!prefersReduced) launchConfetti();
    };

    const closeVideo = () => {
        if (!lightbox) return;
        lightbox.classList.remove("open");
        lightbox.setAttribute("aria-hidden", "true");
        if (video) video.pause();
        if (lenis) lenis.start();
        document.body.style.overflow = "";
        // Jetzt den letzten Bereich freigeben (Video wurde gesehen)
        revealEnding();
    };

    if (playTrigger) playTrigger.addEventListener("click", openVideo);
    if (videoClose) videoClose.addEventListener("click", closeVideo);
    if (lightbox) {
        lightbox.addEventListener("click", (e) => {
            if (e.target === lightbox) closeVideo();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) closeVideo();
    });
    if (video) video.addEventListener("ended", closeVideo);

    /* ---------- Galerie-Lightbox / Diashow ---------- */
    const galleryLightbox = document.getElementById("galleryLightbox");
    const galleryImg = document.getElementById("galleryImg");
    const galleryClose = document.getElementById("galleryClose");
    const galleryPrev = document.getElementById("galleryPrev");
    const galleryNext = document.getElementById("galleryNext");
    const galleryCounter = document.getElementById("galleryCounter");
    const galleryImgs = Array.from(document.querySelectorAll("#gallery img"));
    let galIndex = 0;
    let galAuto = null;

    const showGalImg = (i) => {
        if (!galleryImgs.length) return;
        galIndex = (i + galleryImgs.length) % galleryImgs.length;
        const src = galleryImgs[galIndex];
        galleryImg.src = src.currentSrc || src.src;
        galleryImg.alt = src.alt || "";
        if (galleryCounter) galleryCounter.textContent = galIndex + 1 + " / " + galleryImgs.length;
    };
    const startGalAuto = () => { galAuto = setInterval(() => showGalImg(galIndex + 1), 3800); };
    const stopGalAuto = () => { clearInterval(galAuto); };
    const restartGalAuto = () => { stopGalAuto(); startGalAuto(); };

    const openGallery = (i) => {
        if (!galleryLightbox) return;
        showGalImg(i);
        galleryLightbox.classList.add("open");
        galleryLightbox.setAttribute("aria-hidden", "false");
        if (lenis) lenis.stop();
        document.body.style.overflow = "hidden";
        startGalAuto();
    };
    const closeGallery = () => {
        if (!galleryLightbox) return;
        galleryLightbox.classList.remove("open");
        galleryLightbox.setAttribute("aria-hidden", "true");
        if (lenis) lenis.start();
        document.body.style.overflow = "";
        stopGalAuto();
    };
    const galNext = () => { showGalImg(galIndex + 1); restartGalAuto(); };
    const galPrev = () => { showGalImg(galIndex - 1); restartGalAuto(); };

    galleryImgs.forEach((img, i) => {
        const item = img.closest(".gallery-item") || img;
        item.style.cursor = "pointer";
        item.addEventListener("click", () => openGallery(i));
    });
    if (galleryClose) galleryClose.addEventListener("click", closeGallery);
    if (galleryNext) galleryNext.addEventListener("click", galNext);
    if (galleryPrev) galleryPrev.addEventListener("click", galPrev);
    if (galleryImg) galleryImg.addEventListener("click", galNext);
    if (galleryLightbox) {
        galleryLightbox.addEventListener("click", (e) => {
            if (e.target === galleryLightbox) closeGallery();
        });
        // Wisch-Geste fürs Handy
        let gsx = 0;
        galleryLightbox.addEventListener("touchstart", (e) => (gsx = e.touches[0].clientX), { passive: true });
        galleryLightbox.addEventListener("touchend", (e) => {
            const diff = e.changedTouches[0].clientX - gsx;
            if (diff > 50) galPrev();
            else if (diff < -50) galNext();
        }, { passive: true });
    }
    document.addEventListener("keydown", (e) => {
        if (!galleryLightbox || !galleryLightbox.classList.contains("open")) return;
        if (e.key === "Escape") closeGallery();
        else if (e.key === "ArrowRight") galNext();
        else if (e.key === "ArrowLeft") galPrev();
    });

    /* ---------- Calendly-Lightbox („Ruf deinen Retter!") ---------- */
    const callBadge = document.getElementById("callBadge");
    const calLightbox = document.getElementById("calendlyLightbox");
    const calClose = document.getElementById("calendlyClose");
    const calInline = document.getElementById("calendlyInline");
    // Kalender in den Webseiten-Farben (Rosa-Töne)
    const CAL_URL =
        "https://calendly.com/leonidas-pyka/30min" +
        "?hide_gdpr_banner=1" +
        "&background_color=fff0f6" +
        "&text_color=531246" +
        "&primary_color=eb2f96";
    let calInited = false;

    const ensureCalendly = (cb, tries) => {
        tries = tries || 0;
        if (window.Calendly && Calendly.initInlineWidget) cb();
        else if (tries < 50) setTimeout(() => ensureCalendly(cb, tries + 1), 200);
    };

    const openCalendly = () => {
        if (!calLightbox) return;
        ensureCalendly(() => {
            if (!calInited) {
                Calendly.initInlineWidget({ url: CAL_URL, parentElement: calInline });
                calInited = true;
            }
        });
        calLightbox.classList.add("open");
        calLightbox.setAttribute("aria-hidden", "false");
        if (lenis) lenis.stop();
        document.body.style.overflow = "hidden";
    };

    const closeCalendly = () => {
        if (!calLightbox) return;
        calLightbox.classList.remove("open");
        calLightbox.setAttribute("aria-hidden", "true");
        if (lenis) lenis.start();
        document.body.style.overflow = "";
    };

    if (callBadge) callBadge.addEventListener("click", openCalendly);
    if (calClose) calClose.addEventListener("click", closeCalendly);
    if (calLightbox) {
        calLightbox.addEventListener("click", (e) => {
            if (e.target === calLightbox) closeCalendly();
        });
    }
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && calLightbox && calLightbox.classList.contains("open")) closeCalendly();
    });

    /* ---------- Sanfter Parallax fürs Hero-Karussell ---------- */
    const carousel = document.getElementById("carousel");
    if (carousel && window.matchMedia("(min-width: 901px)").matches && !prefersReduced) {
        const applyParallax = () => {
            const y = lenis ? lenis.scroll : window.scrollY;
            const offset = y * 0.04;
            carousel.style.transform = `rotate(${1.4 - offset * 0.1}deg) translateY(${offset}px)`;
        };
        if (lenis) {
            lenis.on("scroll", applyParallax);
        } else {
            window.addEventListener("scroll", applyParallax, { passive: true });
        }
    }
});
