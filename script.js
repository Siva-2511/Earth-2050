// ----------------- Basic DOM helpers -----------------
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// Toggle mobile menu
const menuBtn = $('#menuToggle');
const mobileMenu = $('#mobileMenu');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const open = mobileMenu.hidden;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

// Smooth scroll for all internal links
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({behavior: 'smooth', block: 'center'});
      // close mobile menu if open
      if (mobileMenu && !mobileMenu.hidden) { mobileMenu.hidden = true; menuBtn.setAttribute('aria-expanded','false'); }
    }
  });
});

// IntersectionObserver: reveal sections with class 'inview'
const sections = $$('main section.scene');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('inview');
    }
  });
}, { threshold: 0.18 });
sections.forEach(s => observer.observe(s));

// Toggle motion (turn off globe rotation & animations)
const muteBtn = $('#muteBtn');
let motionEnabled = true;
if (muteBtn) {
  muteBtn.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    document.documentElement.style.setProperty('--reduce-motion', motionEnabled ? '0' : '1');
    muteBtn.setAttribute('aria-pressed', String(!motionEnabled));
    // simple: toggle globe animation
    const globe = document.querySelector('.globe-core');
    if (globe) globe.style.animation = motionEnabled ? 'rotateGlobe 36s linear infinite' : 'none';
  });
}

// ----------------- Compare Slider (drag + keyboard) -----------------
(function initCompare(){
  const wrapper = $('#compare');
  const left = $('#cmp-left');
  const handle = $('#cmp-handle');
  if (!wrapper || !left || !handle) return;

  let dragging = false;

  function setPosition(pct){
    pct = Math.max(0, Math.min(1, pct));
    // left reveal width
    left.style.width = (pct * 100) + '%';
    handle.style.left = (pct * 100) + '%';
    handle.setAttribute('aria-valuenow', Math.round(pct*100));
  }

  // init center
  function initPos(){
    const rect = wrapper.getBoundingClientRect();
    setPosition(0.5);
  }

  function onPointerDown(e){
    dragging = true;
    wrapper.classList.add('dragging');
    onPointerMove(e);
  }
  function onPointerMove(e){
    if (!dragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const rect = wrapper.getBoundingClientRect();
    const pct = (clientX - rect.left) / rect.width;
    setPosition(pct);
  }
  function onPointerUp(){
    dragging = false;
    wrapper.classList.remove('dragging');
  }

  handle.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  handle.addEventListener('touchstart', onPointerDown, {passive:true});
  window.addEventListener('touchmove', onPointerMove, {passive:true});
  window.addEventListener('touchend', onPointerUp);

  // click quick toggle on wrapper
  wrapper.addEventListener('click', (ev) => {
    if (wrapper.classList.contains('dragging')) return;
    const rect = wrapper.getBoundingClientRect();
    const pct = ((ev.clientX - rect.left) / rect.width) > 0.5 ? 1 : 0;
    // animate
    const start = parseFloat(handle.style.left || '50%') / 100 || 0.5;
    const end = pct;
    const duration = 260;
    const t0 = performance.now();
    function tick(t){
      const u = Math.min(1, (t - t0) / duration);
      // ease in-out
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * u);
      const cur = start + (end - start) * eased;
      setPosition(cur);
      if (u < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  // keyboard accessibility
  handle.setAttribute('tabindex', '0');
  handle.addEventListener('keydown', (e) => {
    const step = 0.06;
    let cur = parseFloat(handle.style.left || '50%') / 100 || 0.5;
    if (e.key === 'ArrowLeft') { cur -= step; setPosition(cur); e.preventDefault(); }
    if (e.key === 'ArrowRight') { cur += step; setPosition(cur); e.preventDefault(); }
    if (e.key === 'Home') { setPosition(0); e.preventDefault(); }
    if (e.key === 'End') { setPosition(1); e.preventDefault(); }
  });

  window.addEventListener('load', initPos);
  window.addEventListener('resize', initPos);
})();

// ----------------- Small CTA helpers -----------------
function openResources(e){
  e.preventDefault();
  // Replace with real resource links or modal
  alert('Resources placeholder — link to NGOs, guides, carbon calculators. Replace with real URLs.');
}
function openShare(e){
  e.preventDefault();
  const url = location.href;
  if (navigator.share) {
    navigator.share({title: 'The Earth in 2050', text: 'Check out this interactive story', url}).catch(()=>{/ignore/});
  } else {
    navigator.clipboard.writeText(url).then(()=> alert('Link copied to clipboard — share it!'));
  }
}
function downloadPoster(e){
  e.preventDefault();
  alert('Poster placeholder — you can generate a poster from an image or canvas. Replace with real file generation.');
}

// reduce motion if prefers-reduced-motion
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.style.setProperty('--reduce-motion', '1');
  document.querySelectorAll('.globe-core').forEach(el => el.style.animation = 'none');
}