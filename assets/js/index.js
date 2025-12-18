// ^ Write your JavaScript code here

// Interactive behavior for the portfolio website
// Features:
// - Theme toggle (light/dark) with persistence
// - Settings sidebar open/close + reset
// - Font selection with persistence
// - Theme color selection (injects CSS variables) with persistence
// - Smooth scroll for anchor links
// - Scroll-to-top button
// - Portfolio filters
// - Custom accessible select widgets for the contact form
// - Testimonials carousel with autoplay + controls + indicators
// - Contact form handling (client-side validation + toast)
// - Scrollspy to highlight nav links

(function () {
  // Helpers
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const htmlEl = document.documentElement;
  const bodyEl = document.body;

  // ---------- Persistent storage keys ----------
  const LS = {
    THEME: 'pf_theme', // 'dark' | 'light'
    FONT: 'pf_font', // 'tajawal' | 'alexandria' | 'cairo'
    THEME_COLOR: 'pf_theme_color', // theme key
  };

  // ---------- THEME TOGGLE ----------
  const themeToggleBtn = $('#theme-toggle-button');

  function applyTheme(theme) {
    if (theme === 'dark') {
      htmlEl.classList.add('dark');
      themeToggleBtn && themeToggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      htmlEl.classList.remove('dark');
      themeToggleBtn && themeToggleBtn.setAttribute('aria-pressed', 'false');
    }
    try { localStorage.setItem(LS.THEME, theme); } catch (e) {}
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(LS.THEME); } catch (e) {}
    if (!saved) {
      // if html has class dark initially, respect it
      saved = htmlEl.classList.contains('dark') ? 'dark' : 'light';
    }
    applyTheme(saved);
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = htmlEl.classList.contains('dark');
      applyTheme(isDark ? 'light' : 'dark');
    });
  }

  // ---------- SETTINGS SIDEBAR ----------
  const settingsToggle = $('#settings-toggle');
  const settingsSidebar = $('#settings-sidebar');
  const closeSettingsBtn = $('#close-settings');
  const resetBtn = $('#reset-settings');

  function openSettings() {
    settingsSidebar.classList.remove('translate-x-full');
    settingsSidebar.setAttribute('aria-hidden', 'false');
    settingsToggle.setAttribute('aria-expanded', 'true');
    // make it focusable
    settingsSidebar.querySelector('[role="radiogroup"], .font-option')?.focus?.();
  }
  function closeSettings() {
    settingsSidebar.classList.add('translate-x-full');
    settingsSidebar.setAttribute('aria-hidden', 'true');
    settingsToggle.setAttribute('aria-expanded', 'false');
    settingsToggle.focus();
  }

  settingsToggle?.addEventListener('click', () => {
    const isOpen = settingsSidebar.getAttribute('aria-hidden') === 'false';
    (isOpen ? closeSettings : openSettings)();
  });
  closeSettingsBtn?.addEventListener('click', closeSettings);

  // Close settings when pressing Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsSidebar && settingsSidebar.getAttribute('aria-hidden') === 'false') {
      closeSettings();
    }
  });

  // ---------- FONT SELECTION ----------
  const fontOptions = $$('.font-option');

  function applyFont(fontKey) {
    // remove font classes we know about
    bodyEl.classList.remove('font-tajawal', 'font-alexandria', 'font-cairo');
    switch (fontKey) {
      case 'alexandria':
        bodyEl.classList.add('font-alexandria');
        break;
      case 'cairo':
        bodyEl.classList.add('font-cairo');
        break;
      default:
        bodyEl.classList.add('font-tajawal');
    }
    try { localStorage.setItem(LS.FONT, fontKey); } catch (e) {}
  }

  function initFont() {
    let saved = null;
    try { saved = localStorage.getItem(LS.FONT); } catch (e) {}
    if (!saved) saved = 'tajawal';
    applyFont(saved);
    // update UI active states
    fontOptions.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.font === saved);
      btn.setAttribute('aria-checked', btn.dataset.font === saved ? 'true' : 'false');
    });
  }

  fontOptions.forEach(btn => {
    btn.addEventListener('click', () => {
      fontOptions.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      applyFont(btn.dataset.font);
    });
  });

  // ---------- THEME COLORS (inject CSS variables by data-theme) ----------
  const themeColorsGrid = $('#theme-colors-grid');
  // Define a few color palettes (primary/secondary/accent)
  const THEMES = [
    { key: 'indigo', label: 'Indigo', primary: '#6366f1', secondary: '#8b5cf6', accent: '#7c3aed' },
    { key: 'teal', label: 'Teal', primary: '#06b6d4', secondary: '#14b8a6', accent: '#0ea5a4' },
    { key: 'rose', label: 'Rose', primary: '#fb7185', secondary: '#f43f5e', accent: '#e11d48' },
    { key: 'amber', label: 'Amber', primary: '#f59e0b', secondary: '#f97316', accent: '#f97316' },
    { key: 'slate', label: 'Slate', primary: '#64748b', secondary: '#475569', accent: '#334155' },
  ];

  // Create a dynamic <style> that we will populate per selected theme
  let dynamicThemeStyle = document.getElementById('pf-dynamic-theme-style');
  if (!dynamicThemeStyle) {
    dynamicThemeStyle = document.createElement('style');
    dynamicThemeStyle.id = 'pf-dynamic-theme-style';
    document.head.appendChild(dynamicThemeStyle);
  }

  function generateThemeCss(themeKey) {
    const t = THEMES.find(x => x.key === themeKey) || THEMES[0];
    // define CSS variables, might be used by custom CSS or inlined components
    return `:root { --pf-primary: ${t.primary}; --pf-secondary: ${t.secondary}; --pf-accent: ${t.accent}; }
html.dark { --pf-primary: ${t.primary}; --pf-secondary: ${t.secondary}; --pf-accent: ${t.accent}; }`;
  }

  function applyThemeColor(themeKey) {
    dynamicThemeStyle.textContent = generateThemeCss(themeKey);
    try { localStorage.setItem(LS.THEME_COLOR, themeKey); } catch (e) {}
    // update meta theme-color for browsers
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', (THEMES.find(t => t.key === themeKey) || THEMES[0]).primary);
    // visually mark selection
    $$('.theme-color-option').forEach(el => el.classList.toggle('ring-2', el.dataset.key === themeKey));
  }

  function initThemeColorsUI() {
    if (!themeColorsGrid) return;
    themeColorsGrid.innerHTML = ''; // clear
    THEMES.forEach(t => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-color-option rounded-lg p-3 flex items-center gap-3 justify-between cursor-pointer transition-all';
      btn.setAttribute('aria-pressed', 'false');
      btn.dataset.key = t.key;

      btn.innerHTML = `
        <div class="flex items-center gap-2">
          <span aria-hidden="true" style="width:28px;height:28px;background:${t.primary};border-radius:6px;display:inline-block;box-shadow:0 1px 0 rgba(0,0,0,0.06)"></span>
          <div class="text-right">
            <div style="font-weight:700">${t.label}</div>
            <div style="font-size:12px;color:var(--pf-secondary, #666)">${t.primary}</div>
          </div>
        </div>
      `;
      btn.addEventListener('click', () => applyThemeColor(t.key));
      themeColorsGrid.appendChild(btn);
    });

    // restore saved or default
    let saved = null;
    try { saved = localStorage.getItem(LS.THEME_COLOR); } catch (e) {}
    if (!saved || !THEMES.some(t => t.key === saved)) saved = THEMES[0].key;
    applyThemeColor(saved);
  }

  // ---------- SMOOTH SCROLL for anchor links ----------
  const navLinks = $$('.nav-links a, footer a[href^="#"], a[href^="#"]');
  navLinks.forEach(a => {
    // only handle intra-page anchors
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#') || href === '#') return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // if settings were open, close them on navigation
      if (settingsSidebar && settingsSidebar.getAttribute('aria-hidden') === 'false') closeSettings();
    });
  });

  // ---------- SCROLL TO TOP ----------
  const scrollTopBtn = $('#scroll-to-top');
  function updateScrollTopVisibility() {
    const show = window.scrollY > 400;
    if (scrollTopBtn) {
      scrollTopBtn.style.opacity = show ? '1' : '0';
      scrollTopBtn.style.visibility = show ? 'visible' : 'hidden';
      scrollTopBtn.classList.toggle('opacity-0', !show);
      scrollTopBtn.classList.toggle('invisible', !show);
    }
  }
  window.addEventListener('scroll', updateScrollTopVisibility, { passive: true });
  updateScrollTopVisibility();
  scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ---------- PORTFOLIO FILTERING ----------
  const portfolioFilters = $$('#portfolio-filters .portfolio-filter');
  const portfolioItems = $$('#portfolio-grid .portfolio-item');

  function setPortfolioFilter(filterKey) {
    portfolioFilters.forEach(btn => {
      const isActive = btn.dataset.filter === filterKey;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    portfolioItems.forEach(item => {
      const cat = item.dataset.category || 'all';
      const show = filterKey === 'all' || cat === filterKey;
      item.style.display = show ? '' : 'none';
      item.setAttribute('aria-hidden', show ? 'false' : 'true');
    });
  }

  portfolioFilters.forEach(btn => {
    btn.addEventListener('click', () => setPortfolioFilter(btn.dataset.filter));
  });

  // initialize default filter
  if (portfolioFilters.length) {
    const active = portfolioFilters.find(b => b.classList.contains('active')) || portfolioFilters[0];
    setPortfolioFilter(active.dataset.filter);
  }

  // ---------- CUSTOM ACCESSIBLE SELECTS (contact form) ----------
  const customSelectWrappers = $$('.custom-select-wrapper');

  customSelectWrappers.forEach(wrapper => {
    const select = wrapper.querySelector('.custom-select');
    const optionsBox = wrapper.querySelector('.custom-options');
    const options = $$('.custom-option', wrapper);
    const selectedText = select.querySelector('.selected-text');

    function openOptions() {
      optionsBox.classList.remove('hidden');
      select.setAttribute('aria-expanded', 'true');
    }
    function closeOptions() {
      optionsBox.classList.add('hidden');
      select.setAttribute('aria-expanded', 'false');
    }

    // click to toggle
    select.addEventListener('click', (e) => {
      const isOpen = select.getAttribute('aria-expanded') === 'true';
      (isOpen ? closeOptions : openOptions)();
    });

    // keyboard support on the combobox
    select.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const isOpen = select.getAttribute('aria-expanded') === 'true';
        (isOpen ? closeOptions : openOptions)();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        openOptions();
        options[0]?.focus();
      }
    });

    options.forEach(opt => {
      opt.setAttribute('tabindex', '0');
      opt.addEventListener('click', () => {
        const val = opt.dataset.value || opt.textContent.trim();
        selectedText.textContent = val;
        select.dataset.selected = val;
        select.dataset.value = val;
        closeOptions();
      });
      opt.addEventListener('keydown', (e) => {
        const idx = options.indexOf(opt);
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          options[(idx + 1) % options.length].focus();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          options[(idx - 1 + options.length) % options.length].focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          opt.click();
          select.focus();
        } else if (e.key === 'Escape') {
          closeOptions();
          select.focus();
        }
      });
    });

    // close when clicking outside
    document.addEventListener('click', (e) => {
      if (!wrapper.contains(e.target)) closeOptions();
    });
  });

  // On form submit, create hidden inputs from custom selects (so the server receives them)
  const contactForm = $('form[aria-label="نموذج التواصل"]');
  function ensureHiddenInput(form, name, value) {
    let input = form.querySelector(`input[name="${name}"]`);
    if (!input) {
      input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      form.appendChild(input);
    }
    input.value = value || '';
  }

  // simple toast
  function showToast(msg, success = true) {
    const toast = document.createElement('div');
    toast.className = 'pf-toast fixed left-1/2 transform -translate-x-1/2 bottom-8 z-[9999] px-6 py-3 rounded-xl text-white shadow-lg';
    toast.style.background = success ? 'linear-gradient(90deg,var(--pf-primary,#6366f1),var(--pf-secondary,#8b5cf6))' : '#ef4444';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.style.opacity = '1', 10);
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // gather values
      const name = contactForm.querySelector('#full-name')?.value?.trim();
      const email = contactForm.querySelector('#email')?.value?.trim();
      const details = contactForm.querySelector('#project-details')?.value?.trim();
      const phone = contactForm.querySelector('#phone')?.value?.trim();

      // custom selects:
      const projectTypeSelect = contactForm.querySelector('[data-name="project-type"]');
      const budgetSelect = contactForm.querySelector('[data-name="budget"]');
      const projectType = projectTypeSelect?.dataset?.value || '';
      const budget = budgetSelect?.dataset?.value || '';

      // basic validation
      if (!name || !email || !details) {
        showToast('الرجاء تعبئة الحقول المطلوبة (الاسم، البريد، التفاصيل).', false);
        return;
      }

      // ensure hidden inputs for custom selects
      ensureHiddenInput(contactForm, 'project-type', projectType);
      ensureHiddenInput(contactForm, 'budget', budget);

      // simulate submission (since no backend). Show success and reset form.
      showToast('تم إرسال رسالتك. شكرًا! سأرد خلال 24 ساعة.');
      contactForm.reset();
      // reset custom selects UI
      $$('.custom-select .selected-text').forEach(st => st.textContent = st.closest('.custom-select').dataset.name === 'project-type' ? 'اختر نوع المشروع' : 'اختر الميزانية');
      $$('.custom-select').forEach(s => { delete s.dataset.value; delete s.dataset.selected; });
    });
  }

  // ---------- TESTIMONIALS CAROUSEL ----------
  const carousel = $('#testimonials-carousel');
  const prevBtn = $('#prev-testimonial');
  const nextBtn = $('#next-testimonial');
  const indicators = $$('.carousel-indicator');

  let carouselIndex = 0;
  let carouselTimer = null;
  const AUTOPLAY_DELAY = 6000;

  function updateCarousel(forcedIndex = null) {
    if (!carousel) return;
    const cards = $$('.testimonial-card', carousel);
    const count = cards.length;
    const containerWidth = carousel.parentElement.clientWidth; // visible area
    // determine items per view by checking card width
    const cardWidth = cards[0]?.clientWidth || carousel.clientWidth;
    let itemsPerView = Math.max(1, Math.round(containerWidth / (cardWidth || containerWidth)));
    const pages = Math.max(1, Math.ceil(count / itemsPerView));
    if (forcedIndex !== null) carouselIndex = forcedIndex;
    carouselIndex = (carouselIndex + pages) % pages;
    const scrollLeft = carouselIndex * containerWidth;
    carousel.parentElement.scrollTo({ left: scrollLeft, behavior: 'smooth' });

    // update indicators
    indicators.forEach(ind => {
      const idx = Number(ind.dataset.index || 0);
      ind.setAttribute('aria-selected', idx === carouselIndex ? 'true' : 'false');
      ind.classList.toggle('bg-accent', idx === carouselIndex);
    });
  }

  // Next / Prev handlers
  nextBtn?.addEventListener('click', () => { carouselIndex += 1; updateCarousel(); resetAutoplay(); });
  prevBtn?.addEventListener('click', () => { carouselIndex -= 1; updateCarousel(); resetAutoplay(); });
  indicators.forEach(ind => {
    ind.addEventListener('click', () => {
      carouselIndex = Number(ind.dataset.index || 0);
      updateCarousel(carouselIndex);
      resetAutoplay();
    });
  });

  function startAutoplay() {
    stopAutoplay();
    carouselTimer = setInterval(() => {
      carouselIndex += 1; updateCarousel();
    }, AUTOPLAY_DELAY);
  }
  function stopAutoplay() {
    if (carouselTimer) { clearInterval(carouselTimer); carouselTimer = null; }
  }
  function resetAutoplay() { stopAutoplay(); startAutoplay(); }

  // pause autoplay on hover/focus
  if (carousel) {
    carousel.parentElement.addEventListener('mouseenter', stopAutoplay);
    carousel.parentElement.addEventListener('mouseleave', startAutoplay);
    carousel.parentElement.addEventListener('focusin', stopAutoplay);
    carousel.parentElement.addEventListener('focusout', startAutoplay);
  }

  // init carousel on load & resize
  window.addEventListener('resize', () => updateCarousel());
  setTimeout(() => { updateCarousel(0); startAutoplay(); }, 300);

  // ---------- SCROLLSPY (highlight nav link for section in view) ----------
  const sections = $$('main section[id]');
  const navAnchors = $$('.nav-links a');

  if ('IntersectionObserver' in window && sections.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = e.target.id;
          navAnchors.forEach(a => {
            const href = a.getAttribute('href') || '';
            if (href === '#' + id) {
              a.classList.add('text-primary');
            } else {
              a.classList.remove('text-primary');
            }
          });
        }
      });
    }, { root: null, rootMargin: '0px 0px -40% 0px', threshold: 0.15 });

    sections.forEach(s => obs.observe(s));
  }

  // ---------- RESET SETTINGS ----------
  resetBtn?.addEventListener('click', () => {
    try {
      localStorage.removeItem(LS.THEME);
      localStorage.removeItem(LS.FONT);
      localStorage.removeItem(LS.THEME_COLOR);
    } catch (e) {}
    // reload to apply defaults
    location.reload();
  });

  // ---------- INIT ----------
  function init() {
    initTheme();
    initFont();
    initThemeColorsUI();
    updateScrollTopVisibility();
    // ensure portfolio filter is initialized already
    // ensure nav links smooth scroll applied
  }

  init();
})();