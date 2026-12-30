// Enviro Solar. Change the contact details here for the quote form.
const PHONE = '265995876052';
const EMAIL = 'enviro.solar.mw@gmail.com';

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Phone menu
const burger = document.querySelector('.burger');
const setMenu = open => { root.classList.toggle('menu', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!root.classList.contains('menu')));
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu')) { setMenu(false); burger.focus(); } });

// Videos play only while on screen; the hero button pauses all of them
const vids = [...document.querySelectorAll('video')];
const btn = document.querySelector('.vpause');
let paused = still;
const seen = new Set();
const sync = v => { if (!paused && seen.has(v)) v.play().catch(() => {}); else v.pause(); };
const paint = () => { if (btn) { btn.setAttribute('aria-pressed', paused); btn.setAttribute('aria-label', paused ? 'Play videos' : 'Pause videos'); } };
if (vids.length) {
  const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); sync(e.target); }));
  vids.forEach(v => io.observe(v));
  btn && btn.addEventListener('click', () => { paused = !paused; paint(); vids.forEach(sync); });
  paint();
}

// Scroll: the pinned statements and the video that opens out
const say = document.querySelector('.say'), open = document.querySelector('.open .fr');
if (!still && (say || open)) {
  const lines = say ? [...say.querySelectorAll('.line')] : [];
  if (say) say.classList.add('pin');
  let queued = false;
  const draw = () => {
    queued = false;
    if (say) {
      const r = say.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const at = Math.min(lines.length - 1, Math.floor(p * lines.length));
      lines.forEach((l, i) => { l.classList.toggle('on', i === at); l.classList.toggle('past', i < at); });
      say.style.setProperty('--p', p);
    }
    if (open) {
      const t = open.getBoundingClientRect().top / innerHeight;
      open.style.setProperty('--z', Math.min(1, Math.max(0, (t - .1) / .7)).toFixed(3));
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
}

// Quote form: opens WhatsApp or email with the message already written
const form = document.querySelector('#quote');
if (form) {
  const want = new URLSearchParams(location.search).get('need');
  if (want) { const o = [...form.need.options].find(o => o.dataset.k === want); if (o) o.selected = true; }
  const check = f => {
    const bad = !f.value.trim();
    f.setAttribute('aria-invalid', bad);
    document.getElementById(f.id + '-e').textContent = bad ? f.dataset.msg : '';
    return !bad;
  };
  const must = [...form.querySelectorAll('[data-msg]')];
  must.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const wrong = must.filter(f => !check(f));
    if (wrong.length) return wrong[0].focus();
    const d = new FormData(form);
    const msg = ['Hello Enviro Solar, I would like a quote.', '', 'Name: ' + d.get('name'), 'Phone: ' + d.get('phone'), 'Place: ' + d.get('place'), 'I need: ' + d.get('need')];
    if (d.get('notes').trim()) msg.push('To power: ' + d.get('notes').trim());
    const text = encodeURIComponent(msg.join('\n'));
    if (e.submitter && e.submitter.value === 'email') location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Quote request from ' + d.get('name'))}&body=${text}`;
    else window.open(`https://wa.me/${PHONE}?text=${text}`, '_blank', 'noopener');
  });
}
