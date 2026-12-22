// ===== WINTER.JS — ثلج + أضواء كرسمس + صوت مطر + جو شتاء =====
(function() {
  'use strict';

  // 1. صوت المطر
  const RAIN_URLS = [
    'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73467.mp3',
    'https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3',
    'https://www.soundjay.com/nature/sounds/rain-01.mp3'
  ];
  let rainAudio = null, rainStarted = false;

  function tryRain() {
    if (rainStarted) return;
    rainStarted = true;
    let idx = 0;
    function tryNext() {
      if (idx >= RAIN_URLS.length) return;
      let url = RAIN_URLS[idx++];
      rainAudio = new Audio(url);
      rainAudio.loop = true;
      rainAudio.volume = 0.35;
      rainAudio.play().catch(() => tryNext());
    }
    tryNext();
  }

  // 2. تساقط الثلج ❄
  function addSnow() {
    const c = document.createElement('div');
    c.id = 'winterSnow';
    c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9997;overflow:hidden;';
    document.body.appendChild(c);
    for (let i = 0; i < 50; i++) {
      let f = document.createElement('div');
      f.textContent = '❄';
      f.style.cssText = `
        position:absolute;top:-20px;
        left:${Math.random()*100}%;
        font-size:${6 + Math.random()*14}px;
        color:#fff;opacity:${0.4 + Math.random()*0.5};
        animation:winterFall ${6 + Math.random()*12}s linear ${-Math.random()*15}s infinite;
        text-shadow:0 0 8px rgba(200,230,255,0.9);
      `;
      c.appendChild(f);
    }
  }

  // 3. أضواء كرسمس متدلية في أعلى الشاشة 🎄✨
  function addLights() {
    const c = document.createElement('div');
    c.id = 'xmasLights';
    c.style.cssText = 'position:fixed;top:0;right:0;left:0;height:70px;pointer-events:none;z-index:9999;overflow:hidden;';
    document.body.appendChild(c);

    const colors = ['#ff3b3b', '#ffd93b', '#3bff6b', '#3bb8ff', '#ff6bff', '#ffffff'];
    const count = 18;

    for (let i = 0; i < count; i++) {
      let light = document.createElement('div');
      let color = colors[i % colors.length];
      let left = (i / (count - 1)) * 100;

      // السلك المتدلي (شكل منحني)
      let drop = 20 + Math.sin(i * 1.2) * 12 + Math.random() * 8;

      // الضوء نفسه
      light.style.cssText = `
        position:absolute;
        top:${drop}px;
        left:${left}%;
        width:14px;height:14px;
        border-radius:50%;
        background:${color};
        box-shadow:
          0 0 10px ${color},
          0 0 20px ${color},
          0 0 30px ${color};
        transform:translateX(-50%);
        animation:xmasBlink ${1.2 + Math.random()*1.5}s ease-in-out ${-Math.random()*2}s infinite alternate;
      `;

      // السلك (خط خفيف فوق الضوء)
      let wire = document.createElement('div');
      wire.style.cssText = `
        position:absolute;
        top:0;
        left:${left}%;
        width:2px;
        height:${drop}px;
        background:rgba(170,200,255,0.4);
        transform:translateX(-50%);
      `;

      c.appendChild(wire);
      c.appendChild(light);
    }
  }

  // 4. CSS
  function addStyles() {
    const s = document.createElement('style');
    s.textContent = `
      @keyframes winterFall {
        0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
      }
      @keyframes xmasBlink {
        0% { opacity: 0.4; filter: brightness(0.8); }
        100% { opacity: 1; filter: brightness(1.4); }
      }
      body {
        background-image:
          radial-gradient(circle at 20% 30%, rgba(100,150,255,0.08) 0%, transparent 50%),
          radial-gradient(circle at 80% 70%, rgba(183,243,74,0.06) 0%, transparent 50%) !important;
        padding-top: 90px !important;
      }
    `;
    document.head.appendChild(s);
  }

  // 5. الصوت
  function initRain() {
    const start = () => {
      tryRain();
      document.removeEventListener('click', start);
      document.removeEventListener('touchstart', start);
    };
    document.addEventListener('click', start);
    document.addEventListener('touchstart', start);
    setTimeout(() => { if (!rainStarted) tryRain(); }, 1500);
  }

  // 6. التشغيل
  function init() {
    addStyles();
    addSnow();
    addLights();
    initRain();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
