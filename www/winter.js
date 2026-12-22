// ===== WINTER.JS — ثلج + أضواء + أغنية =====
(function() {
  'use strict';

  // الحالة (محفوظة في localStorage)
  let snowOn = localStorage.getItem('snowOn') !== '0';
  let lightsOn = localStorage.getItem('lightsOn') !== '0';
  let musicOn = localStorage.getItem('musicOn') === '1';

  let musicAudio = new Audio('./song.mp3');
  musicAudio.loop = true;
  musicAudio.volume = 0.6;

  // ===== 1. الثلج =====
  function addSnow() {
    let c = document.getElementById('winterSnow');
    if (!c) {
      c = document.createElement('div');
      c.id = 'winterSnow';
      c.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9997;overflow:hidden;';
      document.body.appendChild(c);
    }
    c.innerHTML = '';
    if (!snowOn) return;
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

  // ===== 2. أضواء كرسمس =====
  function addLights() {
    let c = document.getElementById('xmasLights');
    if (!c) {
      c = document.createElement('div');
      c.id = 'xmasLights';
      c.style.cssText = 'position:fixed;top:0;right:0;left:0;height:75px;pointer-events:none;z-index:9999;overflow:hidden;';
      document.body.appendChild(c);
    }
    c.innerHTML = '';
    if (!lightsOn) return;
    const colors = ['#ff3b3b', '#ffd93b', '#3bff6b', '#3bb8ff', '#ff6bff', '#ffffff'];
    const count = 20;
    for (let i = 0; i < count; i++) {
      let color = colors[i % colors.length];
      let left = (i / (count - 1)) * 100;
      let drop = 18 + Math.sin(i * 1.2) * 14 + Math.random() * 8;
      
      let wire = document.createElement('div');
      wire.style.cssText = `
        position:absolute;top:0;left:${left}%;
        width:2px;height:${drop}px;
        background:rgba(170,200,255,0.45);
        transform:translateX(-50%);
      `;
      
      let light = document.createElement('div');
      light.style.cssText = `
        position:absolute;top:${drop}px;left:${left}%;
        width:15px;height:15px;border-radius:50%;
        background:${color};
        box-shadow:0 0 10px ${color},0 0 20px ${color},0 0 35px ${color};
        transform:translateX(-50%);
        animation:xmasBlink ${1.2 + Math.random()*1.5}s ease-in-out ${-Math.random()*2}s infinite alternate;
      `;
      c.appendChild(wire);
      c.appendChild(light);
    }
  }

  // ===== 3. الموسيقى =====
  function updateMusicButton() {
    let btn = document.getElementById('musicBtn');
    if (btn) btn.textContent = musicOn ? '⏸️ إيقاف الأغنية' : '🎵 تشغيل الأغنية';
  }

  function playMusic() {
    musicAudio.play().then(() => {
      musicOn = true;
      localStorage.setItem('musicOn', '1');
      updateMusicButton();
    }).catch(() => {
      alert('اضغط مرة ثانية لتشغيل الأغنية');
    });
  }

  function pauseMusic() {
    musicAudio.pause();
    musicOn = false;
    localStorage.setItem('musicOn', '0');
    updateMusicButton();
  }

  window.toggleMusic = function() {
    if (musicOn) pauseMusic();
    else playMusic();
  };

  // ===== 4. أزرار التحكم =====
  function addControls() {
    let grid = document.getElementById('themesGrid');
    if (!grid || !grid.parentElement) return;
    
    let box = document.getElementById('winterControls');
    if (!box) {
      box = document.createElement('div');
      box.id = 'winterControls';
      box.style.cssText = 'margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;';
      grid.parentElement.appendChild(box);
    }
    
    box.innerHTML = `
      <button class="btn small" onclick="window.toggleSnow()" style="flex:1">
        ${snowOn ? '❄️ إيقاف الثلج' : '❄️ تشغيل الثلج'}
      </button>
      <button class="btn small" onclick="window.toggleLights()" style="flex:1">
        ${lightsOn ? '💡 إيقاف الأضواء' : '💡 تشغيل الأضواء'}
      </button>
      <button class="btn small" id="musicBtn" onclick="window.toggleMusic()" style="flex:1;width:100%">
        ${musicOn ? '⏸️ إيقاف الأغنية' : '🎵 تشغيل الأغنية'}
      </button>
    `;
  }

  window.toggleSnow = function() {
    snowOn = !snowOn;
    localStorage.setItem('snowOn', snowOn ? '1' : '0');
    addSnow();
    addControls();
  };

  window.toggleLights = function() {
    lightsOn = !lightsOn;
    localStorage.setItem('lightsOn', lightsOn ? '1' : '0');
    addLights();
    addControls();
  };

  // ===== 5. CSS =====
  function addStyles() {
    if (document.getElementById('winterStyles')) return;
    const s = document.createElement('style');
    s.id = 'winterStyles';
    s.textContent = `
      @keyframes winterFall {
        0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
        10% { opacity: 1; } 90% { opacity: 1; }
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

  // ===== 6. التشغيل =====
  function init() {
    addStyles();
    addSnow();
    addLights();
    addControls();
    
    // الأغنية: لا تشتغل تلقائياً (حسب طلبك)
    // إذا كانت الحالة "مفعلة" سابقاً، لا نشغلها — المستخدم يضغط
    if (musicOn) {
      // ما نشغل تلقائياً، بس نخلي الزر يقول "إيقاف"
      // عشان المستخدم يضغط ويشغل
      musicOn = false;
      localStorage.setItem('musicOn', '0');
    }
    updateMusicButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
