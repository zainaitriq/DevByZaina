(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* language */
  const setLang = l => {
    root.dataset.l = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('dbz-lang', l); } catch (e) {}
    restartRot();
  };
  document.getElementById('lang').addEventListener('click', () => setLang(root.dataset.l === 'ar' ? 'en' : 'ar'));

  /* rotating word */
  const words = {
    en: ['web apps', 'mobile apps', 'event platforms', 'API integrations', 'AI automations', 'data pipelines'],
    ar: ['تطبيقات ويب', 'تطبيقات جوال', 'منصّات فعاليات', 'تكامل أنظمة', 'أتمتة بالذكاء الاصطناعي', 'أنظمة بيانات']
  };
  const rot = document.getElementById('rot');
  let rotTimer;
  function restartRot() {
    clearTimeout(rotTimer);
    const list = words[root.dataset.l] || words.en;
    if (reduce) { rot.textContent = list.join(' · '); return; }
    let i = 0, n = 0, del = false;
    const tick = () => {
      const w = list[i];
      n += del ? -1 : 1;
      rot.textContent = w.slice(0, n);
      let wait = del ? 35 : 70;
      if (!del && n === w.length) { del = true; wait = 1600; }
      else if (del && n === 0) { del = false; i = (i + 1) % list.length; wait = 300; }
      rotTimer = setTimeout(tick, wait);
    };
    tick();
  }
  let saved = 'en';
  try { saved = localStorage.getItem('dbz-lang') || 'en'; } catch (e) {}
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'ar' || q === 'en') saved = q;
  setLang(saved);

  /* nav */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('on', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });

  /* card spotlight */
  document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));


  /* contact form (FormSubmit AJAX, falls back to normal POST without JS) */
  const form = document.getElementById('cform');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const st = document.getElementById('fstatus'), btn = form.querySelector('button');
    const ar = root.dataset.l === 'ar';
    btn.disabled = true; st.className = 'fstatus mono'; st.textContent = ar ? 'عم نبعت…' : 'sending…';
    try {
      const r = await fetch('https://formsubmit.co/ajax/info@devbyzaina.org', {
        method: 'POST', headers: { 'Accept': 'application/json' }, body: new FormData(form)
      });
      const j = await r.json().catch(() => ({}));
      if (/activat/i.test(j.message || '')) {
        st.className = 'fstatus mono';
        st.textContent = ar ? 'الفورم لسا بحاجة تفعيل من إيميل info@devbyzaina.org.' : 'form is waiting for activation from the info@devbyzaina.org inbox.';
        return;
      }
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status);
      form.reset(); st.className = 'fstatus mono ok';
      st.textContent = ar ? '✔ وصلتنا رسالتك، رح نرد عليك قريب.' : '✔ message sent. we\'ll get back to you soon.';
    } catch (err) {
      st.className = 'fstatus mono err';
      st.textContent = ar ? 'ما زبطت. ابعتلنا على info@devbyzaina.org' : 'that didn\'t go through. email us at info@devbyzaina.org';
    } finally { btn.disabled = false; }
  });

  /* terminal */
  const tb = document.getElementById('tbody');
  const script = [
    ['cmd', 'devbyzaina init --client "you"'],
    ['out', '<span class="d">→ reading your problem…</span>'],
    ['out', '<span class="ok">✔</span> discovery workshop   <span class="d">done</span>'],
    ['cmd', 'devbyzaina build --stack <span class="c">apps,apis,ai</span>'],
    ['out', '<span class="ok">✔</span> web &amp; mobile app     <span class="d">shipped</span>'],
    ['out', '<span class="ok">✔</span> systems connected     <span class="d">REST · SQL · D365</span>'],
    ['out', '<span class="ok">✔</span> repetitive work       <span class="d">automated</span>'],
    ['cmd', 'davio sync --report <span class="o">monday@08:00</span>'],
    ['out', '<span class="p">bronze</span> → <span class="p">silver</span> → <span class="o">gold</span>   <span class="ok">quality 98.6%</span> <span class="d">(example)</span>'],
    ['out', '<span class="ok">✔</span> dashboards live. you can go home now 🙂'],
  ];
  const prompt = '<span class="c">~</span> <span class="d">$</span> ';
  const strip = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
  if (reduce) {
    tb.innerHTML = script.map(([t, s]) => (t === 'cmd' ? prompt : '') + s).join('\n');
  } else {
    let html = '';
    const runLine = (k) => {
      if (k >= script.length) {
        tb.innerHTML = html + prompt + '<span class="caret"></span>';
        setTimeout(() => { html = ''; runLine(0); }, 5000);
        return;
      }
      const [t, s] = script[k];
      if (t === 'out') {
        html += s + '\n'; tb.innerHTML = html;
        setTimeout(() => runLine(k + 1), 380);
        return;
      }
      const plain = strip(s); let n = 0;
      const type = () => {
        n++;
        tb.innerHTML = html + prompt + plain.slice(0, n).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<span class="caret"></span>';
        if (n < plain.length) setTimeout(type, 28 + Math.random() * 40);
        else { html += prompt + s + '\n'; setTimeout(() => runLine(k + 1), 450); }
      };
      setTimeout(type, 500);
    };
    runLine(0);
  }

  /* background: drifting network */
  const cv = document.getElementById('bg'); const ctx = cv.getContext('2d');
  let W, H, pts = [], dpr = Math.min(devicePixelRatio || 1, 2);
  const cols = ['#17C3B2', '#B472C0', '#E8823F'];
  function size() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    const count = Math.round(Math.min(70, innerWidth / 20));
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .25 * dpr, vy: (Math.random() - .5) * .25 * dpr,
      c: cols[Math.floor(Math.random() * 3)]
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const max = 140 * dpr;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      if (!reduce) { a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1; }
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < max) { ctx.strokeStyle = `rgba(164,90,169,${(1 - d / max) * .35})`; ctx.lineWidth = dpr * .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = a.c; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(a.x, a.y, 1.6 * dpr, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (!reduce && !document.hidden) requestAnimationFrame(draw);
  }
  size(); draw();
  addEventListener('resize', () => { size(); if (reduce) draw(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce) draw(); });
})();
