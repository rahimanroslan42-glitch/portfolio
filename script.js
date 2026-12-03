document.addEventListener('DOMContentLoaded', () => {
  // 1. Current Year in Footer
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // 2. Mobile Drawer Navigation Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-contact-btn');

  const closeMobileDrawer = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.classList.remove('open');
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileDrawer.classList.toggle('open');
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', closeMobileDrawer);
    });

    document.addEventListener('click', (e) => {
      if (
        !mobileDrawer.contains(e.target) &&
        !menuToggle.contains(e.target) &&
        mobileDrawer.classList.contains('open')
      ) {
        closeMobileDrawer();
      }
    });
  }

  // 3. Scroll Header Elevation & Progress Bar
  const headerContainer = document.querySelector('.header-container');
  const progressBar = document.getElementById('scroll-progress-bar');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    if (headerContainer) {
      headerContainer.classList.toggle('scrolled', scrollTop > 40);
    }
    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }
  };

  // 4. Accurate Section Paging & Active Nav / Dot Sync (7 Pages)
  const navLinks = document.querySelectorAll('.nav-links .nav-link, .nav-contact-btn');
  const pageDots = document.querySelectorAll('.page-dots .page-dot');
  const sections = Array.from(document.querySelectorAll('main > section[id]'));
  let lockedSectionId = null;
  let lockTimer = null;

  const setActiveSection = (activeId) => {
    navLinks.forEach(link => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', isMatch);
    });
    pageDots.forEach(dot => {
      const isMatch = dot.dataset.section === activeId;
      dot.classList.toggle('active', isMatch);
    });
  };

  const detectActiveSection = () => {
    if (lockedSectionId) return;

    const viewportProbe = window.scrollY + window.innerHeight * 0.38;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    if (atBottom && sections.length > 0) {
      setActiveSection(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0]?.id || 'home';
    for (const section of sections) {
      if (section.offsetTop <= viewportProbe) {
        currentId = section.id;
      }
    }
    setActiveSection(currentId);
  };

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetSelector = anchor.getAttribute('href');
      if (!targetSelector || targetSelector === '#') return;
      const targetSection = document.querySelector(targetSelector);
      if (!targetSection) return;

      e.preventDefault();
      const targetId = targetSection.getAttribute('id');

      if (targetId) {
        lockedSectionId = targetId;
        setActiveSection(targetId);
        clearTimeout(lockTimer);
        lockTimer = setTimeout(() => {
          lockedSectionId = null;
          detectActiveSection();
        }, 850);
      }

      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.replaceState(null, '', targetSelector);
    });
  });

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(() => {
          updateScrollUI();
          detectActiveSection();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();
  detectActiveSection();

  // 5. Scroll-Triggered Staggered Reveal Animations
  document.documentElement.classList.add('reveal-ready');

  const staggerGroups = [
    '.projects-grid .project-card',
    '.skills-grid .skill-card',
    '.qualities-grid .quality-item',
    '.timeline .timeline-item'
  ];

  staggerGroups.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add('reveal-item');
      el.style.setProperty('--reveal-delay', `${Math.min(index * 95, 450)}ms`);
    });
  });

  const singleReveals = document.querySelectorAll(
    '.section-badge, .section-title, .section-subtitle, .about-card, .project-filters, .hci-principles-bar, .contact-info-panel, .contact-form'
  );
  singleReveals.forEach(el => {
    if (!el.classList.contains('reveal-item')) {
      el.classList.add('reveal-item');
      const localDelay = el.classList.contains('section-title')
        ? 70
        : el.classList.contains('section-subtitle') || el.classList.contains('contact-form')
          ? 140
          : 0;
      el.style.setProperty('--reveal-delay', `${localDelay}ms`);
    }
  });

  const revealTargets = document.querySelectorAll('.reveal-item, .timeline');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.1
      }
    );

    revealTargets.forEach(target => revealObserver.observe(target));
  } else {
    revealTargets.forEach(target => target.classList.add('is-visible'));
  }

  // 6. Interactive Cursor Spotlight on Cards & Hero Ambient Parallax
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    const spotlightCards = document.querySelectorAll(
      '.about-card, .timeline-content, .project-card, .skill-card, .quality-item, .contact-info-panel, .contact-form'
    );

    spotlightCards.forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mouse-x', `${x.toFixed(1)}%`);
        card.style.setProperty('--mouse-y', `${y.toFixed(1)}%`);
      });
    });

    const heroSection = document.getElementById('home');
    const ambientGlow = document.querySelector('.ambient-glow');
    if (heroSection && ambientGlow) {
      heroSection.addEventListener('pointermove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const offsetX = ((e.clientX - rect.left) / rect.width - 0.5) * 36;
        const offsetY = ((e.clientY - rect.top) / rect.height - 0.5) * 36;
        ambientGlow.style.setProperty('--parallax-x', `${offsetX.toFixed(1)}px`);
        ambientGlow.style.setProperty('--parallax-y', `${offsetY.toFixed(1)}px`);
      });

      heroSection.addEventListener('pointerleave', () => {
        ambientGlow.style.setProperty('--parallax-x', '0px');
        ambientGlow.style.setProperty('--parallax-y', '0px');
      });
    }
  }

  // 7. Project Category Filter Tabs
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach(other => {
        const isActive = other === btn;
        other.classList.toggle('active', isActive);
        other.setAttribute('aria-selected', String(isActive));
      });

      projectCards.forEach(card => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  // 8. Project Case-Study Data & Interactive Modal
  const PROJECT_DATA = {
    'utem-dbms': {
      badge: 'UTeM Coursework • Database Systems',
      title: 'UTeM Lab & Equipment Inventory DBMS',
      img: 'assets/project-utem-dbms.svg',
      summary:
        'Designed a normalized 3NF MySQL relational database and web portal for tracking FTMK laboratory equipment loans, maintenance logs, and student checkout status with indexed queries.',
      metrics: [
        { value: '3NF', label: 'Schema Normalization' },
        { value: '14 ms', label: 'Avg Indexed Query Time' },
        { value: '12 Tables', label: 'Referential Integrity' }
      ],
      hci: [
        {
          heading: 'Information Organisation',
          text: 'Grouped inventory tasks into clear workbench views (Assets, Active Loans, ER Schema) so lab technicians locate overdue items in two clicks.'
        },
        {
          heading: 'UI & Error Prevention',
          text: 'Foreign-key constraints and inline form validation prevent invalid matric numbers or double-booking damaged equipment.'
        },
        {
          heading: 'Database Architecture',
          text: 'Composite indexes on (matric_no, loan_status) and normalized lookup tables eliminate update anomalies across 1,400+ lab items.'
        },
        {
          heading: 'Design Principles',
          text: 'Status badges use consistent color + text labels (Returned, Active, Reserved) so status never relies on color alone.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Interactive SQL Query Preview</h4>
            <p>Select a query preset to inspect how the normalized UTeM lab schema retrieves real-time records.</p>
            <div class="sql-preset-btns">
              <button type="button" class="sql-preset-btn active" data-sql="active">Active Student Loans</button>
              <button type="button" class="sql-preset-btn" data-sql="overdue">Low-Stock Lab Kits</button>
              <button type="button" class="sql-preset-btn" data-sql="summary">Faculty Usage Summary</button>
            </div>
            <pre class="sql-output-box" id="sql-output-box"></pre>
          </div>
        `;
        const presets = {
          active: `SELECT s.matric_no, a.item_name, l.due_date, l.status\nFROM loans l\nJOIN students s ON l.matric_no = s.matric_no\nJOIN lab_assets a ON l.asset_id = a.asset_id\nWHERE l.status = 'ACTIVE';\n\n-- Result (2 rows, 11 ms)\nB032410114 | Arduino Mega 2560 Dev Kit | 2026-12-08 | ACTIVE\nB032410209 | Cisco Catalyst 2960 Switch | 2026-12-10 | ACTIVE`,
          overdue: `SELECT asset_code, item_name, available_qty\nFROM lab_assets\nWHERE available_qty <= 3\nORDER BY available_qty ASC;\n\n-- Result (2 rows, 8 ms)\nFTMK-OSC-04 | Tektronix TBS1052C Oscilloscope | 2 left\nFTMK-NET-12 | Fiber Optic Splicing Kit        | 3 left`,
          summary: `SELECT f.faculty_code, COUNT(l.loan_id) AS total_loans\nFROM faculties f\nLEFT JOIN students s ON f.faculty_id = s.faculty_id\nLEFT JOIN loans l ON s.matric_no = l.matric_no\nGROUP BY f.faculty_code;\n\n-- Result (3 rows, 14 ms)\nFTMK | 412 loans\nFKE  | 189 loans\nFTKEE| 124 loans`
        };
        const out = mount.querySelector('#sql-output-box');
        out.textContent = presets.active;
        mount.querySelectorAll('.sql-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            mount.querySelectorAll('.sql-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            out.textContent = presets[btn.dataset.sql];
          });
        });
      }
    },
    'utem-hci': {
      badge: 'UTeM Coursework • Human-Computer Interaction',
      title: 'UTeM SmartCampus HCI Prototype',
      img: 'assets/project-utem-hci.svg',
      summary:
        'High-fidelity campus room-booking and shuttle tracker prototype designed around Shneiderman’s Eight Golden Rules, Gestalt visual grouping, and WCAG AA accessibility.',
      metrics: [
        { value: '88 / 100', label: 'SUS Usability Score' },
        { value: '3 Clicks', label: 'Room Booking Flow' },
        { value: 'WCAG AA', label: 'Contrast Verified' }
      ],
      hci: [
        {
          heading: 'Information Organisation',
          text: 'Card-sorted campus tasks into Map, Live Room Availability, and Quick QR Pass so students do not hunt through nested menus.'
        },
        {
          heading: 'User-Interface Design',
          text: 'Responsive desktop split-pane and thumb-friendly mobile bottom CTA ensure seamless use on laptops and phones.'
        },
        {
          heading: 'Design Principles',
          text: 'Applies Fitts’s Law (large primary booking button), clear affordances, and immediate confirmation feedback.'
        },
        {
          heading: 'Usability Testing',
          text: 'Iterated from low-fidelity wireframes to high-fidelity mockups after peer walkthroughs, achieving an 88/100 SUS score.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Interactive Wireframe ↔ High-Fidelity Comparison Slider</h4>
            <p>Drag the slider below to compare the low-fidelity HCI wireframe blueprint against the final high-fidelity UI prototype.</p>
            <div class="compare-stage">
              <img src="assets/project-utem-hci.svg" alt="High-Fidelity UTeM SmartCampus UI">
              <div class="compare-overlay" id="compare-overlay" style="width: 50%;">
                <img src="assets/project-wireframe.svg" alt="Low-Fidelity Wireframe Blueprint">
              </div>
            </div>
            <label class="demo-control-label">
              <span>Wireframe Coverage: <strong id="compare-pct">50%</strong></span>
              <input type="range" min="0" max="100" value="50" class="compare-range" id="compare-range" aria-label="Wireframe to high-fidelity comparison slider">
            </label>
          </div>
        `;
        const range = mount.querySelector('#compare-range');
        const overlay = mount.querySelector('#compare-overlay');
        const pct = mount.querySelector('#compare-pct');
        range.addEventListener('input', () => {
          overlay.style.width = `${range.value}%`;
          pct.textContent = `${range.value}%`;
        });
      }
    },
    'freelance-web': {
      badge: 'Freelance Client Project • Full-Stack Web',
      title: 'Seri Studio Booking & Catalog Portal',
      img: 'assets/project-freelance-web.svg',
      summary:
        'Built a responsive web catalog and booking platform for a local studio client, combining luxury visual branding with PostgreSQL transaction locks to prevent overlapping appointments.',
      metrics: [
        { value: '98 / 100', label: 'Lighthouse Performance' },
        { value: '0', label: 'Double-Bookings' },
        { value: 'Mobile-1st', label: 'Responsive Grid' }
      ],
      hci: [
        {
          heading: 'Information Organisation',
          text: 'Three-step progressive booking flow (Package → Date/Slot → Confirmation) reduces cognitive load for first-time visitors.'
        },
        {
          heading: 'Database Reliability',
          text: 'PostgreSQL unique constraints on (booking_date, slot_time) guarantee atomic slot reservation even under concurrent requests.'
        },
        {
          heading: 'Visual Consistency',
          text: 'Unified spacing tokens, accessible sage-on-dark-teal CTAs, and transparent RM pricing cards build client trust.'
        },
        {
          heading: 'Added Value',
          text: 'Automated booking summary receipts and a lightweight admin CRUD dashboard replaced manual spreadsheet tracking.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Interactive Slot-Locking Booking Simulator</h4>
            <p>Test how the booking UI handles available vs. PostgreSQL-locked appointment slots.</p>
            <div class="sql-preset-btns" id="slot-btns">
              <button type="button" class="sql-preset-btn active" data-slot="10:30 AM" data-status="available">15 Dec • 10:30 AM (Available)</button>
              <button type="button" class="sql-preset-btn" data-slot="02:00 PM" data-status="locked">15 Dec • 02:00 PM (Booked)</button>
              <button type="button" class="sql-preset-btn" data-slot="04:30 PM" data-status="available">15 Dec • 04:30 PM (Available)</button>
            </div>
            <div class="sql-output-box" id="slot-feedback">Selected 10:30 AM — Slot is AVAILABLE. Ready for PostgreSQL INSERT with UNIQUE(date, slot) lock.</div>
          </div>
        `;
        const feedback = mount.querySelector('#slot-feedback');
        mount.querySelectorAll('#slot-btns .sql-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            mount.querySelectorAll('#slot-btns .sql-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.status === 'locked') {
              feedback.textContent = `Blocked ${btn.dataset.slot} — Slot already locked in PostgreSQL. Error prevented before form submission.`;
            } else {
              feedback.textContent = `Selected ${btn.dataset.slot} — Slot is AVAILABLE. Ready for PostgreSQL INSERT with UNIQUE(date, slot) lock.`;
            }
          });
        });
      }
    },
    'mrsm-science': {
      badge: 'Previous Institution • MRSM Kuala Krai',
      title: 'STEM Wave & Formula Explorer',
      img: 'assets/project-mrsm-science.svg',
      summary:
        'An interactive pure-science revision companion built during my MRSM years to visualize transverse wave equations and organize Additional Mathematics, Physics, and Chemistry formulas.',
      metrics: [
        { value: 'HTML5', label: 'Live Canvas Plotter' },
        { value: '3 Subjects', label: 'AddMath, Physics, Chem' },
        { value: 'Real-Time', label: 'Parameter Controls' }
      ],
      hci: [
        {
          heading: 'Multimedia Learning',
          text: 'Direct manipulation sliders link mathematical variables (frequency, amplitude) directly to immediate visual wave feedback.'
        },
        {
          heading: 'Information Organisation',
          text: 'Color-coded formula cards grouped by subject reduce revision clutter during exam preparation.'
        },
        {
          heading: 'Design Principles',
          text: 'Applies Shneiderman’s direct manipulation principle: users learn physics relationships by dragging controls rather than reading static text.'
        },
        {
          heading: 'Technical Foundation',
          text: 'Pure JavaScript trigonometry rendered at 60fps on HTML5 Canvas with zero external charting libraries.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Live HTML5 Canvas Wave Simulator</h4>
            <p>Adjust frequency and amplitude to see real-time physics visualization: <code id="wave-eq">y(x) = 45 sin(2.0x)</code></p>
            <div class="demo-controls-row">
              <label class="demo-control-label">
                <span>Amplitude: <strong id="amp-val">45</strong> px</span>
                <input type="range" min="15" max="75" value="45" id="wave-amp" class="compare-range">
              </label>
              <label class="demo-control-label">
                <span>Frequency: <strong id="freq-val">2.0</strong> Hz</span>
                <input type="range" min="1" max="6" step="0.5" value="2" id="wave-freq" class="compare-range">
              </label>
            </div>
            <canvas id="wave-canvas" class="wave-canvas" width="760" height="220"></canvas>
          </div>
        `;
        const canvas = mount.querySelector('#wave-canvas');
        const ctx = canvas.getContext('2d');
        const ampInput = mount.querySelector('#wave-amp');
        const freqInput = mount.querySelector('#wave-freq');
        const ampVal = mount.querySelector('#amp-val');
        const freqVal = mount.querySelector('#freq-val');
        const waveEq = mount.querySelector('#wave-eq');

        const drawWave = () => {
          const amp = Number(ampInput.value);
          const freq = Number(freqInput.value);
          ampVal.textContent = amp;
          freqVal.textContent = freq.toFixed(1);
          waveEq.textContent = `y(x) = ${amp} sin(${freq.toFixed(1)}x)`;

          ctx.clearRect(0, 0, canvas.width, canvas.height);
          // Grid axis
          ctx.strokeStyle = 'rgba(142, 182, 155, 0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, canvas.height / 2);
          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();

          // Primary wave
          ctx.strokeStyle = '#8eb69b';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = 0; x <= canvas.width; x += 2) {
            const rad = (x / canvas.width) * Math.PI * 2 * freq;
            const y = canvas.height / 2 + Math.sin(rad) * amp;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        };

        ampInput.addEventListener('input', drawWave);
        freqInput.addEventListener('input', drawWave);
        drawWave();
      }
    }
  };

  const projectModal = document.getElementById('project-modal');
  const closeProjectModalBtn = document.getElementById('close-project-modal');
  const modalTabs = document.querySelectorAll('.modal-tab');
  const modalTabPanels = document.querySelectorAll('.modal-tab-panel');
  let lastFocusedTrigger = null;

  const setModalTab = (tabName) => {
    modalTabs.forEach(tab => {
      const isMatch = tab.dataset.modalTab === tabName;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    modalTabPanels.forEach(panel => {
      const isMatch = panel.dataset.tabPanel === tabName;
      panel.classList.toggle('active', isMatch);
      panel.hidden = !isMatch;
    });
  };

  modalTabs.forEach(tab => {
    tab.addEventListener('click', () => setModalTab(tab.dataset.modalTab));
  });

  const openProjectModal = (projectId, triggerEl) => {
    const data = PROJECT_DATA[projectId];
    if (!data || !projectModal) return;

    lastFocusedTrigger = triggerEl || null;
    document.getElementById('modal-project-badge').textContent = data.badge;
    document.getElementById('modal-project-title').textContent = data.title;
    const modalImg = document.getElementById('modal-project-img');
    modalImg.src = data.img;
    modalImg.alt = `${data.title} interface preview`;
    document.getElementById('modal-project-summary').textContent = data.summary;

    const metricsMount = document.getElementById('modal-project-metrics');
    metricsMount.innerHTML = data.metrics
      .map(m => `<div class="modal-metric-box"><strong>${m.value}</strong><span>${m.label}</span></div>`)
      .join('');

    const hciMount = document.getElementById('modal-hci-grid');
    hciMount.innerHTML = data.hci
      .map(item => `<div class="modal-hci-card"><h4>${item.heading}</h4><p>${item.text}</p></div>`)
      .join('');

    const interactiveMount = document.getElementById('modal-interactive-mount');
    data.renderDemo(interactiveMount);

    setModalTab('overview');
    projectModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeProjectModalBtn?.focus();
  };

  const closeProjectModal = () => {
    if (!projectModal || projectModal.hidden) return;
    projectModal.hidden = true;
    document.body.style.overflow = '';
    lastFocusedTrigger?.focus();
  };

  document.querySelectorAll('.project-inspect-btn').forEach(btn => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project, btn));
  });

  closeProjectModalBtn?.addEventListener('click', closeProjectModal);
  projectModal?.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  // 9. Printable CV / Resume Modal
  const cvModal = document.getElementById('cv-modal');
  const closeCvModalBtn = document.getElementById('close-cv-modal');
  const printCvBtn = document.getElementById('print-cv-btn');
  const cvTriggers = document.querySelectorAll('#open-cv-hero, #open-cv-about, #open-cv-contact');

  const openCvModal = (triggerEl) => {
    if (!cvModal) return;
    lastFocusedTrigger = triggerEl || null;
    cvModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeCvModalBtn?.focus();
  };

  const closeCvModal = () => {
    if (!cvModal || cvModal.hidden) return;
    cvModal.hidden = true;
    document.body.style.overflow = '';
    lastFocusedTrigger?.focus();
  };

  cvTriggers.forEach(btn => {
    btn.addEventListener('click', () => openCvModal(btn));
  });
  closeCvModalBtn?.addEventListener('click', closeCvModal);
  cvModal?.addEventListener('click', (e) => {
    if (e.target === cvModal) closeCvModal();
  });
  printCvBtn?.addEventListener('click', () => window.print());

  // Global Escape handler for drawer and modals
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (mobileDrawer?.classList.contains('open')) closeMobileDrawer();
    if (projectModal && !projectModal.hidden) closeProjectModal();
    if (cvModal && !cvModal.hidden) closeCvModal();
  });

  // 10. Interactive Contact Form Validation & Feedback (Error Prevention)
  const contactForm = document.getElementById('portfolio-contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const feedback = document.getElementById('form-feedback');
      const submitBtn = document.getElementById('submit-btn');
      const nameVal = document.getElementById('name')?.value.trim() || '';
      const emailVal = document.getElementById('email')?.value.trim() || '';
      const subjectVal = document.getElementById('subject')?.value.trim() || '';
      const messageVal = document.getElementById('message')?.value.trim() || '';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!nameVal || !emailVal || !subjectVal || !messageVal) {
        if (feedback) {
          feedback.textContent = 'Please complete all required fields before sending your message.';
          feedback.className = 'form-feedback error';
        }
        return;
      }

      if (!emailRegex.test(emailVal)) {
        if (feedback) {
          feedback.textContent = 'Please enter a valid email address (for example: name@domain.com).';
          feedback.className = 'form-feedback error';
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';
      }

      setTimeout(() => {
        if (feedback) {
          feedback.textContent = `Thanks, ${nameVal}! Your message has been recorded in this prototype and I'll respond shortly.`;
          feedback.className = 'form-feedback success';
        }
        contactForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
        }
      }, 300);
    });
  }
});
