/* ==================== print-editor.js ==================== */
(function () {
  const STORAGE_KEY_LAYOUT = 'kpch_locked_print_layout_v1';

  const PRINT_LAYOUT_DEFAULT = {
    marginTop: 1.5,
    marginRight: 1.5,
    marginBottom: 1.5,
    marginLeft: 2.0,
    fontSize: 16,
    lineHeight: 1.35,
    paraSpacing: 6,
    indentSize: 2.5,
    garudaSize: 1.5,
    tablePad: 4,
    fontFamily: "'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif",
    updatedAt: '',
    updatedBy: ''
  };

  let lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let activePrintLayout = { ...PRINT_LAYOUT_DEFAULT };
  let currentOriginalHtml = '';
  let currentPreviewTitle = 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์';
  let currentDocFilename = 'kpch-document';
  let currentOnPrintCallback = null;
  let previewModalInstance = null;

  window.__isPrintingFromPreview = false;

  window.getActivePrintLayout = function () {
    return { ...activePrintLayout };
  };

  function applyPrintLayoutStyles(layout) {
    const cfg = { ...PRINT_LAYOUT_DEFAULT, ...(layout || {}) };
    const root = document.documentElement;
    root.style.setProperty('--p-margin-top', cfg.marginTop + 'cm');
    root.style.setProperty('--p-margin-right', cfg.marginRight + 'cm');
    root.style.setProperty('--p-margin-bottom', cfg.marginBottom + 'cm');
    root.style.setProperty('--p-margin-left', cfg.marginLeft + 'cm');
    root.style.setProperty('--p-font-size', cfg.fontSize + 'pt');
    root.style.setProperty('--p-line-height', String(cfg.lineHeight));
    root.style.setProperty('--p-para-spacing', cfg.paraSpacing + 'px');
    root.style.setProperty('--p-indent-size', cfg.indentSize + 'cm');
    root.style.setProperty('--p-garuda-size', cfg.garudaSize + 'cm');
    root.style.setProperty('--p-table-pad-y', cfg.tablePad + 'px');
    root.style.setProperty('--p-table-pad-x', Math.max(4, Math.round(cfg.tablePad * 1.75)) + 'px');
    root.style.setProperty('--p-font-family', cfg.fontFamily || PRINT_LAYOUT_DEFAULT.fontFamily);

    let styleTag = document.getElementById('dynamicPrintLayoutStyle');
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'dynamicPrintLayoutStyle';
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = `
      @page {
        size: A4 portrait;
        margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm;
      }
    `;
  }

  function syncToolbarInputsFromLayout(layout) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('pp_m_top', layout.marginTop);
    setVal('pp_m_bottom', layout.marginBottom);
    setVal('pp_m_left', layout.marginLeft);
    setVal('pp_m_right', layout.marginRight);
    setVal('pp_font_size', layout.fontSize);
    setVal('pp_line_height', layout.lineHeight);
    setVal('pp_para_spacing', layout.paraSpacing);
    setVal('pp_indent_size', layout.indentSize);
    setVal('pp_garuda_size', layout.garudaSize);
    setVal('pp_table_pad', layout.tablePad);
  }

  function readLayoutFromToolbarInputs() {
    const num = (id, fallback) => {
      const el = document.getElementById(id);
      const v = el ? parseFloat(el.value) : NaN;
      return isNaN(v) ? fallback : v;
    };
    return {
      ...activePrintLayout,
      marginTop: num('pp_m_top', PRINT_LAYOUT_DEFAULT.marginTop),
      marginBottom: num('pp_m_bottom', PRINT_LAYOUT_DEFAULT.marginBottom),
      marginLeft: num('pp_m_left', PRINT_LAYOUT_DEFAULT.marginLeft),
      marginRight: num('pp_m_right', PRINT_LAYOUT_DEFAULT.marginRight),
      fontSize: num('pp_font_size', PRINT_LAYOUT_DEFAULT.fontSize),
      lineHeight: num('pp_line_height', PRINT_LAYOUT_DEFAULT.lineHeight),
      paraSpacing: num('pp_para_spacing', PRINT_LAYOUT_DEFAULT.paraSpacing),
      indentSize: num('pp_indent_size', PRINT_LAYOUT_DEFAULT.indentSize),
      garudaSize: num('pp_garuda_size', PRINT_LAYOUT_DEFAULT.garudaSize),
      tablePad: num('pp_table_pad', PRINT_LAYOUT_DEFAULT.tablePad)
    };
  }

  window.loadSavedPrintLayout = function (remoteConfigObj) {
    let loaded = null;
    if (remoteConfigObj && typeof remoteConfigObj === 'object') {
      loaded = remoteConfigObj;
    } else if (window.SYSTEM_CONFIG && window.SYSTEM_CONFIG.print_layout_config) {
      try {
        loaded = typeof window.SYSTEM_CONFIG.print_layout_config === 'string'
          ? JSON.parse(window.SYSTEM_CONFIG.print_layout_config)
          : window.SYSTEM_CONFIG.print_layout_config;
      } catch (e) { loaded = null; }
    }

    if (!loaded) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_LAYOUT);
        if (raw) loaded = JSON.parse(raw);
      } catch (e) { loaded = null; }
    }

    lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...(loaded || {}) };
    activePrintLayout = { ...lockedPrintLayout };

    try {
      localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
    } catch (e) {}

    applyPrintLayoutStyles(lockedPrintLayout);
    updateLayoutBadge(true);
    return lockedPrintLayout;
  };

  function updateLayoutBadge(isLockedMatch) {
    const badge = document.getElementById('ppLayoutLockBadge');
    if (!badge) return;
    if (isLockedMatch) {
      const info = lockedPrintLayout.updatedAt ? ` (บันทึกล่าสุด ${lockedPrintLayout.updatedAt})` : '';
      badge.className = 'badge bg-success bg-opacity-75';
      badge.textContent = 'ใช้รูปแบบมาตรฐานกลาง' + info;
    } else {
      badge.className = 'badge bg-warning text-dark';
      badge.textContent = 'ปรับแต่งชั่วคราว (ยังไม่บันทึกเป็นค่ามาตรฐาน)';
    }
  }

  function isCurrentUserAdmin() {
    if (typeof window.getKPCHCurrentUser === 'function') {
      const u = window.getKPCHCurrentUser();
      if (u && u.role === 'ADMIN') return true;
    }
    const adminNav = document.getElementById('sidebarAdminNav');
    if (adminNav && adminNav.style.display !== 'none') return true;
    return false;
  }

  function updateAdminSaveButtonVisibility() {
    const btn = document.getElementById('btnSaveAdminPrintLayout');
    if (!btn) return;
    btn.style.display = isCurrentUserAdmin() ? 'inline-block' : 'none';
  }

  window.openPrintPreviewModal = function (htmlContent, options) {
    const opts = options || {};
    currentOriginalHtml = htmlContent || '';
    currentPreviewTitle = opts.title || 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์ (โหมดแก้ไขเสมือน Word)';
    currentDocFilename = opts.filename || 'kpch-document';
    currentOnPrintCallback = typeof opts.onPrint === 'function' ? opts.onPrint : null;

    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(activePrintLayout);
    applyPrintLayoutStyles(activePrintLayout);

    const titleEl = document.getElementById('ppModalTitle');
    if (titleEl) titleEl.textContent = currentPreviewTitle;

    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.innerHTML = currentOriginalHtml;
    }

    const zoomEl = document.getElementById('ppZoomSelect');
    if (zoomEl) {
      zoomEl.value = '1';
      window.adjustPreviewZoom('1');
    }

    updateAdminSaveButtonVisibility();

    const modalEl = document.getElementById('printPreviewModal');
    if (modalEl && window.bootstrap) {
      previewModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);
      previewModalInstance.show();
    }
  };

  window.openPrintLayoutSettingsPreview = function () {
    const gUrl = window.GARUDA_URL || 'garuda.png';
    const sampleHtml = `
      <div class="memo-page">
        <div class="memo-header">
          <img src="${gUrl}" class="memo-garuda" alt="ครุฑ" onerror="this.style.visibility='hidden'">
          <div class="memo-title">บันทึกข้อความ</div>
        </div>
        <div class="memo-field"><b>ส่วนราชการ</b> &nbsp; ศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง</div>
        <div class="memo-field"><b>ที่</b> &nbsp; ศธ 07058.02/ ............ &nbsp;&nbsp;&nbsp; <b>วันที่</b> &nbsp; ........................................</div>
        <div class="memo-field"><b>เรื่อง</b> &nbsp; ตัวอย่างการจัดหน้ารูปแบบมาตรฐานทุกเครื่อง</div>
        <div class="memo-divider"></div>
        <div class="memo-field"><b>เรียน</b> &nbsp; ผู้อำนวยการศูนย์ส่งเสริมการเรียนรู้ระดับอำเภอคลองหลวง</div>
        <div class="memo-indent">
          ปรับระยะขอบบน-ล่าง-ซ้าย-ขวา ขนาดตัวอักษร ระยะห่างบรรทัด ย่อหน้า และขนาดตราครุฑจากแถบด้านบน แล้วกดปุ่ม <b>"บันทึกฟอร์มมาตรฐานทุกเครื่อง"</b> เพื่อให้เครื่องครูทุกเครื่องดึงระยะเดียวกันไปพิมพ์โดยไม่ขยับ
        </div>
        <table class="doc-table">
          <thead>
            <tr><th width="10%">ที่</th><th width="30%">รหัสนักศึกษา</th><th>ชื่อ - นามสกุล</th><th width="20%">ชั่วโมง</th></tr>
          </thead>
          <tbody>
            <tr><td style="text-align:center;">1</td><td style="text-align:center;">6900000001</td><td>ตัวอย่าง นักศึกษาคนที่ 1</td><td style="text-align:center;">25</td></tr>
          </tbody>
        </table>
      </div>
    `;
    window.openPrintPreviewModal(sampleHtml, {
      title: 'ตั้งค่ารูปแบบหน้ากระดาษและระยะขอบมาตรฐาน (สำหรับ Admin)',
      filename: 'KPCH_Layout_Sample'
    });
  };

  window.onLayoutInputChanged = function () {
    activePrintLayout = readLayoutFromToolbarInputs();
    applyPrintLayoutStyles(activePrintLayout);
    updateLayoutBadge(false);
  };

  window.resetPreviewToStandard = function () {
    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(lockedPrintLayout);
    applyPrintLayoutStyles(lockedPrintLayout);
    const editable = document.getElementById('printPreviewEditable');
    if (editable && currentOriginalHtml) {
      editable.innerHTML = currentOriginalHtml;
    }
    updateLayoutBadge(true);
  };

  window.saveAdminPrintLayout = async function () {
    if (!isCurrentUserAdmin()) {
      Swal.fire('เฉพาะผู้ดูแลระบบ', 'สิทธิ์การบันทึกฟอร์มมาตรฐานกลางสงวนไว้สำหรับ Admin เท่านั้น', 'warning');
      return;
    }
    const newLayout = readLayoutFromToolbarInputs();
    const u = typeof window.getKPCHCurrentUser === 'function' ? window.getKPCHCurrentUser() : null;
    newLayout.updatedAt = new Date().toLocaleString('th-TH');
    newLayout.updatedBy = u ? (u.full_name || u.username || 'ADMIN') : 'ADMIN';

    lockedPrintLayout = { ...newLayout };
    activePrintLayout = { ...newLayout };

    try {
      localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
    } catch (e) {}

    applyPrintLayoutStyles(lockedPrintLayout);

    if (typeof window.saveGlobalPrintLayoutToServer === 'function') {
      try {
        const res = await window.saveGlobalPrintLayoutToServer(lockedPrintLayout);
        if (res && res.print_layout_config) {
          lockedPrintLayout = { ...PRINT_LAYOUT_DEFAULT, ...res.print_layout_config };
          activePrintLayout = { ...lockedPrintLayout };
          localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(lockedPrintLayout));
        }
      } catch (err) {
        Swal.fire('ซิงค์เซิร์ฟเวอร์ไม่สำเร็จ', err.message || 'กรุณาตรวจสอบการเชื่อมต่อ', 'error');
        return;
      }
    }

    updateLayoutBadge(true);
    Swal.fire({
      icon: 'success',
      title: 'บันทึกรูปแบบฟอร์มมาตรฐานทุกเครื่องแล้ว',
      text: 'ครูและทุกเครื่องจะใช้ระยะขอบ ฟอนต์ และเลย์เอาต์เดียวกันทั้งหมดจนกว่าแอดมินจะบันทึกใหม่',
      timer: 2600,
      showConfirmButton: false
    });
  };

  window.execWordCmd = function (cmd, value) {
    const editable = document.getElementById('printPreviewEditable');
    if (editable) editable.focus();
    document.execCommand(cmd, false, value || null);
  };

  window.execWordFontFamily = function (fontName) {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    document.execCommand('fontName', false, fontName);
  };

  window.applySelectionFontSize = function (ptVal) {
    if (!ptVal) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      Swal.fire('กรุณาคลุมดำข้อความ', 'ลากคลุมข้อความที่ต้องการปรับขนาดก่อนเลือกขนาดตัวอักษร', 'info');
      document.getElementById('ppSelFontSize').value = '';
      return;
    }
    const range = sel.getRangeAt(0);
    const span = document.createElement('span');
    span.style.fontSize = ptVal;
    try {
      span.appendChild(range.extractContents());
      range.insertNode(span);
      sel.removeAllRanges();
    } catch (e) {
      console.error(e);
    }
    document.getElementById('ppSelFontSize').value = '';
  };

  window.applySelectionLineHeight = function (lhVal) {
    if (!lhVal) return;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      let node = sel.anchorNode;
      while (node && node.id !== 'printPreviewEditable') {
        if (node.nodeType === 1 && /^(P|DIV|TD|TH|LI|H[1-6])$/.test(node.tagName)) {
          node.style.lineHeight = lhVal;
          break;
        }
        node = node.parentNode;
      }
    }
    document.getElementById('ppSelLineHeight').value = '';
  };

  window.insertPageBreakAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const brDiv = document.createElement('div');
    brDiv.className = 'word-manual-break';
    brDiv.style.pageBreakBefore = 'always';
    brDiv.innerHTML = '&nbsp;';
    range.collapse(false);
    range.insertNode(brDiv);
    range.setStartAfter(brDiv);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  };

  window.adjustPreviewZoom = function (scale) {
    const wrap = document.getElementById('printPreviewZoomWrap');
    if (!wrap) return;
    const s = parseFloat(scale) || 1;
    wrap.style.transform = `scale(${s})`;
  };

  window.printFromPreviewModal = function () {
    const editable = document.getElementById('printPreviewEditable');
    const printContainer = document.getElementById('printOnlyContainer');
    if (!editable || !printContainer) return;

    applyPrintLayoutStyles(activePrintLayout);
    printContainer.innerHTML = editable.innerHTML;

    if (typeof currentOnPrintCallback === 'function') {
      try { currentOnPrintCallback(); } catch (e) {}
    }

    const imgs = Array.from(printContainer.querySelectorAll('img'));
    const waits = imgs.map(img => new Promise(resolve => {
      if (img.complete) return resolve();
      img.onload = resolve;
      img.onerror = resolve;
      setTimeout(resolve, 2500);
    }));

    Promise.all(waits).then(() => {
      window.__isPrintingFromPreview = true;
      setTimeout(() => {
        try {
          window.print();
        } finally {
          setTimeout(() => {
            window.__isPrintingFromPreview = false;
          }, 400);
        }
      }, 150);
    });
  };

  window.exportWordFromPreviewModal = async function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    if (typeof currentOnPrintCallback === 'function') {
      try { currentOnPrintCallback(); } catch (e) {}
    }
    const cfg = activePrintLayout;
    const clone = editable.cloneNode(true);
    const imgList = [];
    const imgs = Array.from(clone.querySelectorAll('img'));
    imgs.forEach((img, idx) => {
      const src = img.getAttribute('src');
      if (src) {
        const cid = `preview_img_${idx}`;
        imgList.push({ cid, url: src });
        img.setAttribute('src', `cid:${cid}`);
      }
    });

    if (typeof window.downloadWordMhtml === 'function') {
      await window.downloadWordMhtml(currentDocFilename, clone.innerHTML, imgList);
      return;
    }

    const docHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <style>
          @page { size: A4; margin: ${cfg.marginTop}cm ${cfg.marginRight}cm ${cfg.marginBottom}cm ${cfg.marginLeft}cm; }
          body, p, td, th, div { font-family: 'TH SarabunPSK', 'TH Sarabun New', 'Sarabun', sans-serif; font-size: ${cfg.fontSize}pt; line-height: ${cfg.lineHeight}; color: #000000; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #000000; padding: ${cfg.tablePad}px ${Math.max(4, Math.round(cfg.tablePad * 1.75))}px; }
          .memo-indent { text-indent: ${cfg.indentSize}cm; text-align: justify; }
          .memo-garuda { width: ${cfg.garudaSize}cm; height: auto; }
          .memo-divider { border-top: 1.5px solid #000000; margin: 6px 0 10px 0; }
          .page-break-before, .word-manual-break { page-break-before: always; }
          .memo-page { page-break-after: always; }
        </style>
      </head>
      <body>${editable.innerHTML}</body>
      </html>
    `;
    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentDocFilename + '.doc';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const _nativePrint = window.print.bind(window);
  window.print = function () {
    if (window.__isPrintingFromPreview) {
      return _nativePrint();
    }
    const container = document.getElementById('printOnlyContainer');
    if (container && container.innerHTML && container.innerHTML.trim() !== '') {
      window.openPrintPreviewModal(container.innerHTML, {
        title: 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์ (โหมดแก้ไขเสมือน Word)'
      });
      return;
    }
    return _nativePrint();
  };

  window.refreshAppEverything = async function (btnEl) {
    const icon = btnEl ? btnEl.querySelector('i') : null;
    if (icon) icon.classList.add('spin-refreshing');
    if (btnEl) btnEl.disabled = true;

    try {
      if (typeof window.loadPublicData === 'function') {
        await window.loadPublicData();
      }
      if (typeof window.loadDashboardData === 'function' && typeof window.getKPCHCurrentUser === 'function' && window.getKPCHCurrentUser()) {
        await window.loadDashboardData(true);
      }
      if (typeof window.checkSystemStatusNow === 'function') {
        await window.checkSystemStatusNow(false);
      }
      window.loadSavedPrintLayout();

      if (window.Swal) {
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: 'รีเฟรชข้อมูลและรูปแบบฟอร์มล่าสุดแล้ว',
          showConfirmButton: false,
          timer: 1800
        });
      }
    } catch (err) {
      console.error('Refresh error:', err);
    } finally {
      if (icon) icon.classList.remove('spin-refreshing');
      if (btnEl) btnEl.disabled = false;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.loadSavedPrintLayout();
  });
})();
