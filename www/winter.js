// ===== WINTER.JS — خلفية + أضواء حقيقية + ثلج بطيء =====
(function() {
  'use strict';

  let snowOn = localStorage.getItem('snowOn') !== '0';
  let lightsOn = localStorage.getItem('lightsOn') !== '0';
  let musicOn = localStorage.getItem('musicOn') === '1';
  let bgMode = localStorage.getItem('bgMode') || 'default'; // default | custom | theme
  let customBg = localStorage.getItem('customBg') || '';

  let musicAudio = new Audio('./song.mp3');
  musicAudio.loop = true;
  musicAudio.volume = 0.55;

  // ===== 1. الخلفية =====
  function applyBackground() {
    let bgLayer = document.getElementById('bgLayer');
    if (!bgLayer) {
      bgLayer = document.createElement('div');
      bgLayer.id = 'bgLayer';
      bgLayer.style.cssText = 'position:fixed;inset:0;z-index:-2;background-size:cover;background-position:center;transition:opacity .6s ease;';
      document.body.prepend(bgLayer);
    }
    let overlay = document.getElementById('bgOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'bgOverlay';
      overlay.style.cssText = 'position:fixed;inset:0;z-index:-1;background:rgba(5,10,25,0.55);pointer-events:none;';
      document.body.prepend(overlay);
    }

    if (bgMode === 'theme') {
      bgLayer.style.backgroundImage = 'none';
      overlay.style.background = 'transparent';
      return;
    }

    if (bgMode === 'custom' && customBg) {
      bgLayer.style.backgroundImage = `url('${customBg}')`;
      overlay.style.background = 'rgba(5,10,25,0.55)';
      return;
    }

    // default
    bgLayer.style.backgroundImage = `url('./bg.jpg')`;
    overlay.style.background = 'rgba(5,10,25,0.55)';
  }

  window.pickCustomBg = function() {
    let inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.onchange = () => {
      let f = inp.files[0];
      if (!f) return;
      if (f.size > 4000000) {
        alert('الصورة كبيرة، اختر صورة أصغر');
        return;
      }
      let r = new FileReader();
      r.onload = e => {
        customBg = e.target.result;
        localStorage.setItem('customBg', customBg);
        bgMode = 'custom';
        localStorage.setItem('bgMode', 'custom');
        applyBackground();
        addControls();
        alert('✅ تم تغيير الخلفية');
      };
      r.readAsDataURL(f);
    };
    inp.click();
  };

  window.resetBg = function() {
    bgMode = 'default';
    localStorage.setItem('bgMode', 'default');
    customBg = '';
    localStorage.removeItem('customBg');
    applyBackground();
    addControls();
  };

  // ===== 2. الثلج (بطيء) =====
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
    for (let i = 0; i < 45; i++) {
      let f = document.createElement('div');
      f.textContent = '❄';
      f.style.cssText = `
        position:absolute;top:-20px;
        left:${Math.random()*100}%;
        font-size:${6 + Math.random()*12}px;
        color:#fff;opacity:${0.35 + Math.random()*0.45};
        animation:winterFall ${14 + Math.random()*12}s linear ${-Math.random()*20}s infinite;
        text-shadow:0 0 8px rgba(200,230,255,0.8);
      `;
      c.appendChild(f);
    }
  }

  // ===== 3. أضواء حقيقية =====
  function addLights() {
    let c = document.getElementById('xmasLights');
    if (!c) {
      c = document.createElement('div');
      c.id = 'xmasLights';
      c.style.cssText = 'position:fixed;top:0;right:0;left:0;height:80px;pointer-events:none;z-index:9999;overflow:hidden;';
      document.body.appendChild(c);
    }
    c.innerHTML = '';
    if (!lightsOn) return;

    const colors = [
      '#ff5555', '#ffcc44', '#55ff88', '#55bbff',
      '#ff66dd', '#ffffff', '#ffaa33', '#66ffee'
    ];
    const count = 16;

    for (let i = 0; i < count; i++) {
      let color = colors[i % colors.length];
      let left = (i / (count - 1)) * 100;
      let drop = 18 + Math.sin(i * 1.3) * 14 + Math.random() * 6;

      // السلك
      let wire = document.createElement('div');
      wire.style.cssText = `
        position:absolute;top:0;left:${left}%;
        width:2px;height:${drop}px;
        background:rgba(170,200,255,0.35);
        transform:translateX(-50%);
      `;

      // المصباح (شكل لمبة حقيقية)
      let bulb = document.createElement('div');
      bulb.style.cssText = `
        position:absolute;top:${drop}px;left:${left}%;
        width:16px;height:22px;
        background:radial-gradient(ellipse at 50% 30%, #fff 0%, ${color} 40%, ${color}88 100%);
        border-radius:50% 50% 45% 45%;
        box-shadow:
          0 0 8px ${color},
          0 0 16px ${color},
          0 0 28px ${color},
          0 0 42px ${color}88;
        transform:translateX(-50%);
        animation:xmasGlow ${1.5 + Math.random()*1.2}s ease-in-out ${-Math.random()*2}s infinite alternate;
      `;

      // توهج خفيف على الحائط
      let glow = document.createElement('div');
      glow.style.cssText = `
        position:absolute;top:${drop+10}px;left:${left}%;
        width:60px;height:60px;
        background:radial-gradient(circle, ${color}33 0%, transparent 70%);
        transform:translateX(-50%);
        pointer-events:none;
      `;

      c.appendChild(wire);
      c.appendChild(bulb);
      c.appendChild(glow);
    }
  }

  // ===== 4. الموسيقى =====
  function updateMusicButton() {
    let btn = document.getElementById('musicBtn');
    if (btn) btn.textContent = musicOn ? '⏸️ إيقاف الأغنية' : '🎵 تشغيل الأغنية';
  }

  function playMusic() {
    musicAudio.play().then(() => {
      musicOn = true;
      localStorage.setItem('musicOn', '1');
      updateMusicButton();
    }).catch(() => alert('اضغط مرة ثانية لتشغيل الأغنية'));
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

  // ===== 5. أزرار التحكم =====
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
      <button class="btn small" onclick="window.pickCustomBg()" style="flex:1;width:100%">
        🖼️ تغيير الخلفية
      </button>
      <button class="btn small del" onclick="window.resetBg()" style="flex:1;width:100%">
        ↺ الخلفية الافتراضية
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

  // ===== 6. CSS =====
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
      @keyframes xmasGlow {
        0% { opacity: 0.7; filter: brightness(0.85); }
        100% { opacity: 1; filter: brightness(1.25); }
      }
      body {
        background-color: #050a19 !important;
        padding-top: 90px !important;
      }
      .card {
        background: rgba(36, 16, 63, 0.75) !important;
        backdrop-filter: blur(8px);
      }
    `;
    document.head.appendChild(s);
  }

  // ===== 7. عند اختيار ثيم =====
  const originalApplyTheme = window.applyTheme;
  window.applyTheme = function(i) {
    bgMode = 'theme';
    localStorage.setItem('bgMode', 'theme');
    applyBackground();
    if (originalApplyTheme) originalApplyTheme(i);
    addControls();
  };

  // ===== 8. التشغيل =====
  function init() {
    addStyles();
    applyBackground();
    addSnow();
    addLights();
    addControls();
    if (musicOn) {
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
