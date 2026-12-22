// ===== PATCH.JS — إصلاح شامل للتحميلات =====
(function() {
  'use strict';

  // انتظر تحميل app.js
  function waitForApp() {
    if (typeof window.drawDownloads === 'function' && typeof window.downloadFile === 'function') {
      fixAll();
    } else {
      setTimeout(waitForApp, 200);
    }
  }

  function fixAll() {
    // 1. دالة تحميل آمنة (بدون crash)
    window.downloadFile = async function(url, filename, mode) {
      try {
        if (!window.Capacitor || !window.Capacitor.Plugins || !window.Capacitor.Plugins.Filesystem) {
          let a = document.createElement('a');
          a.href = url; a.download = filename; a.click();
          return;
        }

        const Filesystem = window.Capacitor.Plugins.Filesystem;
        const blob = await (await fetch(url)).blob();
        const base64 = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result.split(',')[1]);
          r.onerror = rej;
          r.readAsDataURL(blob);
        });

        const dir = mode === 'inside' ? 'DATA' : 'EXTERNAL';
        const safeName = filename.replace(/[^\w.\-]+/g, '_');
        const path = 'downloads/' + safeName;

        const result = await Filesystem.writeFile({
          path: path,
          data: base64,
          directory: dir,
          recursive: true
        });

        if (mode === 'inside') {
          let fileUrl = result.uri;
          if (window.Capacitor.convertFileSrc) {
            fileUrl = window.Capacitor.convertFileSrc(result.uri);
          }
          const type = filename.match(/\.(mp4|webm|mov|m4v)$/i) ? 'video'
                    : filename.match(/\.pdf$/i) ? 'pdf' : 'file';

          let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
          if (!dl.some(d => d.localPath === fileUrl)) {
            dl.unshift({
              localPath: fileUrl,
              realPath: path,
              name: filename,
              type: type,
              size: blob.size || 0,
              date: Date.now()
            });
            localStorage.setItem('downloads', JSON.stringify(dl));
          }
          drawDownloads();
          alert('✅ تم التحميل داخل التطبيق: ' + filename + '\n📱 يشتغل بدون نت');
        } else {
          alert('✅ تم الحفظ على الجهاز: ' + filename + '\n📂 شوفه في مجلد Downloads');
        }
      } catch(e) {
        alert('❌ فشل: ' + e.message);
      }
    };

    // 2. حذف آمن (بدون إغلاق التطبيق)
    window.removeDownload = function(i) {
      if (!confirm('حذف الملف؟')) return;
      let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
      const d = dl[i];
      if (d && d.realPath && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
        try {
          window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {});
        } catch(e) {}
      }
      dl.splice(i, 1);
      localStorage.setItem('downloads', JSON.stringify(dl));
      drawDownloads();
    };

    // 3. حذف الكل
    window.clearDownloads = function() {
      let dl = JSON.parse(localStorage.getItem('downloads') || '[]');
      if (!dl.length) return;
      if (!confirm('حذف كل التحميلات؟')) return;
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
        dl.forEach(d => {
          if (d.realPath) {
            try {
              window.Capacitor.Plugins.Filesystem.deleteFile({ path: d.realPath }).catch(() => {});
            } catch(e) {}
          }
        });
      }
      localStorage.setItem('downloads', '[]');
      drawDownloads();
    };

    // 4. تصميم قائمة التحميلات مثل الصورة
    window.drawDownloads = function() {
      const el = document.getElementById('downloadsList');
      if (!el) return;
      let dl = JSON.parse(localStorage.getItem('downloads') || '[]');

      const totalSize = dl.reduce((sum, d) => sum + (d.size || 0), 0);
      const sizeText = totalSize > 0 ? (totalSize / 1048576).toFixed(1) + ' MB' : '0 MB';

      const header = `
        <div class="card" style="margin-bottom:14px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <div>
              <div style="font-size:14px;opacity:.7">المساحة المستخدمة</div>
              <div style="font-size:24px;font-weight:900;color:var(--accent)">${sizeText}</div>
            </div>
            <div style="font-size:30px">📊</div>
          </div>
          <div style="margin-top:10px;font-size:12px;opacity:.6">${dl.length} ملف محفوظ</div>
        </div>
      `;

      if (!dl.length) {
        el.innerHTML = header + '<p style="text-align:center;opacity:.6;padding:30px">ماكو تحميلات بعد<br><small>اضغط 💾 داخل التطبيق على أي فيديو أو PDF</small></p>';
        return;
      }

      el.innerHTML = header + dl.map((d, i) => `
        <div class="card" style="padding:14px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <div style="flex:1">
              <div style="font-weight:800;font-size:14px">${d.type === 'video' ? '🎬' : d.type === 'pdf' ? '📄' : '📎'} ${d.name}</div>
              <div style="font-size:11px;opacity:.5;margin-top:2px">${new Date(d.date).toLocaleDateString('ar-IQ')} • بدون نت ✅</div>
            </div>
            <button onclick="removeDownload(${i})" style="background:#e53935;color:#fff;border:none;width:36px;height:36px;border-radius:50%;font-size:16px;cursor:pointer">🗑</button>
          </div>
          ${d.type === 'video'
            ? `<video src="${d.localPath}" controls style="width:100%;border-radius:14px"></video>`
            : `<a class="dl" href="${d.localPath}" target="_blank" style="display:block;text-align:center;padding:12px;background:var(--accent);color:#111;border-radius:12px;text-decoration:none;font-weight:800">📄 فتح الملف</a>`
          }
        </div>
      `).join('');
    };

    // 5. إعادة رسم القائمة عند فتح صفحة التحميلات
    const origShowPage = window.showPage;
    window.showPage = function(id, el) {
      origShowPage(id, el);
      if (id === 'downloads') drawDownloads();
    };

    console.log('✅ patch.js applied');
  }

  waitForApp();
})();
