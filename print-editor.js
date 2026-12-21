/* ==================== print-editor.js (2-Column Truly Free Word Editor + Global Lock) ==================== */
(function () {
  const STORAGE_KEY_LAYOUT = 'kpch_locked_print_layout_v2';

  const PRINT_LAYOUT_DEFAULT = {
    marginTop: 1.5,
    marginRight: 1.5,
    marginBottom: 1.5,
    marginLeft: 2.0,
    fontSize: 16,
    lineHeight: 1.35,
    indentMm: 25,
    indentSize: 2.5,
    paraSpacing: 6,
    garudaSize: 1.5,
    tablePad: 4,
    sigGapPt: 24,
    sigOffsetPct: 38,
    headerGapPt: 8,
    letterSpacingPx: 0,
    compressClosing: false,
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
  let isFreeWordUnlocked = true;
  let lastSavedRange = null;
  let lastActiveBlock = null;

  window.__isPrintingFromPreview = false;

  window.getActivePrintLayout = function () {
    return { ...activePrintLayout };
  };

  function clearActiveBlockHighlight() {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.querySelectorAll('.pp-active-block').forEach(el => el.classList.remove('pp-active-block'));
  }

  function highlightActiveBlock(blk) {
    clearActiveBlockHighlight();
    if (blk && isFreeWordUnlocked && blk.id !== 'printPreviewEditable') {
      blk.classList.add('pp-active-block');
    }
  }

  function saveCurrentSelection() {
    const editable = document.getElementById('printPreviewEditable');
    const sel = window.getSelection();
    if (!editable || !sel || sel.rangeCount === 0) return;
    const r = sel.getRangeAt(0);
    if (editable.contains(r.commonAncestorContainer)) {
      lastSavedRange = r.cloneRange();
      const blk = findBlockFromNode(r.startContainer);
      if (blk) {
        lastActiveBlock = blk;
        highlightActiveBlock(blk);
      }
    }
  }

  function restoreLastSelection() {
    if (!lastSavedRange) return null;
    const sel = window.getSelection();
    if (!sel) return null;
    try {
      sel.removeAllRanges();
      sel.addRange(lastSavedRange);
    } catch (e) {}
    return lastSavedRange;
  }

  function findBlockFromNode(node) {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable || !node) return null;
    let cur = node;
    while (cur && cur !== editable) {
      if (cur.nodeType === 1 && /^(P|DIV|LI|TD|TH|H[1-6])$/.test(cur.tagName)) {
        if (!cur.classList.contains('memo-page') && !cur.classList.contains('memo-header')) {
          return cur;
        }
      }
      cur = cur.parentNode;
    }
    return null;
  }

  function getActiveEditableBlock() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const blk = findBlockFromNode(sel.anchorNode);
      if (blk) {
        lastActiveBlock = blk;
        highlightActiveBlock(blk);
        return blk;
      }
    }
    if (lastActiveBlock && document.body.contains(lastActiveBlock)) {
      highlightActiveBlock(lastActiveBlock);
      return lastActiveBlock;
    }
    return null;
  }

  function getActiveTableContext() {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return null;
    const sel = window.getSelection();
    let node = (sel && sel.rangeCount > 0 && editable.contains(sel.anchorNode))
      ? sel.anchorNode
      : (lastSavedRange ? lastSavedRange.startContainer : lastActiveBlock);
    let cell = null;
    let row = null;
    let table = null;
    while (node && node !== editable) {
      if (node.nodeType === 1) {
        if (!cell && (node.tagName === 'TD' || node.tagName === 'TH')) cell = node;
        if (!row && node.tagName === 'TR') row = node;
        if (!table && node.tagName === 'TABLE') { table = node; break; }
      }
      node = node.parentNode;
    }
    if (!table) return null;
    return { table, row, cell };
  }

  function applyCompressClosingOption(enabled) {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    const blocks = editable.querySelectorAll('.memo-indent, p, div');
    blocks.forEach(el => {
      if (el.children.length === 0 || (el.classList && el.classList.contains('memo-indent'))) {
        const txt = (el.textContent || '').trim();
        if (txt.includes('จึงเรียนมา')) {
          el.classList.toggle('pp-compress-line', !!enabled);
        }
      }
    });
  }

  function applyPrintLayoutStyles(layout) {
    const cfg = { ...PRINT_LAYOUT_DEFAULT, ...(layout || {}) };
    const indentCm = cfg.indentMm !== undefined ? (Number(cfg.indentMm) / 10) : Number(cfg.indentSize || 2.5);
    cfg.indentSize = indentCm;

    const root = document.documentElement;
    root.style.setProperty('--p-margin-top', cfg.marginTop + 'cm');
    root.style.setProperty('--p-margin-right', cfg.marginRight + 'cm');
    root.style.setProperty('--p-margin-bottom', cfg.marginBottom + 'cm');
    root.style.setProperty('--p-margin-left', cfg.marginLeft + 'cm');
    root.style.setProperty('--p-font-size', cfg.fontSize + 'pt');
    root.style.setProperty('--p-line-height', String(cfg.lineHeight));
    root.style.setProperty('--p-para-spacing', cfg.paraSpacing + 'pt');
    root.style.setProperty('--p-indent-size', indentCm + 'cm');
    root.style.setProperty('--p-garuda-size', cfg.garudaSize + 'cm');
    root.style.setProperty('--p-table-pad-y', cfg.tablePad + 'px');
    root.style.setProperty('--p-table-pad-x', Math.max(4, Math.round(cfg.tablePad * 1.75)) + 'px');
    root.style.setProperty('--p-sig-gap', cfg.sigGapPt + 'pt');
    root.style.setProperty('--p-sig-offset', cfg.sigOffsetPct + '%');
    root.style.setProperty('--p-header-gap', cfg.headerGapPt + 'pt');
    root.style.setProperty('--p-letter-spacing', cfg.letterSpacingPx + 'px');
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

    applyCompressClosingOption(!!cfg.compressClosing);
  }

  function syncToolbarInputsFromLayout(layout) {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    const indentMm = layout.indentMm !== undefined ? layout.indentMm : Math.round((layout.indentSize || 2.5) * 10);
    setVal('pp_font_size', layout.fontSize);
    setVal('pp_line_height', layout.lineHeight);
    setVal('pp_indent_mm', indentMm);
    setVal('pp_para_spacing', layout.paraSpacing);
    setVal('pp_m_top', layout.marginTop);
    setVal('pp_m_left', layout.marginLeft);
    setVal('pp_m_right', layout.marginRight);
    setVal('pp_m_bottom', layout.marginBottom);
    setVal('pp_garuda_size', layout.garudaSize);
    setVal('pp_table_pad', layout.tablePad);
    setVal('pp_sig_gap', layout.sigGapPt ?? 24);
    setVal('pp_sig_offset', layout.sigOffsetPct ?? 38);
    setVal('pp_header_gap', layout.headerGapPt ?? 8);
    setVal('pp_letter_spacing', layout.letterSpacingPx ?? 0);
    const chk = document.getElementById('pp_compress_closing');
    if (chk) chk.checked = !!layout.compressClosing;
  }

  function readLayoutFromToolbarInputs() {
    const num = (id, fallback) => {
      const el = document.getElementById(id);
      const v = el ? parseFloat(el.value) : NaN;
      return isNaN(v) ? fallback : v;
    };
    const indentMm = num('pp_indent_mm', 25);
    const chk = document.getElementById('pp_compress_closing');
    return {
      ...activePrintLayout,
      fontSize: num('pp_font_size', PRINT_LAYOUT_DEFAULT.fontSize),
      lineHeight: num('pp_line_height', PRINT_LAYOUT_DEFAULT.lineHeight),
      indentMm: indentMm,
      indentSize: indentMm / 10,
      paraSpacing: num('pp_para_spacing', PRINT_LAYOUT_DEFAULT.paraSpacing),
      marginTop: num('pp_m_top', PRINT_LAYOUT_DEFAULT.marginTop),
      marginLeft: num('pp_m_left', PRINT_LAYOUT_DEFAULT.marginLeft),
      marginRight: num('pp_m_right', PRINT_LAYOUT_DEFAULT.marginRight),
      marginBottom: num('pp_m_bottom', PRINT_LAYOUT_DEFAULT.marginBottom),
      garudaSize: num('pp_garuda_size', PRINT_LAYOUT_DEFAULT.garudaSize),
      tablePad: num('pp_table_pad', PRINT_LAYOUT_DEFAULT.tablePad),
      sigGapPt: num('pp_sig_gap', PRINT_LAYOUT_DEFAULT.sigGapPt),
      sigOffsetPct: num('pp_sig_offset', PRINT_LAYOUT_DEFAULT.sigOffsetPct),
      headerGapPt: num('pp_header_gap', PRINT_LAYOUT_DEFAULT.headerGapPt),
      letterSpacingPx: num('pp_letter_spacing', PRINT_LAYOUT_DEFAULT.letterSpacingPx),
      compressClosing: chk ? !!chk.checked : false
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
      const info = lockedPrintLayout.updatedAt ? ` (${lockedPrintLayout.updatedAt})` : '';
      badge.className = 'badge bg-success';
      badge.innerHTML = `<i class="bi bi-check2-square me-1"></i>ล็อคฟอร์มมาตรฐานแล้ว${info}`;
    } else {
      badge.className = 'badge bg-warning text-dark';
      badge.innerHTML = `<i class="bi bi-exclamation-circle me-1"></i>กำลังปรับแก้ (กด "บันทึกฟอร์ม" เพื่อล็อค)`;
    }
  }

  function updatePaperSummary() {
    const el = document.getElementById('ppPaperSummary');
    const editable = document.getElementById('printPreviewEditable');
    if (!el || !editable) return;
    const pages = Math.max(1, editable.querySelectorAll('.memo-page, .page-break-before, .word-manual-break').length + 1);
    el.textContent = `ตัวอย่างกระดาษ A4 • ประมาณ ${pages} หน้า`;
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

  function setFreeWordMode(unlocked) {
    isFreeWordUnlocked = !!unlocked;
    const editable = document.getElementById('printPreviewEditable');
    const toolbar = document.getElementById('wordFreeToolbar');
    const btn = document.getElementById('btnToggleWordUnlock');
    if (editable) editable.setAttribute('contenteditable', isFreeWordUnlocked ? 'true' : 'false');
    if (toolbar) toolbar.style.display = isFreeWordUnlocked ? 'block' : 'none';
    if (!isFreeWordUnlocked) clearActiveBlockHighlight();
    if (btn) {
      if (isFreeWordUnlocked) {
        btn.className = 'btn btn-warning text-dark btn-sm fw-bold rounded-3';
        btn.innerHTML = '<i class="bi bi-unlock-fill me-1"></i>กำลังแก้ไขได้อิสระทั้งหน้า (คลิกแก้ในกระดาษได้เลย)';
      } else {
        btn.className = 'btn btn-primary btn-sm fw-semibold rounded-3';
        btn.innerHTML = '<i class="bi bi-lock-fill me-1"></i>ล็อคข้อความอยู่ (กดเพื่อปลดล็อคแก้เหมือน Word)';
      }
    }
  }

  window.toggleFreeWordMode = function () {
    setFreeWordMode(!isFreeWordUnlocked);
    if (isFreeWordUnlocked) {
      const editable = document.getElementById('printPreviewEditable');
      if (editable) editable.focus();
    }
  };

  window.openPrintPreviewModal = function (htmlContent, options) {
    const opts = options || {};
    currentOriginalHtml = htmlContent || '';
    currentPreviewTitle = opts.title || 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์';
    currentDocFilename = opts.filename || 'kpch-document';
    currentOnPrintCallback = typeof opts.onPrint === 'function' ? opts.onPrint : null;
    lastActiveBlock = null;
    lastSavedRange = null;

    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(activePrintLayout);

    const titleEl = document.getElementById('ppModalTitle');
    if (titleEl) titleEl.textContent = currentPreviewTitle;

    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.innerHTML = currentOriginalHtml;
    }

    applyPrintLayoutStyles(activePrintLayout);
    updatePaperSummary();

    const defaultZoom = window.innerWidth < 1380 ? 0.85 : 0.95;
    const zoomRange = document.getElementById('ppZoomRange');
    if (zoomRange) {
      zoomRange.value = String(Math.round(defaultZoom * 100));
    }
    window.adjustPreviewZoom(defaultZoom);

    const saveBtn = document.getElementById('btnSaveAdminPrintLayout');
    if (saveBtn) saveBtn.style.display = isCurrentUserAdmin() ? 'inline-block' : 'none';

    // Open in free editable mode immediately so user can edit right away
    setFreeWordMode(true);

    const modalEl = document.getElementById('printPreviewModal');
    if (modalEl && window.bootstrap) {
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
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
          ปรับระยะขอบบน-ล่าง-ซ้าย-ขวา ขนาดตัวอักษร ระยะห่างบรรทัด ย่อหน้า ระยะบล็อกลงนาม และขนาดตราครุฑจากแถบด้านซ้าย แล้วกดปุ่ม <b>"บันทึกฟอร์ม (ล็อคทุกเครื่อง)"</b> เพื่อให้ครูทุกเครื่องดึงค่าเดียวกันไปพิมพ์โดยไม่ขยับ
        </div>
        <div class="memo-indent">จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ</div>
        <div class="sig-center">ลงชื่อ..................................................<br>(ตัวอย่าง ครูประจำกลุ่ม)<br>ตำแหน่ง บรรณารักษ์ / ครูประจำกลุ่ม</div>
      </div>
    `;
    window.openPrintPreviewModal(sampleHtml, {
      title: 'ตั้งค่ารูปแบบหน้ากระดาษและระยะขอบมาตรฐาน (Admin)',
      filename: 'KPCH_Layout_Sample'
    });
  };

  window.onLayoutInputChanged = function () {
    activePrintLayout = readLayoutFromToolbarInputs();
    applyPrintLayoutStyles(activePrintLayout);
    updateLayoutBadge(false);
  };

  window.applySarabunDefaults = function () {
    const std = {
      ...PRINT_LAYOUT_DEFAULT,
      marginTop: 2.0,
      marginRight: 2.0,
      marginBottom: 2.0,
      marginLeft: 2.5,
      fontSize: 16,
      lineHeight: 1.28,
      indentMm: 25,
      indentSize: 2.5,
      paraSpacing: 6,
      garudaSize: 1.5,
      tablePad: 4,
      sigGapPt: 24,
      sigOffsetPct: 38,
      headerGapPt: 8,
      letterSpacingPx: 0,
      compressClosing: false
    };
    activePrintLayout = std;
    syncToolbarInputsFromLayout(std);
    applyPrintLayoutStyles(std);
    updateLayoutBadge(false);
  };

  window.resetPreviewToStandard = function () {
    window.loadSavedPrintLayout();
    syncToolbarInputsFromLayout(lockedPrintLayout);
    const editable = document.getElementById('printPreviewEditable');
    if (editable && currentOriginalHtml) {
      editable.innerHTML = currentOriginalHtml;
    }
    lastActiveBlock = null;
    lastSavedRange = null;
    applyPrintLayoutStyles(lockedPrintLayout);
    updatePaperSummary();
    updateLayoutBadge(true);
    const badge = document.getElementById('ppLetterSpacingBadge');
    if (badge) badge.textContent = 'ช่องไฟ: ปกติ';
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
      title: 'ล็อคและบันทึกรูปแบบฟอร์มทุกเครื่องแล้ว',
      text: 'ครูและทุกเครื่องจะใช้ระยะขอบ ฟอนต์ และเลย์เอาต์เดียวกันทั้งหมด ไม่ขยับจนกว่าแอดมินจะบันทึกใหม่',
      timer: 2600,
      showConfirmButton: false
    });
  };

  // ==================== Word-like Text & Block Nudging Commands ====================
  window.execWordCmd = function (cmd, value) {
    const editable = document.getElementById('printPreviewEditable');
    if (editable) editable.focus();
    restoreLastSelection();
    document.execCommand(cmd, false, value || null);
    saveCurrentSelection();
  };

  window.applyBlockJustifyAll = function () {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    blk.style.textAlign = 'justify';
    blk.style.textAlignLast = 'justify';
  };

  window.nudgeBlockLeft = function (deltaCm) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.nudgeLeftCm || '0') || 0;
    const next = Math.round((cur + deltaCm) * 100) / 100;
    blk.dataset.nudgeLeftCm = String(next);
    blk.style.setProperty('margin-left', next + 'cm', 'important');
  };

  window.nudgeBlockIndent = function (deltaCm) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = blk.dataset.indentCm !== undefined
      ? parseFloat(blk.dataset.indentCm)
      : (blk.classList.contains('memo-indent') ? (activePrintLayout.indentSize || 2.5) : 0);
    const next = Math.max(0, Math.round((cur + deltaCm) * 100) / 100);
    blk.dataset.indentCm = String(next);
    blk.style.setProperty('text-indent', next + 'cm', 'important');
  };

  window.setBlockIndent = function (cmVal) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    blk.dataset.indentCm = String(cmVal);
    blk.style.setProperty('text-indent', cmVal + 'cm', 'important');
  };

  window.nudgeBlockBottom = function (deltaPx) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.nudgeBottomPx || getComputedStyle(blk).marginBottom || '0') || 0;
    const next = Math.max(0, cur + deltaPx);
    blk.dataset.nudgeBottomPx = String(next);
    blk.style.setProperty('margin-bottom', next + 'px', 'important');
  };

  window.nudgeBlockTop = function (deltaPx) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.nudgeTopPx || getComputedStyle(blk).marginTop || '0') || 0;
    const next = cur + deltaPx;
    blk.dataset.nudgeTopPx = String(next);
    blk.style.setProperty('margin-top', next + 'px', 'important');
  };

  window.nudgeBlockLineHeight = function (delta) {
    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.lh || activePrintLayout.lineHeight || 1.35);
    const next = Math.max(0.85, Math.min(2.6, Math.round((cur + delta) * 100) / 100));
    blk.dataset.lh = String(next);
    blk.style.setProperty('line-height', String(next), 'important');
  };

  window.insertTabAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    restoreLastSelection();
    document.execCommand('insertHTML', false, '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;');
    saveCurrentSelection();
  };

  window.insertBlankLineAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    restoreLastSelection();
    document.execCommand('insertHTML', false, '<div style="height:1em;">&nbsp;</div>');
    saveCurrentSelection();
  };

  window.insertPageBreakAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    restoreLastSelection();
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
    saveCurrentSelection();
    updatePaperSummary();
  };

  // ==================== Letter Spacing & Font Normalization ====================
  window.adjustLetterSpacing = function (deltaPx) {
    const sel = window.getSelection();
    const badge = document.getElementById('ppLetterSpacingBadge');
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const parent = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
      if (parent && parent.dataset && parent.dataset.ppSpan === '1') {
        const cur = parseFloat(parent.dataset.ls || '0') || 0;
        const next = Math.round((cur + deltaPx) * 100) / 100;
        parent.dataset.ls = String(next);
        parent.style.letterSpacing = next + 'px';
        if (badge) badge.textContent = `ช่องไฟ: ${next === 0 ? 'ปกติ' : next + 'px'}`;
        return;
      }
      const span = document.createElement('span');
      span.dataset.ppSpan = '1';
      span.dataset.ls = String(deltaPx);
      span.style.letterSpacing = deltaPx + 'px';
      try {
        span.appendChild(range.extractContents());
        range.insertNode(span);
        sel.removeAllRanges();
        const r2 = document.createRange();
        r2.selectNodeContents(span);
        sel.addRange(r2);
        saveCurrentSelection();
        if (badge) badge.textContent = `ช่องไฟ: ${deltaPx}px`;
      } catch (e) {}
      return;
    }

    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.ls || '0') || 0;
    const next = Math.round((cur + deltaPx) * 100) / 100;
    blk.dataset.ls = String(next);
    blk.style.letterSpacing = next + 'px';
    if (badge) badge.textContent = `ช่องไฟ: ${next === 0 ? 'ปกติ' : next + 'px'}`;
  };

  window.adjustFontSizeDelta = function (deltaPt) {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      const range = sel.getRangeAt(0);
      const parent = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
      const basePt = parseFloat((parent && parent.dataset && parent.dataset.fs) || activePrintLayout.fontSize || 16);
      const next = Math.max(8, Math.min(36, basePt + deltaPt));
      if (parent && parent.dataset && parent.dataset.ppSpan === '1') {
        parent.dataset.fs = String(next);
        parent.style.setProperty('font-size', next + 'pt', 'important');
        return;
      }
      const span = document.createElement('span');
      span.dataset.ppSpan = '1';
      span.dataset.fs = String(next);
      span.style.setProperty('font-size', next + 'pt', 'important');
      try {
        span.appendChild(range.extractContents());
        range.insertNode(span);
        sel.removeAllRanges();
      } catch (e) {}
      return;
    }

    const blk = getActiveEditableBlock();
    if (!blk) return;
    const cur = parseFloat(blk.dataset.fs || activePrintLayout.fontSize || 16);
    const next = Math.max(8, Math.min(36, cur + deltaPt));
    blk.dataset.fs = String(next);
    blk.style.setProperty('font-size', next + 'pt', 'important');
  };

  window.resetSelectionFormat = function () {
    const badge = document.getElementById('ppLetterSpacingBadge');
    const blk = getActiveEditableBlock();
    if (blk) {
      blk.style.letterSpacing = '';
      blk.style.fontSize = '';
      blk.style.marginLeft = '';
      blk.style.marginTop = '';
      blk.style.marginBottom = '';
      blk.style.textIndent = '';
      blk.style.lineHeight = '';
      blk.style.textAlignLast = '';
      delete blk.dataset.ls;
      delete blk.dataset.fs;
      delete blk.dataset.lh;
      delete blk.dataset.nudgeLeftCm;
      delete blk.dataset.nudgeTopPx;
      delete blk.dataset.nudgeBottomPx;
      delete blk.dataset.indentCm;
    }
    if (badge) badge.textContent = 'ช่องไฟ: ปกติ';
  };

  window.normalizeAllFontsOnPage = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    const baseSize = activePrintLayout.fontSize || 16;
    editable.querySelectorAll('*').forEach(el => {
      if (el.classList.contains('memo-title') || el.classList.contains('doc-title-center')) return;
      if (el.tagName === 'TABLE' || el.closest('table')) return;
      el.style.fontFamily = '';
      if (el.style.fontSize && !el.closest('.memo-title')) {
        el.style.fontSize = baseSize + 'pt';
      }
    });
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: `ปรับอักษรเท่ากัน ${baseSize}pt ทั้งหน้าแล้ว`, showConfirmButton: false, timer: 1400 });
  };

  window.justifyAllParagraphsOnPage = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.querySelectorAll('.memo-indent, .doc-section-indent, p').forEach(el => {
      el.style.textAlign = 'justify';
    });
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'จัดเต็มแนวทุกย่อหน้าแล้ว', showConfirmButton: false, timer: 1400 });
  };

  // ==================== Table Manipulation Controls ====================
  window.tableAddRow = function () {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.row) return Swal.fire('คลิกในตารางก่อน', 'คลิกในช่องตารางด้านขวาที่ต้องการเพิ่มแถว', 'info');
    const newRow = ctx.row.cloneNode(true);
    newRow.querySelectorAll('td, th').forEach(c => { c.innerHTML = '&nbsp;'; c.classList.remove('pp-active-block'); });
    ctx.row.parentNode.insertBefore(newRow, ctx.row.nextSibling);
  };

  window.tableDeleteRow = function () {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.row) return Swal.fire('คลิกในตารางก่อน', 'คลิกในช่องตารางด้านขวาที่ต้องการลบแถว', 'info');
    if (ctx.table.rows.length <= 1) return Swal.fire('ลบไม่ได้', 'ต้องเหลืออย่างน้อย 1 แถวในตาราง', 'warning');
    ctx.row.remove();
  };

  window.tableAddCol = function () {
    const ctx = getActiveTableContext();
    if (!ctx) return Swal.fire('คลิกในตารางก่อน', 'คลิกในช่องตารางด้านขวาที่ต้องการเพิ่มคอลัมน์', 'info');
    const colIdx = ctx.cell ? ctx.cell.cellIndex : -1;
    Array.from(ctx.table.rows).forEach((r, rIdx) => {
      const tag = (rIdx === 0 && r.querySelector('th')) ? 'th' : 'td';
      const newCell = document.createElement(tag);
      newCell.innerHTML = '&nbsp;';
      if (colIdx >= 0 && colIdx < r.cells.length - 1) {
        r.insertBefore(newCell, r.cells[colIdx + 1]);
      } else {
        r.appendChild(newCell);
      }
    });
  };

  window.tableDeleteCol = function () {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.cell) return Swal.fire('คลิกในตารางก่อน', 'คลิกในคอลัมน์ที่ต้องการลบ', 'info');
    const colIdx = ctx.cell.cellIndex;
    if (ctx.row && ctx.row.cells.length <= 1) return Swal.fire('ลบไม่ได้', 'ต้องเหลืออย่างน้อย 1 คอลัมน์', 'warning');
    Array.from(ctx.table.rows).forEach(r => {
      if (r.cells[colIdx]) r.deleteCell(colIdx);
    });
  };

  window.tableColWidthDelta = function (deltaPx) {
    const ctx = getActiveTableContext();
    if (!ctx || !ctx.cell) return Swal.fire('คลิกในตารางก่อน', 'คลิกในคอลัมน์ที่ต้องการปรับความกว้าง', 'info');
    const colIdx = ctx.cell.cellIndex;
    const curW = ctx.cell.getBoundingClientRect().width;
    const nextW = Math.max(28, Math.round(curW + deltaPx));
    Array.from(ctx.table.rows).forEach(r => {
      if (r.cells[colIdx]) r.cells[colIdx].style.width = nextW + 'px';
    });
  };

  window.tableCellPadDelta = function (deltaPx) {
    const ctx = getActiveTableContext();
    if (!ctx) return Swal.fire('คลิกในตารางก่อน', 'คลิกในตารางที่ต้องการปรับความโปร่ง/กระชับ', 'info');
    const cur = parseFloat(ctx.table.dataset.cellPad || activePrintLayout.tablePad || 4);
    const next = Math.max(1, Math.min(20, cur + deltaPx));
    ctx.table.dataset.cellPad = String(next);
    ctx.table.querySelectorAll('th, td').forEach(c => {
      c.style.padding = `${next}px ${Math.max(4, Math.round(next * 1.75))}px`;
    });
  };

  window.tableToggleBorders = function () {
    const ctx = getActiveTableContext();
    if (!ctx) return Swal.fire('คลิกในตารางก่อน', 'คลิกในตารางที่ต้องการซ่อน/แสดงเส้นขอบ', 'info');
    const noBorder = ctx.table.dataset.noBorder === '1';
    ctx.table.dataset.noBorder = noBorder ? '0' : '1';
    ctx.table.querySelectorAll('th, td').forEach(c => {
      c.style.setProperty('border', noBorder ? '1px solid #000000' : 'none', 'important');
    });
  };

  window.insertNewTableAtCursor = function () {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return;
    editable.focus();
    restoreLastSelection();
    const tblHtml = `
      <table class="doc-table" style="width:100%; border-collapse:collapse; margin:8px 0;">
        <thead><tr><th>หัวข้อ 1</th><th>หัวข้อ 2</th><th>หัวข้อ 3</th></tr></thead>
        <tbody><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr></tbody>
      </table><p>&nbsp;</p>`;
    document.execCommand('insertHTML', false, tblHtml);
    saveCurrentSelection();
  };

  // ==================== Zoom, Clean Export & Print ====================
  window.adjustPreviewZoom = function (scale) {
    const wrap = document.getElementById('printPreviewZoomWrap');
    const lbl = document.getElementById('ppZoomLabel');
    const s = Math.max(0.4, Math.min(1.5, parseFloat(scale) || 1));
    if (wrap) wrap.style.transform = `scale(${s})`;
    if (lbl) lbl.textContent = Math.round(s * 100) + '%';
  };

  function getCleanPreviewCloneHtml() {
    const editable = document.getElementById('printPreviewEditable');
    if (!editable) return '';
    const clone = editable.cloneNode(true);
    clone.querySelectorAll('.pp-active-block').forEach(el => el.classList.remove('pp-active-block'));
    return clone;
  }

  window.printFromPreviewModal = function () {
    const printContainer = document.getElementById('printOnlyContainer');
    const clone = getCleanPreviewCloneHtml();
    if (!clone || !printContainer) return;

    applyPrintLayoutStyles(activePrintLayout);
    printContainer.innerHTML = clone.innerHTML;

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
    const clone = getCleanPreviewCloneHtml();
    if (!clone) return;
    if (typeof currentOnPrintCallback === 'function') {
      try { currentOnPrintCallback(); } catch (e) {}
    }
    const cfg = activePrintLayout;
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
      <body>${clone.innerHTML}</body>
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

  // ==================== Intercept legacy window.print() ====================
  const _nativePrint = window.print.bind(window);
  window.print = function () {
    if (window.__isPrintingFromPreview) {
      return _nativePrint();
    }
    const container = document.getElementById('printOnlyContainer');
    if (container && container.innerHTML && container.innerHTML.trim() !== '') {
      window.openPrintPreviewModal(container.innerHTML, {
        title: 'ตรวจสอบและแก้ไขเอกสารก่อนพิมพ์'
      });
      return;
    }
    return _nativePrint();
  };

  // ==================== Global Refresh Button Handler ====================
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
    const editable = document.getElementById('printPreviewEditable');
    if (editable) {
      editable.addEventListener('mouseup', saveCurrentSelection);
      editable.addEventListener('keyup', saveCurrentSelection);
      editable.addEventListener('focusin', saveCurrentSelection);
    }
  });
})();
