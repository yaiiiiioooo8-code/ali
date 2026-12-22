// ===== PDFOPEN.JS — فتح PDF داخل التطبيق =====
(function() {
  'use strict';

  // انتظر تحميل app.js
  function waitForApp() {
    if (typeof window.renderSubjects === 'function') {
      addOpenButton();
    } else {
      setTimeout(waitForApp, 200);
    }
  }

  function addOpenButton() {
    // ننتظر أول ما renderSubjects تشتغل
    const origRender = window.renderSubjects;
    window.renderSubjects = function() {
      origRender();
      // نضيف زر "فتح" بعد ما ترسم
      setTimeout(addPDFButtons, 100);
    };
  }

  function addPDFButtons() {
    let list = document.getElementById('list');
    if (!list) return;
    
    // نضيف زر "فتح" لكل PDF موجود
    list.querySelectorAll('.pdf-row, div').forEach(div => {
      // ابحث عن زر "تحميل" داخل الـ div
      let dlBtn = div.querySelector('a.dl[download]');
      if (dlBtn && !div.querySelector('.open-pdf-btn')) {
        let openBtn = document.createElement('button');
        openBtn.className = 'dl open-pdf-btn';
        openBtn.textContent = '📄 فتح';
        openBtn.style.background = 'var(--accent)';
        openBtn.style.color = '#111';
        openBtn.onclick = (e) => {
          e.preventDefault();
          let url = dlBtn.href;
          openPDF(url);
        };
        dlBtn.parentNode.insertBefore(openBtn, dlBtn);
      }
    });
  }

  // فتح PDF
  window.openPDF = function(url) {
    // إذا PDF → نفتح في عارض PDF
    let overlay = document.getElementById('pdfOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'pdfOverlay';
      overlay.style.cssText = 'position:fixed;inset:0;background:#111;z-index:9999;display:flex;flex-direction:column;';
      overlay.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:12px;background:#1a1a2e">
          <button onclick="closePDFViewer()" style="background:#e53935;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:800;cursor:pointer;font-family:'Cairo',sans-serif">✕ إغلاق</button>
          <div style="color:#fff;font-weight:800">📄 PDF</div>
          <a href="${url}" download style="background:var(--accent);color:#111;padding:8px 16px;border-radius:8px;text-decoration:none;font-weight:800">⬇ تحميل</a>
        </div>
        <iframe src="${url}" style="flex:1;width:100%;border:none;background:#fff"></iframe>
      `;
      document.body.appendChild(overlay);
    } else {
      overlay.style.display = 'flex';
      overlay.querySelector('iframe').src = url;
    }
  };

  window.closePDFViewer = function() {
    let overlay = document.getElementById('pdfOverlay');
    if (overlay) overlay.style.display = 'none';
  };

  waitForApp();
})();
