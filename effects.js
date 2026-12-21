/* ==================== effects.js (Seasonal Site Effects Controlled by Admin) ==================== */
(function () {
  const STORAGE_KEY_EFFECT = 'kpch_site_effect_v1';
  const EFFECT_OPTIONS = [
    { key: 'none', label: 'ปิดเอฟเฟกต์ (หน้าเว็บปกติ)', icon: 'bi-slash-circle', desc: 'แสดงหน้าเว็บสะอาดมาตรฐาน' },
    { key: 'kite_winter', label: 'ลมหนาว & เล่นว่าว', icon: 'bi-wind', desc: 'กรอบเกล็ดน้ำแข็ง + ว่าวลอยมีสายป่าน + หิมะโปรย' },
    { key: 'snow', label: 'หิมะตก (ปีใหม่ / ฤดูหนาว)', icon: 'bi-snow2', desc: 'เกล็ดหิมะนุ่มๆ โปรยทั่วหน้าจอ + ขอบน้ำแข็ง' },
    { key: 'petals', label: 'กลีบดอกไม้ปลิว (วันครู / วันสำคัญ)', icon: 'bi-flower1', desc: 'กลีบดอกไม้สีชมพู-ทองปลิวไหว' },
    { key: 'sparkle', label: 'ประกายดาว & ฉลองเทศกาล', icon: 'bi-stars', desc: 'แสงดาวระยิบระยับและสายรุ้งฉลอง' }
  ];

  let currentEffect = 'none';
  let animFrameId = null;
  let particles = [];
  let canvasEl = null;
  let ctx = null;

  function injectEffectStyles() {
    if (document.getElementById('kpchEffectsStyle')) return;
    const style = document.createElement('style');
    style.id = 'kpchEffectsStyle';
    style.textContent = `
      #kpchEffectLayer {
        position: fixed;
        inset: 0;
        pointer-events: none !important;
        z-index: 1045;
        overflow: hidden;
        transition: opacity 0.25s ease;
      }
      #kpchEffectCanvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none !important;
      }
      #kpchFrostOverlay {
        position: absolute;
        inset: 0;
        pointer-events: none !important;
        display: none;
        box-shadow: inset 0 0 42px rgba(125, 211, 252, 0.55), inset 0 0 14px rgba(224, 242, 254, 0.85);
        border: 2px solid rgba(186, 230, 253, 0.65);
      }
      body.kpch-effect-frost .cute-card {
        box-shadow: 0 6px 22px rgba(56, 189, 248, 0.14), inset 0 0 18px rgba(186, 230, 253, 0.35) !important;
        border-color: rgba(125, 211, 252, 0.7) !important;
      }
      body.kpch-hide-effects #kpchEffectLayer {
        opacity: 0 !important;
        visibility: hidden !important;
      }
      .kpch-effect-choice-btn {
        border: 1.5px solid #e2e8f0;
        background: #ffffff;
        border-radius: 12px;
        padding: 10px 12px;
        text-align: left;
        transition: all 0.15s ease;
        width: 100%;
      }
      .kpch-effect-choice-btn:hover {
        border-color: #6366f1;
        background: #f8faff;
      }
      .kpch-effect-choice-btn.active {
        border-color: #4f46e5;
        background: #eef2ff;
        box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.18);
      }
      @media print {
        #kpchEffectLayer,
        #kpchEffectCanvas,
        #kpchFrostOverlay {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureLayerElements() {
    injectEffectStyles();
    let layer = document.getElementById('kpchEffectLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'kpchEffectLayer';
      layer.className = 'no-print';
      layer.innerHTML = `
        <div id="kpchFrostOverlay"></div>
        <canvas id="kpchEffectCanvas"></canvas>
      `;
      document.body.appendChild(layer);
    }
    canvasEl = document.getElementById('kpchEffectCanvas');
    ctx = canvasEl ? canvasEl.getContext('2d') : null;
    resizeCanvas();
  }

  function resizeCanvas() {
    if (!canvasEl) return;
    canvasEl.width = window.innerWidth;
    canvasEl.height = window.innerHeight;
  }

  function drawKite(c, p) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.tilt + Math.sin(p.phase) * 0.08);

    // String going down-left
    c.beginPath();
    c.moveTo(0, p.size * 0.6);
    c.quadraticCurveTo(-p.size * 0.8, p.size * 2.2, -p.size * 1.4, p.size * 3.6);
    c.strokeStyle = 'rgba(71, 85, 105, 0.55)';
    c.lineWidth = 1;
    c.stroke();

    // Flowing tail ribbon
    c.beginPath();
    c.moveTo(0, p.size * 0.9);
    const wave1 = Math.sin(p.phase * 2.2) * 8;
    const wave2 = Math.cos(p.phase * 2.2) * 10;
    c.bezierCurveTo(wave1, p.size * 1.6, wave2, p.size * 2.2, wave1 * 1.2, p.size * 2.8);
    c.strokeStyle = p.tailColor;
    c.lineWidth = 2.2;
    c.stroke();

    // Diamond kite body
    const s = p.size;
    c.beginPath();
    c.moveTo(0, -s);
    c.lineTo(s * 0.72, -s * 0.1);
    c.lineTo(0, s * 0.95);
    c.lineTo(-s * 0.72, -s * 0.1);
    c.closePath();
    c.fillStyle = p.color;
    c.fill();
    c.lineWidth = 1.3;
    c.strokeStyle = '#1e293b';
    c.stroke();

    // Kite cross sticks
    c.beginPath();
    c.moveTo(0, -s);
    c.lineTo(0, s * 0.95);
    c.moveTo(-s * 0.72, -s * 0.1);
    c.lineTo(s * 0.72, -s * 0.1);
    c.strokeStyle = 'rgba(255,255,255,0.8)';
    c.lineWidth = 1;
    c.stroke();

    c.restore();
  }

  function drawSnowflake(c, p) {
    c.save();
    c.globalAlpha = p.alpha;
    c.fillStyle = '#ffffff';
    c.shadowColor = 'rgba(125, 211, 252, 0.9)';
    c.shadowBlur = 5;
    c.beginPath();
    c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawPetal(c, p) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.globalAlpha = p.alpha;
    c.fillStyle = p.color;
    c.beginPath();
    c.ellipse(0, 0, p.r * 1.4, p.r * 0.75, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function drawSparkle(c, p) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    const pulse = 0.55 + 0.45 * Math.sin(p.phase);
    c.globalAlpha = p.alpha * pulse;
    c.fillStyle = p.color;
    const s = p.r * 2.2;
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      c.lineTo(0, -s);
      c.lineTo(s * 0.28, -s * 0.28);
      c.rotate(Math.PI / 2);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function createParticles(mode) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w < 768;
    particles = [];

    if (mode === 'kite_winter') {
      const kiteColors = ['#f97316', '#38bdf8', '#ec4899', '#eab308', '#22c55e'];
      const kiteCount = isMobile ? 4 : 7;
      for (let i = 0; i < kiteCount; i++) {
        particles.push({
          kind: 'kite',
          x: Math.random() * w,
          y: 40 + Math.random() * (h * 0.65),
          vx: 0.45 + Math.random() * 0.55,
          vy: -0.15 + Math.random() * 0.3,
          size: isMobile ? (15 + Math.random() * 8) : (18 + Math.random() * 11),
          tilt: 0.2 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          color: kiteColors[i % kiteColors.length],
          tailColor: kiteColors[(i + 2) % kiteColors.length]
        });
      }
      const snowCount = isMobile ? 16 : 30;
      for (let i = 0; i < snowCount; i++) {
        particles.push({
          kind: 'snow',
          x: Math.random() * w,
          y: Math.random() * h,
          vx: -0.4 + Math.random() * 0.8,
          vy: 0.7 + Math.random() * 1.1,
          r: 2 + Math.random() * 3,
          alpha: 0.55 + Math.random() * 0.4
        });
      }
    } else if (mode === 'snow') {
      const count = isMobile ? 24 : 48;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'snow',
          x: Math.random() * w,
          y: Math.random() * h,
          vx: -0.5 + Math.random() * 1.0,
          vy: 0.8 + Math.random() * 1.5,
          r: 2 + Math.random() * 4,
          alpha: 0.5 + Math.random() * 0.45
        });
      }
    } else if (mode === 'petals') {
      const cols = ['#f472b6', '#fb7185', '#fbcfe8', '#fde047', '#f9a8d4'];
      const count = isMobile ? 16 : 32;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'petal',
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 0.3 + Math.random() * 0.8,
          vy: 0.7 + Math.random() * 1.0,
          r: 4 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.04,
          alpha: 0.65 + Math.random() * 0.3,
          color: cols[i % cols.length]
        });
      }
    } else if (mode === 'sparkle') {
      const cols = ['#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'];
      const count = isMobile ? 18 : 34;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: 'sparkle',
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -0.25 - Math.random() * 0.45,
          r: 2.5 + Math.random() * 3.5,
          rot: Math.random() * Math.PI,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.65 + Math.random() * 0.35,
          color: cols[i % cols.length]
        });
      }
    }
  }

  function tickAnimation() {
    if (!ctx || !canvasEl || currentEffect === 'none') return;
    const w = canvasEl.width;
    const h = canvasEl.height;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.kind === 'kite') {
        p.phase += 0.035;
        p.x += p.vx;
        p.y += Math.sin(p.phase) * 0.45 + p.vy;
        if (p.x > w + 70) p.x = -70;
        if (p.y < 30) p.y = 30;
        if (p.y > h * 0.72) p.y = h * 0.72;
        drawKite(ctx, p);
      } else if (p.kind === 'snow') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;
        drawSnowflake(ctx, p);
      } else if (p.kind === 'petal') {
        p.x += p.vx + Math.sin(p.rot) * 0.4;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
        if (p.x > w + 15) p.x = -15;
        drawPetal(ctx, p);
      } else if (p.kind === 'sparkle') {
        p.phase += 0.06;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += 0.015;
        if (p.y < -15) { p.y = h + 15; p.x = Math.random() * w; }
        drawSparkle(ctx, p);
      }
    }

    animFrameId = requestAnimationFrame(tickAnimation);
  }

  window.applySiteEffect = function (effectKey, saveLocal = true) {
    const valid = EFFECT_OPTIONS.some(o => o.key === effectKey) ? effectKey : 'none';
    currentEffect = valid;

    if (saveLocal) {
      try { localStorage.setItem(STORAGE_KEY_EFFECT, valid); } catch (e) {}
    }

    ensureLayerElements();
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }

    const frost = document.getElementById('kpchFrostOverlay');
    const isFrost = valid === 'kite_winter' || valid === 'snow';
    document.body.classList.toggle('kpch-effect-frost', isFrost);
    if (frost) frost.style.display = isFrost ? 'block' : 'none';

    if (valid === 'none') {
      if (ctx && canvasEl) ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      particles = [];
    } else {
      createParticles(valid);
      tickAnimation();
    }

    updateAdminEffectUI();
  };

  function updateAdminEffectUI() {
    document.querySelectorAll('.kpch-effect-choice-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.effectKey === currentEffect);
    });
  }

  function renderAdminEffectCard() {
    const annView = document.getElementById('adminAnnView');
    if (!annView || document.getElementById('adminSiteEffectCard')) return;

    const card = document.createElement('div');
    card.id = 'adminSiteEffectCard';
    card.className = 'cute-card p-3 p-md-4 mt-3';
    card.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div>
          <h6 class="fw-bold mb-0"><i class="bi bi-stars me-2 text-primary"></i>เอฟเฟกต์ตกแต่งหน้าเว็บตามเทศกาล (ทุกเครื่องเห็นพร้อมกัน)</h6>
          <div class="small text-muted">กดเลือกเพื่อทดลองดูตัวอย่าง จากนั้นกด <strong>"บันทึกและใช้ทุกเครื่อง"</strong> (ซ่อนอัตโนมัติเวลาพิมพ์เอกสาร)</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm rounded-3 px-3" onclick="saveAdminSiteEffectUI()">
          <i class="bi bi-save me-1"></i>บันทึกและใช้ทุกเครื่อง
        </button>
      </div>
      <div class="row g-2 mt-1">
        ${EFFECT_OPTIONS.map(opt => `
          <div class="col-12 col-md-6">
            <button type="button" class="kpch-effect-choice-btn ${currentEffect === opt.key ? 'active' : ''}" data-effect-key="${opt.key}" onclick="applySiteEffect('${opt.key}', false)">
              <div class="fw-semibold small text-dark"><i class="bi ${opt.icon} me-1 text-primary"></i>${opt.label}</div>
              <div class="text-muted" style="font-size: 0.75rem;">${opt.desc}</div>
            </button>
          </div>
        `).join('')}
      </div>
    `;
    annView.appendChild(card);
    updateAdminEffectUI();
  }

  window.saveAdminSiteEffectUI = async function () {
    const token = localStorage.getItem('kpch_token') || '';
    if (!token) {
      Swal.fire('กรุณาเข้าสู่ระบบ Admin', '', 'warning');
      return;
    }
    try { localStorage.setItem(STORAGE_KEY_EFFECT, currentEffect); } catch (e) {}

    if (typeof window.callApi === 'function') {
      const res = await window.callApi('saveSiteEffect', { token, site_effect: currentEffect }, true, 'กำลังบันทึกเอฟเฟกต์หน้าเว็บ...');
      if (!res.success) {
        Swal.fire('บันทึกไม่สำเร็จ', res.message || '', 'error');
        return;
      }
      if (window.SYSTEM_CONFIG) window.SYSTEM_CONFIG.site_effect = currentEffect;
      Swal.fire({
        icon: 'success',
        title: 'อัปเดตเอฟเฟกต์หน้าเว็บทุกเครื่องแล้ว',
        text: currentEffect === 'none' ? 'ปิดเอฟเฟกต์กลับสู่หน้าเว็บปกติแล้ว' : 'เปิดใช้งานเอฟเฟกต์ใหม่ให้ทุกเครื่องแล้ว',
        timer: 2000,
        showConfirmButton: false
      });
    }
  };

  function hookSystemConfig() {
    if (typeof window.applySystemConfig === 'function' && !window.applySystemConfig.__effectHooked) {
      const orig = window.applySystemConfig;
      const wrapped = function (cfg) {
        orig(cfg);
        if (cfg && cfg.site_effect !== undefined) {
          window.applySiteEffect(cfg.site_effect, true);
        }
        renderAdminEffectCard();
      };
      wrapped.__effectHooked = true;
      window.applySystemConfig = wrapped;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hookSystemConfig();
    renderAdminEffectCard();

    let initEff = 'none';
    if (window.SYSTEM_CONFIG && window.SYSTEM_CONFIG.site_effect) {
      initEff = window.SYSTEM_CONFIG.site_effect;
    } else {
      try { initEff = localStorage.getItem(STORAGE_KEY_EFFECT) || 'none'; } catch (e) {}
    }
    window.applySiteEffect(initEff, false);

    // Hide effects while Print Preview Modal is open
    const ppModal = document.getElementById('printPreviewModal');
    if (ppModal) {
      ppModal.addEventListener('show.bs.modal', () => document.body.classList.add('kpch-hide-effects'));
      ppModal.addEventListener('hidden.bs.modal', () => document.body.classList.remove('kpch-hide-effects'));
    }

    window.addEventListener('resize', () => {
      resizeCanvas();
      if (currentEffect !== 'none') createParticles(currentEffect);
    });
  });
})();
