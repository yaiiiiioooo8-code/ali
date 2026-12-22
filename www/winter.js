// ===== WINTER.JS — الحفظ الثابت + تصحيح ألوان الثيمات =====
(function() {
  'use strict';

  let snowOn = localStorage.getItem('snowOn') !== '0';
  let lightsOn = localStorage.getItem('lightsOn') !== '0';
  let musicOn = localStorage.getItem('musicOn') === '1';
  let bgMode = localStorage.getItem('bgMode') || 'default';
  let customBg = localStorage.getItem('customBg') || '';
  let customThemes = JSON.parse(localStorage.getItem('customThemes') || '[]');

  let musicAudio = new Audio('./song.mp3');
  musicAudio.loop = true;
  musicAudio.volume = 0.55;

  // ===== قائمة الثيمات الصحيحة (كل دائرة تطابق لونها الحقيقي) =====
  const MY_THEMES = [
    {name:'أخضر ليموني', bg:'#070b1d', card:'#24103f', card2:'#3b1d63', accent:'#b7f34a', nav:'#1c0b33', txt:'#fff'},
    {name:'ذهبي',       bg:'#0a1428', card:'#12233f', card2:'#1b3358', accent:'#ffd166', nav:'#0d1b33', txt:'#fff'},
    {name:'وردي',       bg:'#1d0a18', card:'#38142c', card2:'#55203f', accent:'#ff9ecb', nav:'#2a0f22', txt:'#fff'},
    {name:'أخضر',       bg:'#06180f', card:'#0d2b1a', card2:'#16402a', accent:'#7CFC9A', nav:'#092114', txt:'#fff'},
    {name:'أسود',       bg:'#000000', card:'#161616', card2:'#262626', accent:'#ffffff', nav:'#0d0d0d', txt:'#fff'},
    {name:'أبيض',       bg:'#ffffff', card:'#f2f2f7', card2:'#e3e3ec', accent:'#7c3aed', nav:'#ffffff', txt:'#14141c'},
    {name:'ذهبي فاتح',  bg:'#f6efe2', card:'#efe2cb', card2:'#e0cda6', accent:'#a8741a', nav:'#efe2cb', txt:'#3b2d1a'},
    {name:'أزرق',       bg:'#0d0d1a', card:'#1a1a33', card2:'#25254a', accent:'#00d4ff', nav:'#0a0a15', txt:'#fff'},
    {name:'أحمر',       bg:'#1a0a0a', card:'#3d1515', card2:'#5c1f1f', accent:'#ff6b6b', nav:'#2a0808', txt:'#fff'},
    {name:'أخضر فاتح',  bg:'#0a1a0a', card:'#1a3d1a', card2:'#1f5c1f', accent:'#4dff88', nav:'#081a08', txt:'#fff'},
    {name:'وردي فاتح',  bg:'#1a0a1a', card:'#3d153d', card2:'#5c1f5c', accent:'#ff7bff', nav:'#2a082a', txt:'#fff'},
    {name:'أصفر',       bg:'#1a1a0a', card:'#3d3d15', card2:'#5c5c1f', accent:'#ffff4d', nav:'#2a2a08', txt:'#fff'}
  ];

  // ===== تطبيق الخلفية =====
  function applyBackground() {
    let st = document.getElementById('bgStrongStyle');
    if (!st) {
      st = document.createElement('style');
      st.id = 'bgStrongStyle';
      document.head.appendChild(st);
    }

    if (bgMode === 'theme') {
      let bgColor = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#070b1d';
      st.textContent = `html, body { background: ${bgColor} !important; }`;
      return;
    }
    if (bgMode === 'custom' && customBg) {
      st.textContent = `html, body { background: url('${customBg}') center/cover no-repeat fixed !important; }`;
      return;
    }
    st.textContent = `html, body { background: url('./bg.jpg') center/cover no-repeat fixed !important; }`;
  }

  function liftContent() {
    if (document.getElementById('liftStyle')) return;
    let st = document.createElement('style');
    st.id = 'liftStyle';
    st.textContent = `
      #app, .page { position: relative !important; z-index: 10 !important; background: transparent !important; }
      nav { z-index: 100 !important; }
      .card { background: rgba(36,16,63,0.75) !important; backdrop-filter: blur(8px) !important; position: relative !important; z-index: 11 !important; }
    `;
    document.head.appendChild(st);
  }

  // ===== تطبيق ثيم معين بالكامل =====
  function applyThemeColors(t) {
    document.documentElement.style.setProperty('--bg', t.bg);
    document.documentElement.style.setProperty('--card', t.card);
    document.documentElement.style.setProperty('--card2', t.card2);
    document.documentElement.style.setProperty('--accent', t.accent);
    document.documentElement.style.setProperty('--nav', t.nav);
    document.documentElement.style.setProperty('--txt', t.txt);
    bgMode = 'theme';
    localStorage.setItem('bgMode', 'theme');
    localStorage.setItem('activeThemeIdx', MY_THEMES.indexOf(t));
    applyBackground();
    liftContent();
    renderThemes();
    addControls();
  }

  // ===== تغيير الخلفية =====
  window.pickCustomBg = function() {
    let inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.style.cssText = 'position:fixed;top:-1000px;left:-1000px;';
    document.body.appendChild(inp);
    inp.onchange = () => {
      let f = inp.files && inp.files[0];
      if (!f) { inp.remove(); return; }
      if (f.size > 5000000) { alert('الصورة كبيرة جداً'); inp.remove(); return; }
      let r = new FileReader();
      r.onload = e => {
        customBg = e.target.result;
        try {
          localStorage.setItem('customBg', customBg);
        } catch(err) {
          alert('الصورة كبيرة');
          inp.remove();
          return;
        }
        bgMode = 'custom';
        localStorage.setItem('bgMode', 'custom');
        applyBackground();
        liftContent();
        addControls();
        inp.remove();
        alert('✅ تم تغيير الخلفية');
      };
      r.onerror = () => { alert('فشل'); inp.remove(); };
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
    liftContent();
    addControls();
  };

  // ===== الثلج =====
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
    for (let i = 0; i < 60; i++) {
      let size = 2 + Math.random() * 6;
      let flake = document.createElement('div');
      let left = Math.random() * 100;
      let duration = 16 + Math.random() * 14;
      let delay = -Math.random() * 25;
      let drift = (Math.random() - 0.5) * 40;
      let opacity = 0.3 + Math.random() * 0.5;
      flake.style.cssText = `
        position:absolute;top:-10px;left:${left}%;
        width:${size}px;height:${size}px;
        background:radial-gradient(circle, #fff 0%, rgba(255,255,255,0.85) 50%, rgba(255,255,255,0) 100%);
        border-radius:50%;opacity:${opacity};
        filter:blur(${size > 4 ? 1 : 0.5}px);
        animation:winterFallReal ${duration}s linear ${delay}s infinite;
      `;
      flake.style.setProperty('--drift', drift + 'px');
      c.appendChild(flake);
    }
  }

  // ===== الأضواء =====
  function addLights() {
    let c = document.getElementById('xmasLights');
    if (!c) {
      c = document.createElement('div');
      c.id = 'xmasLights';
      c.style.cssText = 'position:fixed;top:0;right:0;left:0;height:90px;pointer-events:none;z-index:9999;overflow:hidden;';
      document.body.appendChild(c);
    }
    c.innerHTML = '';
    if (!lightsOn) return;
    const colors = ['#ff4d4d','#ffd24d','#4dff88','#4dc3ff','#e64dff','#ffffff'];
    const count = 12;
    for (let i = 0; i < count; i++) {
      let color = colors[i % colors.length];
      let left = (i / (count - 1)) * 100;
      let drop = 15 + Math.sin(i * 1.3) * 12;
      let wire = document.createElement('div');
      wire.style.cssText = `position:absolute;top:0;left:${left}%;width:1px;height:${drop}px;background:rgba(170,200,255,0.3);transform:translateX(-50%);`;
      let bulb = document.createElement('div');
      bulb.style.cssText = `
        position:absolute;top:${drop}px;left:${left}%;
        width:10px;height:16px;
        background:radial-gradient(ellipse at 50% 30%, #fff 0%, ${color} 60%, ${color}aa 100%);
        border-radius:50% 50% 45% 45%;
        box-shadow:0 0 6px ${color},0 0 12px ${color};
        transform:translateX(-50%);
        animation:xmasLight ${3 + Math.random()*2}s ease-in-out ${-Math.random()*3}s infinite alternate;
      `;
      let glow = document.createElement('div');
      glow.style.cssText = `
        position:absolute;top:${drop - 6}px;left:${left}%;
        width:100px;height:100px;
        background:radial-gradient(circle, ${color}33 0%, ${color}11 40%, transparent 70%);
        transform:translateX(-50%);pointer-events:none;
        animation:xmasGlow ${3 + Math.random()*2}s ease-in-out ${-Math.random()*3}s infinite alternate;
      `;
      c.appendChild(wire); c.appendChild(bulb); c.appendChild(glow);
    }
  }

  // ===== الموسيقى =====
  function updateMusicButton() {
    let btn = document.getElementById('musicBtn');
    if (btn) btn.textContent = musicOn ? '⏸️ إيقاف الأغنية' : '🎵 تشغيل الأغنية';
  }
  function playMusic() {
    musicAudio.play().then(() => { musicOn = true; localStorage.setItem('musicOn','1'); updateMusicButton(); })
      .catch(() => alert('اضغط مرة ثانية'));
  }
  function pauseMusic() {
    musicAudio.pause(); musicOn = false; localStorage.setItem('musicOn','0'); updateMusicButton();
  }
  window.toggleMusic = function() { if (musicOn) pauseMusic(); else playMusic(); };

  // ===== زر ＋ =====
  window.pickCustomTheme = function() {
    let inp = document.createElement('input');
    inp.type = 'color';
    inp.value = '#3b1d63';
    inp.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:150px;height:150px;z-index:99999;border-radius:50%;border:5px solid #fff;box-shadow:0 0 30px rgba(0,0,0,.7);';
    document.body.appendChild(inp);
    
    inp.oninput = () => {
      document.documentElement.style.setProperty('--bg', inp.value);
      document.documentElement.style.setProperty('--card', inp.value);
      document.documentElement.style.setProperty('--card2', inp.value);
      document.documentElement.style.setProperty('--accent', '#ffffff');
      document.documentElement.style.setProperty('--nav', inp.value);
      document.documentElement.style.setProperty('--txt', '#ffffff');
      bgMode = 'theme';
      localStorage.setItem('bgMode', 'theme');
      applyBackground();
    };
    
    inp.onchange = () => {
      let color = inp.value;
      let name = prompt('اسم الثيم') || 'ثيم ' + (customThemes.length + 1);
      customThemes.push({name, color});
      localStorage.setItem('customThemes', JSON.stringify(customThemes));
      renderThemes();
      addControls();
      inp.remove();
      alert('✅ تم إضافة الثيم: ' + name);
    };
    
    inp.onblur = () => setTimeout(() => { if (inp.parentNode) inp.remove(); }, 300);
    inp.click();
  };

  window.applyCustomTheme = function(idx) {
    let t = customThemes[idx];
    if (!t) return;
    document.documentElement.style.setProperty('--bg', t.color);
    document.documentElement.style.setProperty('--card', t.color);
    document.documentElement.style.setProperty('--card2', t.color);
    document.documentElement.style.setProperty('--accent', '#ffffff');
    document.documentElement.style.setProperty('--nav', t.color);
    document.documentElement.style.setProperty('--txt', '#ffffff');
    bgMode = 'theme';
    localStorage.setItem('bgMode', 'theme');
    localStorage.setItem('activeCustomIdx', idx);
    applyBackground();
    liftContent();
    renderThemes();
    addControls();
  };

  window.deleteCustomTheme = function(idx) {
    if (!confirm('حذف؟')) return;
    customThemes.splice(idx, 1);
    localStorage.setItem('customThemes', JSON.stringify(customThemes));
    renderThemes();
    addControls();
  };

  // ===== توليد الثيمات =====
  function renderThemes() {
    let grid = document.getElementById('themesGrid');
    if (!grid) return;

    let activeIdx = +localStorage.getItem('activeThemeIdx') || 0;

    let base = MY_THEMES.map((t, j) =>
      `<button class="themeBtn ${j===activeIdx?'active':''}" style="background:linear-gradient(135deg,${t.card2} 50%,${t.accent} 50%)" onclick="window.applyTheme(${j})" title="${t.name}"></button>`
    ).join('');

    let custom = customThemes.map((t, j) =>
      `<button class="themeBtn custom" style="background:${t.color}" onclick="window.applyCustomTheme(${j})" oncontextmenu="window.deleteCustomTheme(${j});return false" title="${t.name}">${t.name[0]}</button>`
    ).join('');

    grid.innerHTML = base + custom +
      `<button class="themeBtn add" style="background:linear-gradient(135deg,#666,#999)" onclick="window.pickCustomTheme()" title="إضافة ثيم">＋</button>`;
  }

  // ===== أزرار التحكم =====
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

  window.toggleSnow = function() { snowOn = !snowOn; localStorage.setItem('snowOn', snowOn?'1':'0'); addSnow(); addControls(); };
  window.toggleLights = function() { lightsOn = !lightsOn; localStorage.setItem('lightsOn', lightsOn?'1':'0'); addLights(); addControls(); };

  // ===== CSS =====
  function addStyles() {
    if (document.getElementById('winterStyles')) return;
    const s = document.createElement('style');
    s.id = 'winterStyles';
    s.textContent = `
      @keyframes winterFallReal {
        0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; }
        10% { opacity: 1; } 90% { opacity: 1; }
        100% { transform: translateY(110vh) translateX(var(--drift, 0)) rotate(360deg); opacity: 0; }
      }
      @keyframes xmasLight {
        0% { opacity: 0.35; box-shadow: 0 0 4px currentColor, 0 0 8px currentColor; }
        50% { opacity: 0.55; }
        100% { opacity: 0.85; box-shadow: 0 0 8px currentColor, 0 0 16px currentColor, 0 0 24px currentColor; }
      }
      @keyframes xmasGlow {
        0% { opacity: 0.2; transform: translateX(-50%) scale(0.8); }
        50% { opacity: 0.35; transform: translateX(-50%) scale(1); }
        100% { opacity: 0.55; transform: translateX(-50%) scale(1.15); }
      }
      body { padding-top: 90px !important; }
      .themeBtn { width:48px; height:48px; border-radius:50%; border:3px solid transparent; cursor:pointer; transition:transform .2s; font-weight:800; color:#fff; font-size:14px; display:flex; align-items:center; justify-content:center; }
      .themeBtn:active { transform: scale(.9); }
      .themeBtn.custom { border-color: rgba(255,255,255,.3); }
      .themeBtn.add { font-size:22px; border-color: rgba(255,255,255,.4); }
      .themeBtn.active { border-color: #fff; transform: scale(1.1); box-shadow: 0 0 15px rgba(255,255,255,0.5); }
    `;
    document.head.appendChild(s);
  }

  // ===== عند اختيار ثيم =====
  window.applyTheme = function(i) {
    let t = MY_THEMES[i];
    if (!t) return;
    applyThemeColors(t);
  };

  // ===== منع app.js من تغيير الثيم =====
  function disableOldTheme() {
    // إذا app.js يعيد تعريف applyTheme، نجبره على استخدام نسختنا
    Object.defineProperty(window, 'THEMES', {
      get: function() { return MY_THEMES; },
      set: function() {}
    });
  }

  // ===== مدة الدخول 3 ثواني =====
  function shortenSplash() {
    let splash = document.getElementById('splash');
    if (!splash) return;
    setTimeout(() => {
      splash.classList.add('hide');
      setTimeout(() => {
        if (splash && splash.parentNode) splash.remove();
        let app = document.getElementById('app');
        if (app) app.classList.remove('hidden');
      }, 800);
    }, 3000);
  }

  // ===== استعادة الحالة عند الدخول =====
  function restoreState() {
    let savedBgMode = localStorage.getItem('bgMode') || 'default';
    let savedCustomBg = localStorage.getItem('customBg') || '';
    let activeIdx = +localStorage.getItem('activeThemeIdx') || 0;

    if (savedBgMode === 'custom' && savedCustomBg) {
      bgMode = 'custom';
      customBg = savedCustomBg;
      applyBackground();
    } else if (savedBgMode === 'theme') {
      bgMode = 'theme';
      let t = MY_THEMES[activeIdx];
      if (t) applyThemeColors(t);
    } else {
      bgMode = 'default';
      applyBackground();
    }
  }

  // ===== التشغيل =====
  function init() {
    addStyles();
    liftContent();
    addSnow();
    addLights();
    renderThemes();
    addControls();
    restoreState();
    if (musicOn) { musicOn = false; localStorage.setItem('musicOn','0'); }
    updateMusicButton();
    shortenSplash();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // إعادة تطبيق الحالة بعد 1.5 ثانية (حتى لو app.js حاول يغيرها)
  setTimeout(restoreState, 1500);
  setTimeout(restoreState, 3000);

  console.log('✅ Winter.js loaded');
})();
