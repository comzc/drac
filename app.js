const TOTAL = 4;
let currentSlide = 0;
const track = document.getElementById('slideTrack'),
    allSlides = document.querySelectorAll('.slide'),
    contentSlides = [allSlides[1], allSlides[2], allSlides[3]],
    dots = document.querySelectorAll('.dot');

function loadSlideIframes(i) {
    allSlides[i].querySelectorAll('iframe[data-src]').forEach(f => {
        if (!f.getAttribute('src')) f.src = f.dataset.src;
    });
}

function updateNav() {
    dots.forEach(d => {
        const contentIdx = +d.dataset.i;
        d.classList.toggle('active', currentSlide === contentIdx + 1);
    });
    document.querySelectorAll('.slide-label[data-i]').forEach(l => {
        const di = l.dataset.i;
        if (di === 'home') return;
        l.classList.toggle('active-label', currentSlide === +di + 1);
    });
}

function updateGlobalProgress() {
    const gp = document.getElementById('globalProgress');
    if (currentSlide === 0) { gp.style.width = '0%'; return; }
    const si = currentSlide - 1;
    const slide = allSlides[currentSlide];
    const scrollable = slide.scrollHeight - slide.clientHeight;
    const pct = scrollable > 0 ? slide.scrollTop / scrollable : 0;
    gp.style.width = Math.min(100, ((si + pct) / 3) * 100) + '%';
}

function goSlide(i) {
    if (i < 0 || i >= TOTAL) return;
    currentSlide = i;
    track.style.transform = 'translateX(-' + i * 100 + 'vw)';
    updateNav();
    updateGlobalProgress();
    if (i > 0) allSlides[i].scrollTop = 0;
    loadSlideIframes(i);
    if (i > 0) setTimeout(() => revealSlideElements(i), 400);
}

function goNext() { if (currentSlide < TOTAL - 1) goSlide(currentSlide + 1); }
function goPrev() { if (currentSlide > 0) goSlide(currentSlide - 1); }

contentSlides.forEach((slide, i) => {
    const fill = document.getElementById('rf' + (i + 1));
    if (!fill) return;
    slide.addEventListener('scroll', () => {
        const pct = slide.scrollTop / (slide.scrollHeight - slide.clientHeight) * 100;
        fill.style.width = Math.min(100, pct) + '%';
        updateGlobalProgress();
    }, { passive: true });
});

function setupParagraphReveal(slide) {
    const items = slide.querySelectorAll('.body-text p, .pull-quote');
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
        });
    }, { root: slide, threshold: 0.05 });
    items.forEach(p => obs.observe(p));
    /* Fallback: reveal elements already in viewport */
    setTimeout(() => {
        const sr = slide.getBoundingClientRect();
        items.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < sr.bottom && r.bottom > sr.top) el.classList.add('revealed');
        });
    }, 800);
}

function revealSlideElements(i) {
    const slide = allSlides[i];
    const fadeEls = slide.querySelectorAll('.fade-up');
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
        });
    }, { root: slide, threshold: 0.1 });
    fadeEls.forEach(el => obs.observe(el));
    setupParagraphReveal(slide);
    /* Fallback for fade-up elements already in viewport */
    setTimeout(() => {
        const sr = slide.getBoundingClientRect();
        fadeEls.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < sr.bottom && r.bottom > sr.top) el.classList.add('visible');
        });
    }, 800);
}

updateNav();

document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goPrev();
});

/* Wheel navigation */
let wheelLocked = false;
document.getElementById('slideContainer').addEventListener('wheel', e => {
    if (wheelLocked) return;
    const slide = allSlides[currentSlide];
    const atTop = slide.scrollTop <= 1;
    const atBottom = slide.scrollTop + slide.clientHeight >= slide.scrollHeight - 1;
    const isHero = currentSlide === 0;
    if ((isHero || atBottom) && e.deltaY > 0 && currentSlide < TOTAL - 1) {
        wheelLocked = true;
        goNext();
        setTimeout(() => wheelLocked = false, 1000);
    } else if (atTop && e.deltaY < 0 && currentSlide > 0) {
        wheelLocked = true;
        goPrev();
        setTimeout(() => wheelLocked = false, 1000);
    }
}, { passive: true });

/* Touch swipe */
let touchStartX = 0, touchStartY = 0;
document.getElementById('slideContainer').addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
}, { passive: true });
document.getElementById('slideContainer').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    if (dx > 0) goPrev();
}, { passive: true });