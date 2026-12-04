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
  const navLinks = document.querySelectorAll(
    '.nav-links .nav-link, .nav-contact-btn, .mobile-link, .mobile-contact-btn'
  );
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
    '.section-badge, .section-title, .section-subtitle, .about-photo-stage, .about-card, .project-filters, .hci-principles-bar, .contact-info-panel'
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

    // Interactive 3D tilt + spotlight on Home portrait
    const portraitWrap = document.getElementById('hero-portrait-wrap');
    const portraitCard = document.getElementById('hero-portrait-card');
    if (portraitWrap && portraitCard) {
      portraitWrap.addEventListener('pointermove', (e) => {
        const rect = portraitCard.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        const clampedX = Math.max(0, Math.min(1, relX));
        const clampedY = Math.max(0, Math.min(1, relY));
        const tiltY = (clampedX - 0.5) * 16;
        const tiltX = (0.5 - clampedY) * 14;

        portraitCard.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
        portraitCard.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
        portraitCard.style.setProperty('--spot-x', `${(clampedX * 100).toFixed(1)}%`);
        portraitCard.style.setProperty('--spot-y', `${(clampedY * 100).toFixed(1)}%`);
      });

      portraitWrap.addEventListener('pointerleave', () => {
        portraitCard.style.setProperty('--tilt-x', '0deg');
        portraitCard.style.setProperty('--tilt-y', '0deg');
        portraitCard.style.setProperty('--spot-x', '50%');
        portraitCard.style.setProperty('--spot-y', '50%');
      });
    }

    // Interactive 3D tilt on About Polaroid photo stack
    const aboutStage = document.getElementById('about-photo-stage');
    const polaroidDeck = document.getElementById('polaroid-deck');
    if (aboutStage && polaroidDeck) {
      aboutStage.addEventListener('pointermove', (e) => {
        const activePolaroid = polaroidDeck.querySelector('.polaroid-frame[data-stack="0"]');
        if (!activePolaroid) return;
        const rect = polaroidDeck.getBoundingClientRect();
        const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        const tiltY = (relX - 0.5) * 12;
        const tiltX = (0.5 - relY) * 10;

        activePolaroid.style.setProperty('--about-tilt-x', `${tiltX.toFixed(2)}deg`);
        activePolaroid.style.setProperty('--about-tilt-y', `${tiltY.toFixed(2)}deg`);
      });

      aboutStage.addEventListener('pointerleave', () => {
        polaroidDeck.querySelectorAll('.polaroid-frame').forEach(card => {
          card.style.setProperty('--about-tilt-x', '0deg');
          card.style.setProperty('--about-tilt-y', '0deg');
        });
      });
    }
  }

  // 6b. Polaroid Photo Deck Click-to-Shuffle Interaction
  const shuffleDeck = document.getElementById('polaroid-deck');
  const shuffleCounter = document.getElementById('polaroid-counter');
  const shuffleDots = document.querySelectorAll('#polaroid-dots .polaroid-dot');
  if (shuffleDeck) {
    const cards = Array.from(shuffleDeck.querySelectorAll('.polaroid-frame'));
    const total = cards.length;
    let activeIndex = 0;
    let isAnimatingShuffle = false;

    const advanceShuffle = () => {
      if (isAnimatingShuffle || total < 2) return;
      const topCard = cards[activeIndex];
      isAnimatingShuffle = true;
      topCard.classList.add('is-shuffling');

      setTimeout(() => {
        topCard.classList.remove('is-shuffling');
        topCard.style.setProperty('--about-tilt-x', '0deg');
        topCard.style.setProperty('--about-tilt-y', '0deg');
        activeIndex = (activeIndex + 1) % total;

        cards.forEach((card, idx) => {
          const stackPos = (idx - activeIndex + total) % total;
          card.dataset.stack = String(stackPos);
        });

        if (shuffleCounter) {
          shuffleCounter.textContent = `${activeIndex + 1} / ${total}`;
        }
        shuffleDots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === activeIndex);
        });

        isAnimatingShuffle = false;
      }, 240);
    };

    shuffleDeck.addEventListener('click', advanceShuffle);
    shuffleDeck.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceShuffle();
      }
    });
  }

  // 6c. Hobby 9:16 Polaroid Stacks Click-to-Shuffle & Video Sound Toggle
  document.querySelectorAll('[data-hobby-shuffle]').forEach(stage => {
    const deck = stage.querySelector('.hobby-deck');
    if (!deck) return;
    const cards = Array.from(deck.querySelectorAll('.hobby-polaroid-frame'));
    const total = cards.length;
    let current = 0;
    let shuffling = false;

    const shuffleHobby = () => {
      if (shuffling || total < 2) return;
      const topCard = cards[current];
      shuffling = true;
      topCard.classList.add('is-shuffling');

      setTimeout(() => {
        topCard.classList.remove('is-shuffling');
        current = (current + 1) % total;
        cards.forEach((card, idx) => {
          card.dataset.stack = String((idx - current + total) % total);
        });
        shuffling = false;
      }, 240);
    };

    deck.addEventListener('click', shuffleHobby);
    deck.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        shuffleHobby();
      }
    });
  });

  const exploreVideo = document.getElementById('hobby-explore-video');
  const soundBtn = document.getElementById('hobby-sound-btn');
  const playFallback = document.getElementById('hobby-play-fallback');
  if (exploreVideo && soundBtn) {
    exploreVideo.muted = true;
    exploreVideo.defaultMuted = true;
    exploreVideo.playsInline = true;
    exploreVideo.loop = true;

    const tryAutoPlay = () => {
      const playPromise = exploreVideo.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (playFallback) playFallback.hidden = true;
          })
          .catch(() => {
            if (playFallback) playFallback.hidden = false;
          });
      }
    };

    tryAutoPlay();
    exploreVideo.addEventListener('loadeddata', tryAutoPlay, { once: true });
    exploreVideo.addEventListener('playing', () => {
      if (playFallback) playFallback.hidden = true;
    });

    if ('IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting && exploreVideo.paused) {
              tryAutoPlay();
            }
          });
        },
        { threshold: 0.15 }
      );
      videoObserver.observe(exploreVideo);
    }

    soundBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      exploreVideo.muted = !exploreVideo.muted;
      soundBtn.textContent = exploreVideo.muted ? 'Muted' : 'Sound On';
      if (exploreVideo.paused) {
        exploreVideo.play().catch(() => {});
      }
    });

    const toggleVideoPlayback = () => {
      if (exploreVideo.paused) {
        exploreVideo.play().catch(() => {});
      } else {
        exploreVideo.pause();
        if (playFallback) playFallback.hidden = false;
      }
    };

    exploreVideo.addEventListener('click', toggleVideoPlayback);
    playFallback?.addEventListener('click', (e) => {
      e.stopPropagation();
      exploreVideo.play().catch(() => {});
    });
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
    campusride: {
      badge: 'UTeM Coursework • Java + Supabase PostgreSQL',
      title: 'CampusRide Match — UTeM Student Commuter Platform',
      img: 'assets/project-campusride.png',
      repoUrl: 'https://github.com/rahimanroslan42-glitch/CampusRide',
      summary:
        'A peer-to-peer student commuter coordination web platform developed for Universiti Teknikal Malaysia Melaka (UTeM). Connects off-campus student drivers and passengers across faculty zones (FTMK, FKE, FKEKK, FKM, FKP, FPTT) with role-based views, WhatsApp coordination, and dual-mode Supabase PostgreSQL + in-memory persistence.',
      metrics: [
        { value: '3 Roles', label: 'Driver / Passenger / Staff' },
        { value: '7 Tests', label: 'Given-When-Then Suite' },
        { value: '5 Indexes', label: 'PostgreSQL Optimization' }
      ],
      hci: [
        {
          heading: 'Information Organisation',
          text: 'Structured into 4 clear tabs (Notice Board, Post Ride/Request, Status & Seat Tracker, Project Hub & Reports) with faculty-zone and residential-area filters.'
        },
        {
          heading: 'User-Interface Design',
          text: 'One-click Morning Lecture Peak (7:00–9:30 AM) priority filter and pre-filled WhatsApp Contact buttons eliminate manual group-chat scrolling.'
        },
        {
          heading: 'Database Architecture',
          text: 'Normalized PostgreSQL users and rides tables (`supabase_schema.sql`) with foreign keys, indexed reference_code lookups, RLS policies, and pg_cron auto-expiry.'
        },
        {
          heading: 'Design Principles',
          text: 'Enforces the Zero-Seat Auto-Transition Rule (0 seats automatically marks a ride BOOKED) and prevents invalid reference-code crashes.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Interactive Supabase PostgreSQL Query Explorer (CampusRide Schema)</h4>
            <p>Inspect real SQL queries and schema logic from <code>supabase_schema.sql</code> used by CampusRide Match.</p>
            <div class="sql-preset-btns">
              <button type="button" class="sql-preset-btn active" data-sql="board">Notice Board (Morning Peak)</button>
              <button type="button" class="sql-preset-btn" data-sql="tracker">Reference Code Lookup</button>
              <button type="button" class="sql-preset-btn" data-sql="cron">Auto-Expire Function</button>
            </div>
            <pre class="sql-output-box" id="sql-output-box"></pre>
          </div>
        `;
        const presets = {
          board: `SELECT reference_code, type, origin_area, destination_zone, departure_time, seats_available\nFROM public.rides\nWHERE status = 'AVAILABLE' AND morning_peak = true\nORDER BY departure_time ASC;\n\n-- Sample Output\nCRM-D1011 | OFFER   | Bukit Beruang | FTMK | 07:45 AM | 2 seats\nCRM-R2011 | REQUEST | MITC          | FTMK | 08:00 AM | 1 seat`,
          tracker: `SELECT r.reference_code, r.status, r.seats_available, u.full_name\nFROM public.rides r\nLEFT JOIN public.users u ON r.user_id = u.id\nWHERE r.reference_code = 'CRM-D1011';\n\n-- Indexed via idx_rides_refcode\nCRM-D1011 | AVAILABLE | 2 | Muhammad Rahiman (Student Driver)`,
          cron: `CREATE OR REPLACE FUNCTION cancel_expired_rides()\nRETURNS void AS $$\n  UPDATE public.rides\n  SET status = 'CANCELLED', updated_at = NOW()\n  WHERE status = 'AVAILABLE'\n  AND TO_TIMESTAMP(departure_time, 'HH12:MI AM') AT TIME ZONE 'Asia/Kuala_Lumpur'\n      < NOW() AT TIME ZONE 'Asia/Kuala_Lumpur';\n$$ LANGUAGE sql;`
        };
        const out = mount.querySelector('#sql-output-box');
        out.textContent = presets.board;
        mount.querySelectorAll('.sql-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            mount.querySelectorAll('.sql-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            out.textContent = presets[btn.dataset.sql];
          });
        });
      }
    },
    azcoffee: {
      badge: 'Freelance Client Project • HTML5 / CSS3 / JavaScript',
      title: 'AZ Coffee Website — Setia Alam Café Portal',
      img: 'assets/project-azcoffee.jpg',
      repoUrl: 'https://github.com/rahimanroslan42-glitch/AzCoffeeWebsite',
      summary:
        'Freelance website developed for AZ Coffee in Setia Alam, Shah Alam. Designed with a warm specialty-coffee editorial palette, multi-page navigation (Home, About Us, Menu, Log In), interactive category filtering (Breakfast, Lunch, Pizza, Side, Beverages), and Crowd Favourites highlight cards.',
      metrics: [
        { value: '4 Pages', label: 'Home, About, Menu, Login' },
        { value: '5 Categories', label: 'Interactive Menu Filter' },
        { value: 'Responsive', label: 'Mobile Drawer & Grid' }
      ],
      hci: [
        {
          heading: 'Information Organisation',
          text: 'Organized café offerings into 5 clear menu categories (Breakfast, Lunch, Pizza, Side, Beverages) accessible from both the navbar dropdown and filter bar.'
        },
        {
          heading: 'User-Interface Design',
          text: 'Warm espresso dark background paired with Playfair Display headings and Inter body copy creates strong visual hierarchy and appetizing readability.'
        },
        {
          heading: 'Interaction & Navigation',
          text: 'URL hash synchronization (`history.replaceState`) and animated filter tabs let customers jump directly to Beverages or Pizza without page reloads.'
        },
        {
          heading: 'Design Principles',
          text: 'Clear primary vs. secondary button hierarchy ("Explore Our Menu" vs. "Visit Our Café") guides first-time visitors immediately.'
        }
      ],
      renderDemo(mount) {
        mount.innerHTML = `
          <div class="demo-card">
            <h4>Interactive AZ Coffee Menu Category Simulator</h4>
            <p>Preview the category-filtering interaction from <code>AzCoffeeWebsite/script.js</code> for Setia Alam café visitors.</p>
            <div class="sql-preset-btns" id="az-menu-btns">
              <button type="button" class="sql-preset-btn active" data-cat="beverages">Beverages</button>
              <button type="button" class="sql-preset-btn" data-cat="pizza">Artisanal Pizza</button>
              <button type="button" class="sql-preset-btn" data-cat="breakfast">All-Day Breakfast</button>
            </div>
            <div class="sql-output-box" id="az-menu-output"></div>
          </div>
        `;
        const items = {
          beverages: `#beverages — Signature Coffee & Drinks\n• Seasalt Latte       | Hot RM 11.90 • Cold RM 12.90\n• Buttercream Latte   | Hot RM 11.90 • Cold RM 12.90`,
          pizza: `#pizza — Artisanal Hand-Stretched Pizzas\n• Classic Margherita  | Fresh mozzarella & basil\n• Smoked Beef Pepperoni | House tomato reduction`,
          breakfast: `#breakfast — Morning Comfort Plates\n• Big Breakfast Platter | Sourdough, eggs & hash\n• Kaya Butter Toast Set | Paired with Kopi / Latte`
        };
        const out = mount.querySelector('#az-menu-output');
        out.textContent = items.beverages;
        mount.querySelectorAll('#az-menu-btns .sql-preset-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            mount.querySelectorAll('#az-menu-btns .sql-preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            out.textContent = items[btn.dataset.cat];
          });
        });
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

    const repoWrap = document.getElementById('modal-repo-wrap');
    const repoLink = document.getElementById('modal-repo-link');
    if (repoWrap && repoLink) {
      if (data.repoUrl) {
        repoLink.href = data.repoUrl;
        repoWrap.hidden = false;
      } else {
        repoWrap.hidden = true;
      }
    }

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

  // Global Escape handler for drawer and modal
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (mobileDrawer?.classList.contains('open')) closeMobileDrawer();
    if (projectModal && !projectModal.hidden) closeProjectModal();
  });
});
