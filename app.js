/* ============================================================
   app.js — Sketcher Landing Page
   Funcionalidades: Carrusel dinámico, Dropzone, Formulario,
   Animaciones, Navbar, Parallax de coordenadas
   ============================================================ */

'use strict';

/* ── Constantes ─────────────────────────────────────────────── */
const FORMSPREE_ENDPOINT = 'https://getform.io/f/jco1m5cljcr';
const CARDS_VISIBLE = 3;   // Cards visibles en desktop
const JSON_PATH = './publicaciones.json';

/* ── Helpers ─────────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatDate(yyyyMm) {
  const [y, m] = yyyyMm.split('-');
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${months[parseInt(m, 10) - 1]} ${y}`;
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

/* SVG inline para card sin imagen */
function svgPlaceholder(id, color) {
  return `
    <div class="pub-card-svg-placeholder" style="color:${color};">
      <svg width="80" height="80" viewBox="0 0 80 80" fill="none" stroke="${color}" stroke-width="1" opacity=".35" aria-hidden="true">
        <rect x="8" y="8" width="64" height="64" rx="1" stroke-dasharray="5 3"/>
        <line x1="8" y1="8"  x2="18" y2="8"  stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="8" y1="8"  x2="8"  y2="18" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="72" y1="8"  x2="62" y2="8"  stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="72" y1="8"  x2="72" y2="18" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="8"  y1="72" x2="18" y2="72" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="8"  y1="72" x2="8"  y2="62" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="72" y1="72" x2="62" y2="72" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="72" y1="72" x2="72" y2="62" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="40" y1="20" x2="40" y2="48" stroke-width="1.5" stroke-dasharray="0"/>
        <polyline points="32,34 40,26 48,34" stroke-width="1.5" fill="none" stroke-dasharray="0"/>
        <line x1="30" y1="54" x2="50" y2="54" stroke-width="1.5" stroke-dasharray="0"/>
        <text x="40" y="66" text-anchor="middle" font-family="monospace" font-size="7" fill="${color}" stroke="none" opacity=".5">${id}</text>
      </svg>
    </div>`;
}

/* ── 1. NAVBAR ───────────────────────────────────────────────── */
(function initNavbar() {
  const navbar = $('#navbar');
  const links = $$('.nav-links a[href^="#"]');
  const hamburger = $('#nav-hamburger');
  const navLinks = $('#nav-links');

  // Scroll → scrolled class + active link
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveLink();
  }, { passive: true });

  function updateActiveLink() {
    const sections = ['hero', 'libreria', 'interaccion'];
    let current = 'hero';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    links.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
      a.removeAttribute('aria-current');
    });
    const activeLink = links.find(a => a.getAttribute('href') === `#${current}`);
    if (activeLink) activeLink.setAttribute('aria-current', 'page');
  }

  // Hamburger menu
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close menu on link click
  links.forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  }));

  updateActiveLink();
})();

/* ── 2. FOOTER YEAR ─────────────────────────────────────────── */
$('#footer-year').textContent = new Date().getFullYear();

/* ── 3. SCROLL REVEAL ───────────────────────────────────────── */
(function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal').forEach(el => observer.observe(el));
})();

/* ── 4. CAD COORDINATE TRACKER ──────────────────────────────── */
(function initCadCoords() {
  const container = $('#hero-photo-container');
  const xEl = $('#coord-x');
  const yEl = $('#coord-y');
  if (!container || !xEl || !yEl) return;

  container.addEventListener('mousemove', e => {
    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width * 360).toFixed(2);
    const y = ((e.clientY - rect.top) / rect.height * 420).toFixed(2);
    xEl.textContent = x;
    yEl.textContent = y;
  });

  container.addEventListener('mouseleave', () => {
    xEl.textContent = '0.00';
    yEl.textContent = '0.00';
  });
})();

/* ── 5. LOADING DOTS ANIMATION ──────────────────────────────── */
(function initLoadingDots() {
  const el = $('#loading-dots');
  if (!el) return;
  let i = 0;
  const dots = ['.', '..', '...'];
  const iv = setInterval(() => {
    if (!el.isConnected) { clearInterval(iv); return; }
    el.textContent = dots[i++ % 3];
  }, 400);
})();

