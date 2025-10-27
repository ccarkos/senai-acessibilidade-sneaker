// Smooth scroll for anchor nav and buttons, plus Web Speech "play section" feature.
// Accessibility enhancements: announce section changes to screen readers.

document.addEventListener('DOMContentLoaded', () => {
  const links = document.querySelectorAll('a[data-target], .btn.primary');
  const audioButtons = document.querySelectorAll('button.audio');
  const announcer = document.getElementById('sr-announcer');

  // Smooth scroll helper: receives element id or element
  function smoothTo(targetId){
    const el = typeof targetId === 'string' ? document.getElementById(targetId) : targetId;
    if(!el) return;
    el.scrollIntoView({behavior:'smooth', block:'start'});
    // set focus for screen reader and keyboard
    el.setAttribute('tabindex', '-1');
    el.focus({preventScroll:true});
    // Announce
    const title = el.querySelector('h2, h1')?.textContent || el.getAttribute('aria-label') || 'Seção';
    announcer.textContent = `Indo para ${title}`;
  }

  links.forEach(a => {
    a.addEventListener('click', (e) => {
      const target = a.getAttribute('data-target') || a.getAttribute('href').replace('#','');
      if(target){
        e.preventDefault();
        smoothTo(target);
      }
    });
  });

  // Back to top button
  const backTop = document.getElementById('back-to-top');
  if(backTop){
    backTop.addEventListener('click', () => { smoothTo('hero'); });
  }

  // Web Speech: read section text
  function speak(text){
    if(!('speechSynthesis' in window)) {
      alert('Recurso de leitura por voz não suportado neste navegador.');
      return;
    }
    window.speechSynthesis.cancel(); // stop any current
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    u.rate = 1;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  }

  // Collect text inside a section for reading
  audioButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const selector = btn.getAttribute('data-read');
      const section = document.querySelector(selector);
      if(!section) return;
      // Compose text from headings + paragraphs + list items inside
      let textParts = [];
      const h = section.querySelector('h1, h2, h3');
      if(h) textParts.push(h.textContent);
      section.querySelectorAll('p, li, blockquote, figcaption').forEach(node => {
        const t = node.textContent.trim();
        if(t) textParts.push(t);
      });
      const text = textParts.join('. ');
      speak(text);
      // Announce to SR
      announcer.textContent = `Lendo seção ${h ? h.textContent : 'seção'}`;
    });
  });

  // Keyboard: Escape stops speech
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape'){
      if('speechSynthesis' in window) window.speechSynthesis.cancel();
    }
  });

  // Announce section on scroll (when user stops)
  let scrollTimeout;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      const sections = document.querySelectorAll('main section');
      const near = Array.from(sections).map(s => {
        const rect = s.getBoundingClientRect();
        return {s, dist: Math.abs(rect.top)};
      }).sort((a,b)=>a.dist-b.dist)[0];
      if(near && near.s){
        const h = near.s.querySelector('h1, h2');
        if(h) announcer.textContent = `Seção: ${h.textContent}`;
      }
    }, 200);
  }, {passive:true});
});
