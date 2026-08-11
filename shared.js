/* shared.js — runs on every page */
(function(){
  // ── CURSOR ──
  const dot  = document.getElementById('cur-dot');
  const ring = document.getElementById('cur-ring');
  if (dot && ring) {
    let mx=0,my=0,rx=0,ry=0;
    document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
    (function loop(){
      if (dot)  { dot.style.left=mx+'px';  dot.style.top=my+'px'; }
      if (ring) { rx+=(mx-rx)*0.14; ry+=(my-ry)*0.14; ring.style.left=rx+'px'; ring.style.top=ry+'px'; }
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a,button,.card,[data-hover]').forEach(el=>{
      el.addEventListener('mouseenter',()=>document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave',()=>document.body.classList.remove('cursor-hover'));
    });
  }

  // ── NAV SCROLL ──
  const nav = document.querySelector('nav');
  if(nav){
    const onScroll=()=>nav.classList.toggle('scrolled', window.scrollY>40);
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  // ── ACTIVE NAV LINK ──
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a=>{
    const href = a.getAttribute('href');
    if(href === path || (path==='' && href==='index.html')) a.classList.add('active');
  });

  // ── REVEAL ON SCROLL ──
  const revObs = new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in'); });
  },{threshold:0.1});
  document.querySelectorAll('.reveal').forEach(el=>revObs.observe(el));

  // ── PAGE TRANSITION (link clicks) ──
  const pt = document.querySelector('.page-transition');
  if(pt){
    document.querySelectorAll('a[href]').forEach(a=>{
      const href = a.getAttribute('href');
      if(!href || href.startsWith('#') || href.startsWith('mailto') || href.startsWith('http') || a.target==='_blank') return;
      a.addEventListener('click', e=>{
        e.preventDefault();
        pt.style.transition = 'transform 0.4s cubic-bezier(0.7,0,0.3,1)';
        pt.style.transformOrigin = 'top';
        pt.style.transform = 'scaleY(1)';
        setTimeout(()=>{ window.location.href = href; }, 420);
      });
    });
    // Reverse on load
    pt.style.transformOrigin = 'bottom';
    pt.style.transform = 'scaleY(1)';
    requestAnimationFrame(()=>{
      pt.style.transition = 'transform 0.5s cubic-bezier(0.7,0,0.3,1)';
      pt.style.transform = 'scaleY(0)';
    });
  }

  // ── SKILL BAR ANIMATION ──
  const bars = document.querySelectorAll('.skill-fill[data-w]');
  if(bars.length){
    const barObs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting){
          e.target.style.width = e.target.dataset.w;
          barObs.unobserve(e.target);
        }
      });
    },{threshold:0.3});
    bars.forEach(b=>barObs.observe(b));
  }

  // ── COUNTER ANIMATION ──
  const counters = document.querySelectorAll('[data-count]');
  if(counters.length){
    const cObs = new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dec = el.dataset.dec || 0;
        const duration = 1800;
        let start = null;
        const step = ts => {
          if(!start) start=ts;
          const p = Math.min((ts-start)/duration, 1);
          const eased = 1 - Math.pow(1-p,4);
          el.textContent = (target*eased).toFixed(dec) + suffix;
          if(p<1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cObs.unobserve(el);
      });
    },{threshold:0.5});
    counters.forEach(c=>cObs.observe(c));
  }
})();