/* ── 6. CAROUSEL ─────────────────────────────────────────────── */
(function initCarousel() {
  const track = $('#carousel-track');
  const dotsEl = $('#carousel-dots');
  const prevBtn = $('#carousel-prev');
  const nextBtn = $('#carousel-next');
  const counter = $('#carousel-counter');
  const viewport = $('#carousel-viewport');

  let currentIndex = 0;
  let publicaciones = [];
  let cardWidth = 0;
  let visibleCount = CARDS_VISIBLE;

  /* Build card HTML from data */
  function buildCard(pub) {
    const imageHtml = pub.imagenUrl
      ? `<img src="${pub.imagenUrl}" alt="Miniatura: ${pub.titulo}" loading="lazy" onerror="this.parentElement.innerHTML='${svgPlaceholder(pub.id, pub.categoriaColor).replace(/'/g, "\\'")}'" />`
      : svgPlaceholder(pub.id, pub.categoriaColor);

    const tagsHtml = (pub.tags || [])
      .map(t => `<span class="pub-card-tag">${t}</span>`)
      .join('');

    return `
      <article class="pub-card" role="listitem" aria-label="Publicación: ${pub.titulo}">
        <div class="pub-card-image">
          ${imageHtml}
          <span class="pub-card-id mono">${pub.id}</span>
        </div>
        <div class="pub-card-body">
          <div class="pub-card-meta">
            <span class="pub-card-cat" style="color:${pub.categoriaColor};border-color:${pub.categoriaColor}44;background:${pub.categoriaColor}10;">
              ${pub.categoria}
            </span>
            <span class="pub-card-date mono">${formatDate(pub.fecha)}</span>
          </div>
          <h3 class="pub-card-title">${pub.titulo}</h3>
          <p class="pub-card-desc">${pub.descripcion}</p>
          <div class="pub-card-tags">${tagsHtml}</div>
          <div class="pub-card-action">
            <button class="pub-card-btn" onclick="openModal(${JSON.stringify(pub).replace(/"/g, '&quot;')})" aria-label="Ver ficha de ${pub.titulo}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
              VER FICHA
            </button>

          </div>
        </div>
      </article>`;
  }

  /* Render dots */
  function renderDots(count, current) {
    dotsEl.innerHTML = '';
    const maxDots = Math.ceil(count - visibleCount + 1);
    for (let i = 0; i < Math.max(maxDots, 1); i++) {
      const dot = document.createElement('button');
      dot.className = `carousel-dot${i === current ? ' active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Ir a publicación ${i + 1}`);
      dot.setAttribute('aria-selected', i === current);
      dot.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(dot);
    }
  }

  /* Update carousel position */
  function goTo(index) {
    const max = Math.max(0, publicaciones.length - visibleCount);
    currentIndex = Math.max(0, Math.min(index, max));

    track.style.transform = `translateX(-${currentIndex * (cardWidth + 20)}px)`;

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex >= max;

    renderDots(publicaciones.length, currentIndex);

    const current = String(currentIndex + 1).padStart(2, '0');
    const total = String(publicaciones.length).padStart(2, '0');
    counter.textContent = `${current} / ${total}`;
  }

  /* Compute card width and visible count */
  function computeLayout() {
    const vw = viewport.offsetWidth;
    if (vw < 480) { visibleCount = 1; cardWidth = vw - 32; }
    else if (vw < 820) { visibleCount = 2; cardWidth = Math.floor((vw - 20) / 2) - 16; }
    else { visibleCount = 3; cardWidth = 300; }

    // Set card widths
    $$('.pub-card').forEach(c => { c.style.flex = `0 0 ${cardWidth}px`; });
    goTo(currentIndex);
  }

  /* Fetch and render */
  async function load() {
    try {
      const res = await fetch(`${JSON_PATH}?_=${Date.now()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      publicaciones = (await res.json()).reverse();

      track.innerHTML = publicaciones.map(buildCard).join('');

      renderDots(publicaciones.length, 0);
      computeLayout();

    } catch (err) {
      console.error('[Carousel] Error cargando publicaciones.json:', err);
      track.innerHTML = `
        <div style="padding:40px 20px;font-family:var(--font-mono);font-size:.75rem;color:var(--text-muted);text-align:center;">
          // ERROR: No se pudo cargar publicaciones.json<br/>
          // Verifica que el archivo esté en la misma carpeta que index.html<br/>
          // y que uses un servidor HTTP local (no file://).
        </div>`;
    }
  }

  /* Controls */
  prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  /* Keyboard navigation */
  document.addEventListener('keydown', e => {
    const section = document.getElementById('libreria');
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex + 1); }
    }
  });

  /* Touch swipe */
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(currentIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(computeLayout, 150);
  });

  load();
})();

/* ── 7. DROPZONE ─────────────────────────────────────────────── */
(function initDropzone() {
  const zone = $('#dropzone');
  const fileInput = $('#file-input');
  const fileList = $('#file-list');
  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  let uploadedFiles = [];

  function addFiles(newFiles) {
    const valid = [...newFiles].filter(f => {
      if (f.size > MAX_SIZE) {
        alert(`"${f.name}" supera el límite de 10 MB.`);
        return false;
      }
      return true;
    });

    uploadedFiles = [...uploadedFiles, ...valid];
    renderFileList();
    if (uploadedFiles.length > 0) zone.classList.add('has-files');
  }

  function removeFile(index) {
    uploadedFiles.splice(index, 1);
    renderFileList();
    if (uploadedFiles.length === 0) zone.classList.remove('has-files');
  }

  function renderFileList() {
    fileList.innerHTML = uploadedFiles.map((f, i) => `
      <div class="file-item" role="listitem">
        <svg class="file-item-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <polyline points="9 15 11 17 15 13"/>
        </svg>
        <span class="file-item-name">${f.name}</span>
        <span class="file-item-size mono">${formatFileSize(f.size)}</span>
        <button class="file-item-remove" onclick="removeFileAt(${i})" aria-label="Eliminar ${f.name}">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>`).join('');
  }

  // Expose for inline onclick and form submission
  window.removeFileAt = removeFile;
  window.getUploadedFiles = () => uploadedFiles;
  window.clearUploadedFiles = () => {
    uploadedFiles = [];
    renderFileList();
    zone.classList.remove('has-files');
  };

  // File input change
  fileInput.addEventListener('change', e => addFiles(e.target.files));

  // Drag events
  ['dragenter', 'dragover'].forEach(ev => {
    zone.addEventListener(ev, e => {
      e.preventDefault();
      zone.classList.add('dragging');
    });
  });

  ['dragleave', 'dragend'].forEach(ev => {
    zone.addEventListener(ev, () => zone.classList.remove('dragging'));
  });

  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragging');
    addFiles(e.dataTransfer.files);
  });

  // Click / keyboard trigger
  zone.addEventListener('click', e => {
    if (e.target === fileInput) return;
    fileInput.click();
  });

  zone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
})();

/* ── 8. FORMULARIO — FORMSPREE ──────────────────────────────── */
(function initForm() {
  const form = $('#consulta-form');
  const btnSubmit = $('#btn-submit');
  const status = $('#form-status');
  const emailIn = $('#form-email');
  const replyIn = $('#form-reply');

  if (!form) return;

  // Mirror email to _replyto hidden field
  emailIn.addEventListener('input', () => {
    if (replyIn) replyIn.value = emailIn.value;
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Simple client-side validation
    const nombre = $('#form-nombre').value.trim();
    const email = emailIn.value.trim();
    const tipo = $('#form-tipo').value;
    const consulta = $('#form-consulta').value.trim();

    if (!nombre || !email || !tipo || !consulta) {
      showStatus('error', '// ERROR: Todos los campos son obligatorios.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showStatus('error', '// ERROR: Formato de email inválido.');
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = '// PROCESANDO...';

    try {
      // Mapear campos para Getform.io (Forminit API)
      const data = new FormData();
      data.append('fi-sender-fullName', $('#form-nombre').value.trim());
      data.append('fi-sender-email', email);
      data.append('fi-text-subject', $('#form-tipo').value);
      data.append('fi-text-message', $('#form-consulta').value.trim());
      
      // Adjuntar los archivos del dropzone
      if (window.getUploadedFiles) {
        window.getUploadedFiles().forEach((f, i) => {
          data.append(`fi-file-adjunto${i + 1}`, f, f.name);
        });
      }

      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });
      
      const responseData = await res.json();

      if (res.ok && responseData.success !== false) {
        form.reset();
        if (window.clearUploadedFiles) window.clearUploadedFiles();
        showStatus('success', '// STATUS: 200 OK — Consulta enviada correctamente. Respuesta en < 48 h.');
      } else {
        const err = responseData;
        console.error('[Form] Formspree error:', err);
        showStatus('error', '// ERROR: No se pudo enviar. Intente de nuevo o escríbame directamente.');
      }
    } catch (err) {
      console.error('[Form] Network error:', err);
      showStatus('error', '// ERROR: Fallo de red. Verifique su conexión e intente nuevamente.');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        ENVIAR CONSULTA →`;
    }
  });

  function showStatus(type, msg) {
    status.className = `form-status ${type}`;
    status.textContent = msg;
    status.style.display = 'block';
    setTimeout(() => { status.style.display = 'none'; }, 6000);
  }
})();

/* ── 9. SMOOTH SCROLL para links âncora ────────────────────── */
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── 10. FOOTER COORDS (live location flavor) ───────────────── */
(function initFooterCoords() {
  const el = $('#footer-coords');
  if (!el) return;
  el.textContent = `LAT: -12.0464° · LNG: -77.0428° · UTC-5 · v2.4.0`;
})();

/* ── 11. MODAL FICHA TÉCNICA ─────────────────────────────────── */
(function initModal() {
  const backdrop  = $('#modal-backdrop');
  const closeBtn  = $('#modal-close');
  if (!backdrop || !closeBtn) return;

  function openModal(pub) {
    // Populate image area
    const imgArea = $('#modal-image');
    // Clear previous image (keep corners)
    const corners = [...imgArea.querySelectorAll('.modal-image-corner')];
    imgArea.innerHTML = '';
    corners.forEach(c => imgArea.appendChild(c));

    if (pub.imagenUrl) {
      const img = document.createElement('img');
      img.src = pub.imagenUrl;
      img.alt = `Imagen de ${pub.titulo}`;
      img.onerror = () => {
        img.replaceWith(buildImgPlaceholder(pub));
      };
      imgArea.insertBefore(img, corners[0]);
    } else {
      imgArea.insertBefore(buildImgPlaceholder(pub), corners[0]);
    }

    // Title bar filename
    const ext = pub.archivoUrl && pub.archivoUrl !== '#' ? pub.archivoUrl.split('.').pop().toUpperCase() : 'PDF';
    $('#modal-titlebar-name').textContent =
      pub.titulo.toUpperCase().replace(/[^A-Z0-9]/g, '_').slice(0, 40) + '.' + ext;

    // Meta
    $('#modal-cat').textContent  = pub.categoria;
    $('#modal-cat').style.color         = pub.categoriaColor;
    $('#modal-cat').style.borderColor   = pub.categoriaColor + '55';
    $('#modal-cat').style.background    = pub.categoriaColor + '12';
    $('#modal-date').textContent = formatDate(pub.fecha);
    $('#modal-id').textContent   = pub.id;

    // Title & desc
    $('#modal-title').textContent = pub.titulo;
    $('#modal-desc').textContent  = pub.descripcion;

    // Tags
    $('#modal-tags').innerHTML = (pub.tags || [])
      .map(t => `<span class="modal-tag">${t}</span>`)
      .join('');

    // Actions
    const hasFile = pub.archivoUrl && pub.archivoUrl !== '#';
    $('#modal-actions').innerHTML = hasFile
      ? `<a href="${pub.archivoUrl}" class="modal-btn-primary" target="_blank" rel="noopener">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
             <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
           </svg>
           ABRIR DOCUMENTO
         </a>
         <button class="modal-btn-secondary" onclick="closeModal()">
           CERRAR
         </button>`
      : `<button class="modal-btn-secondary" onclick="closeModal()">
           CERRAR
         </button>`;

    // Show modal
    backdrop.removeAttribute('hidden');
    requestAnimationFrame(() => backdrop.classList.add('open'));
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => backdrop.setAttribute('hidden', ''), 300);
  }

  function buildImgPlaceholder(pub) {
    const div = document.createElement('div');
    div.className = 'modal-image-placeholder';
    div.innerHTML = `
      <svg width="100" height="100" viewBox="0 0 100 100" fill="none"
           stroke="${pub.categoriaColor}" stroke-width="1" opacity=".3" aria-hidden="true">
        <rect x="10" y="10" width="80" height="80" rx="2" stroke-dasharray="6 3"/>
        <line x1="10" y1="10" x2="22" y2="10" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="10" y1="10" x2="10" y2="22" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="90" y1="10" x2="78" y2="10" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="90" y1="10" x2="90" y2="22" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="10" y1="90" x2="22" y2="90" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="10" y1="90" x2="10" y2="78" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="90" y1="90" x2="78" y2="90" stroke-width="2.5" stroke-dasharray="0"/>
        <line x1="90" y1="90" x2="90" y2="78" stroke-width="2.5" stroke-dasharray="0"/>
        <text x="50" y="55" text-anchor="middle" font-family="monospace"
              font-size="9" fill="${pub.categoriaColor}" stroke="none" opacity=".6">${pub.id}</text>
      </svg>`;
    return div;
  }

  // Close on backdrop click
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeModal();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });

  closeBtn.addEventListener('click', closeModal);

  // Expose globally so inline onclick in cards can call it
  window.openModal  = openModal;
  window.closeModal = closeModal;
})();
