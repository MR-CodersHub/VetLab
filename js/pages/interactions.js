/**
 * VetLab Page-Specific Interactive Experiences & Form Logic (ES6)
 */
(() => {
  'use strict';

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));

  const initHomeInteractions = () => {
    const { RESEARCH_PILLARS, LIFECYCLE_STEPS } = window.VetLab.Data;

    // Section 3: Interactive Research Pillars Dial & Preview
    const pillarBtns = document.querySelectorAll('[data-pillar-key]');
    const titleEl = document.querySelector('[data-pillar-title]');
    const codeEl = document.querySelector('[data-pillar-code]');
    const summaryEl = document.querySelector('[data-pillar-summary]');
    const listEl = document.querySelector('[data-pillar-focus]');
    const dialRing = document.getElementById('pillars-dial-indicator');

    if (pillarBtns.length && titleEl) {
      const keys = Object.keys(RESEARCH_PILLARS);
      pillarBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-pillar-key');
          const item = RESEARCH_PILLARS[key];
          if (!item) return;

          pillarBtns.forEach((b) => {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-pressed', String(b === btn));
          });

          codeEl.textContent = item.code;
          titleEl.textContent = item.title;
          summaryEl.textContent = item.summary;
          listEl.innerHTML = item.focus.map((f) => `<li>${f}</li>`).join('');

          if (dialRing) {
            const idx = keys.indexOf(key);
            dialRing.style.transform = `rotate(${idx * 72}deg)`;
            dialRing.style.stroke = item.accent;
          }
        });
      });
    }

    // Section 4: Sample Lifecycle metadata updater alongside 3D rotor
    const stepBtns = document.querySelectorAll('[data-lifecycle-step]');
    const lcBadge = document.querySelector('[data-lifecycle-badge]');
    const lcTitle = document.querySelector('[data-lifecycle-title]');
    const lcDetail = document.querySelector('[data-lifecycle-detail]');

    if (stepBtns.length && lcTitle) {
      stepBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-lifecycle-step');
          const info = LIFECYCLE_STEPS[key];
          if (!info) return;
          if (lcBadge) lcBadge.textContent = info.step;
          lcTitle.textContent = info.title;
          if (lcDetail) lcDetail.textContent = info.detail;
        });
      });
    }
  };

  const initAboutCompass = () => {
    const { ABOUT_COMPASS } = window.VetLab.Data;
    const nodes = document.querySelectorAll('[data-compass-key]');
    const titleEl = document.querySelector('[data-compass-title]');
    const bodyEl = document.querySelector('[data-compass-body]');
    const needle = document.getElementById('compass-needle');
    if (!nodes.length || !titleEl) return;

    const keys = Object.keys(ABOUT_COMPASS);
    nodes.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-compass-key');
        const info = ABOUT_COMPASS[key];
        if (!info) return;

        nodes.forEach((n) => n.setAttribute('aria-pressed', String(n === btn)));
        titleEl.textContent = info.title;
        bodyEl.textContent = info.body;

        if (needle) {
          const idx = keys.indexOf(key);
          needle.style.transform = `rotate(${idx * 72}deg)`;
        }
      });
    });
  };

  const initResearchGenetics = () => {
    const lociBtns = document.querySelectorAll('[data-locus-info]');
    const titleEl = document.querySelector('[data-locus-title]');
    const descEl = document.querySelector('[data-locus-desc]');
    if (!lociBtns.length || !titleEl) return;

    lociBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        lociBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        titleEl.textContent = btn.getAttribute('data-locus-title');
        descEl.textContent = btn.getAttribute('data-locus-info');
      });
    });
  };

  const initServicesScopeBuilder = () => {
    const builder = document.getElementById('service-scope-builder');
    if (!builder) return;

    const previewList = document.getElementById('scope-preview-checklist');
    const summaryText = document.getElementById('scope-summary-text');
    const ctaLink = document.getElementById('scope-to-contact-link');

    const updateScope = () => {
      const selectedServices = Array.from(
        builder.querySelectorAll('[data-scope-group="service"][aria-pressed="true"]')
      ).map((el) => el.textContent.trim());

      const selectedSample = builder.querySelector(
        '[data-scope-group="sample"][aria-pressed="true"]'
      );
      const sampleLabel = selectedSample ? selectedSample.textContent.trim() : 'Biological Specimen';

      if (summaryText) {
        summaryText.textContent = selectedServices.length
          ? `Configured Demo Scope: ${selectedServices.join(' + ')} (${sampleLabel})`
          : `Select one or more workflow domains above to preview recommended intake documentation.`;
      }

      if (previewList) {
        const items = [
          `Species & specimen origin metadata (${sampleLabel})`,
          'Collection timestamp & thermal stabilization condition log',
          ...(selectedServices.includes('Molecular PCR Workflows')
            ? ['Nucleic acid extraction protocol & contamination-control blank reference']
            : []),
          ...(selectedServices.includes('Histopathology Preparation')
            ? ['Fixative medium record, orientation diagram & tissue block reference']
            : []),
          ...(selectedServices.includes('Microbiological Culture')
            ? ['Biosafety containment level indicator & culture media notes']
            : []),
          'Clear institutional authorization & non-clinical research context confirmation'
        ];
        previewList.innerHTML = items.map((i) => `<li>${i}</li>`).join('');
      }

      if (ctaLink) {
        const query = encodeURIComponent(
          selectedServices.length ? `${selectedServices.join(', ')} (${sampleLabel})` : sampleLabel
        );
        ctaLink.setAttribute('href', `contact.html?topic=Laboratory+Services&scope=${query}`);
      }
    };

    builder.addEventListener('click', (e) => {
      const chip = e.target.closest('.scope-chip');
      if (!chip) return;
      const group = chip.getAttribute('data-scope-group');
      if (group === 'sample') {
        builder
          .querySelectorAll('[data-scope-group="sample"]')
          .forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      } else {
        const current = chip.getAttribute('aria-pressed') === 'true';
        chip.setAttribute('aria-pressed', String(!current));
      }
      updateScope();
    });

    updateScope();
  };

  const initAnimalTriad = () => {
    const { ANIMAL_TRIAD } = window.VetLab.Data;
    const btns = document.querySelectorAll('[data-triad-key]');
    const badgeEl = document.querySelector('[data-triad-badge]');
    const titleEl = document.querySelector('[data-triad-title]');
    const bodyEl = document.querySelector('[data-triad-body]');
    if (!btns.length || !titleEl) return;

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-triad-key');
        const info = ANIMAL_TRIAD[key];
        if (!info) return;
        btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        if (badgeEl) badgeEl.textContent = info.badge;
        titleEl.textContent = info.title;
        if (bodyEl) bodyEl.textContent = info.body;
      });
    });
  };

  const initPublicationsRepository = () => {
    const ledger = document.getElementById('publications-ledger');
    if (!ledger) return;

    const { SAMPLE_PUBLICATIONS } = window.VetLab.Data;
    const searchInput = document.getElementById('pub-search-input');
    const filterBtns = document.querySelectorAll('[data-pub-filter]');
    const countLabel = document.getElementById('pub-count-label');

    let activeCategory = 'All';
    let searchTerm = '';

    const renderList = () => {
      const filtered = SAMPLE_PUBLICATIONS.filter((item) => {
        const catMatch = activeCategory === 'All' || item.category === activeCategory;
        const q = searchTerm.trim().toLowerCase();
        const textMatch =
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q));
        return catMatch && textMatch;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${SAMPLE_PUBLICATIONS.length} illustrative sample records`;
      }

      if (!filtered.length) {
        ledger.innerHTML = `<p class="lead" style="padding-block:2rem;">No illustrative sample entries match your current filter. Try resetting category filters.</p>`;
        return;
      }

      ledger.innerHTML = filtered
        .map(
          (pub) => `
        <article class="pub-ledger-row">
          <div>
            <span class="specimen-pill specimen-pill--amber">${pub.id}</span>
            <p class="mono-code" style="margin-top:0.5rem;opacity:0.75;">${pub.year}</p>
          </div>
          <div>
            <p class="mono-code" style="color:var(--accent-primary);margin-bottom:0.35rem;">${pub.scope}</p>
            <h3 style="margin-bottom:0.65rem;">${pub.title}</h3>
            <p style="color:var(--text-secondary);max-width:68ch;">${pub.summary}</p>
            <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.75rem;">
              ${pub.tags.map((t) => `<span class="specimen-pill">${t}</span>`).join('')}
            </div>
          </div>
          <div>
            <button type="button" class="btn btn--ghost btn--sm" data-open-pub="${pub.id}">Inspect Sample Layout</button>
          </div>
        </article>`
        )
        .join('');
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-pub-filter');
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        renderList();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        renderList();
      });
    }

    ledger.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-pub]');
      if (!btn || !window.VetLab.Modal) return;
      const id = btn.getAttribute('data-open-pub');
      const pub = SAMPLE_PUBLICATIONS.find((p) => p.id === id);
      if (!pub) return;

      window.VetLab.Modal.open(
        pub.title,
        `
        <div class="notice-banner" style="margin-bottom:1.25rem;">
          <div><strong>Demonstration Placeholder Notice:</strong> This preview shows how VetLab structures manuscript metadata, methodology notes, and open-archive references. No authors, DOIs, or scientific outcomes are fabricated.</div>
        </div>
        <p class="mono-code" style="color:var(--accent-primary);">${pub.scope} // ${pub.id}</p>
        <p style="margin-top:0.85rem;">${pub.summary}</p>
        <h4 style="margin-top:1.25rem;margin-bottom:0.5rem;">Structured Paper Fields</h4>
        <ul>
          <li><strong>Sample Classification:</strong> ${pub.category}</li>
          <li><strong>External Reference Policy:</strong> Real institutional DOIs or repository links (such as Europe PMC / PubMed Central) are attached only when verified empirical papers are supplied.</li>
        </ul>
      `
      );
    });

    // Spotlight modal trigger in Section 2
    const spotlightTrigger = document.querySelector('[data-open-spotlight-modal]');
    if (spotlightTrigger && window.VetLab.Modal) {
      spotlightTrigger.addEventListener('click', () => {
        window.VetLab.Modal.open(
          '[Sample Monograph Format] Cellular Architecture & Biosafety Cross-Mapping',
          `
          <div class="notice-banner" style="margin-bottom:1.25rem;">
            <div><strong>Illustrative Sample Monograph:</strong> Created purely to showcase VetLab's editorial layout and structured metadata presentation.</div>
          </div>
          <p>A full institutional deployment populates this monograph drawer with peer-reviewed abstracts, verified contributor ORCID links, open-method protocol identifiers, and supplementary imaging datasets.</p>
        `
        );
      });
    }

    renderList();
  };

  const initFacilitiesInspector = () => {
    const { FACILITY_PROFILES } = window.VetLab.Data;
    const codeEl = document.querySelector('[data-facility-code]');
    const titleEl = document.querySelector('[data-facility-title]');
    const descEl = document.querySelector('[data-facility-desc]');
    const specsEl = document.querySelector('[data-facility-specs]');
    const modeBtns = document.querySelectorAll('[data-webgl-scene="facility-diorama"] ~ .webgl-hud [data-scene-mode], [data-facility-trigger]');

    if (!titleEl) return;

    const updatePanel = (key) => {
      const profile = FACILITY_PROFILES[key];
      if (!profile) return;
      if (codeEl) codeEl.textContent = profile.code;
      titleEl.textContent = profile.title;
      if (descEl) descEl.textContent = profile.desc;
      if (specsEl) specsEl.innerHTML = profile.specs.map((s) => `<li>${s}</li>`).join('');
    };

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-scene-mode]');
      if (!btn) return;
      const mode = btn.getAttribute('data-scene-mode');
      if (FACILITY_PROFILES[mode]) updatePanel(mode);
    });

    // Pressure zone toggle in Section 4
    const zoneBtns = document.querySelectorAll('[data-air-zone]');
    const zoneLabel = document.querySelector('[data-air-zone-label]');
    const zoneDetail = document.querySelector('[data-air-zone-detail]');
    if (zoneBtns.length && zoneLabel) {
      const zones = {
        standard: {
          title: 'General Analytical Laboratory Zone (Neutral Reference)',
          detail: 'Balanced ambient air exchange profile supporting routine specimen preparation, documentation desks, and non-infectious benchwork.'
        },
        buffer: {
          title: 'Interlocked Airlock Buffer Zone (Cascade Transition)',
          detail: 'Dual-door pressure transition boundary separating primary reception corridors from controlled biological workspaces.'
        },
        cleanroom: {
          title: 'Pre-Amplification Clean Prep Zone (Positive Differential)',
          detail: 'Protected reagent preparation profile engineered to minimize external particulate or amplicon cross-contamination.'
        }
      };
      zoneBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const z = btn.getAttribute('data-air-zone');
          zoneBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          if (zones[z]) {
            zoneLabel.textContent = zones[z].title;
            if (zoneDetail) zoneDetail.textContent = zones[z].detail;
          }
        });
      });
    }
  };

  const initContactForm = () => {
    const form = document.getElementById('vetlab-contact-form');
    if (!form) return;

    // Prefill topic/scope from URL query params if linked from Services Scope Builder
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get('topic');
    const scopeParam = params.get('scope');
    const topicSelect = document.getElementById('contact-topic');
    const messageArea = document.getElementById('contact-message');

    if (topicParam && topicSelect) {
      Array.from(topicSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase().includes(topicParam.toLowerCase())) {
          topicSelect.value = opt.value;
        }
      });
    }
    if (scopeParam && messageArea && !messageArea.value) {
      messageArea.value = `Interested in laboratory workflow scope: ${scopeParam}.`;
    }

    // Quick topic selector buttons in Hero
    document.querySelectorAll('[data-preset-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-preset-topic');
        if (topicSelect) topicSelect.value = val;
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const nameInput = document.getElementById('contact-name');
        if (nameInput) nameInput.focus();
      });
    });

    const feedbackBox = document.getElementById('contact-demo-receipt');
    const statusLive = document.getElementById('contact-form-status');

    const setError = (id, msg) => {
      const input = document.getElementById(id);
      const err = document.getElementById(`${id}-error`);
      if (input) input.classList.toggle('is-invalid', Boolean(msg));
      if (err) err.textContent = msg || '';
    };

    const validateForm = () => {
      let valid = true;
      const name = document.getElementById('contact-name').value.trim();
      const org = document.getElementById('contact-org').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const message = document.getElementById('contact-message').value.trim();
      const consent = document.getElementById('contact-consent').checked;

      if (name.length < 2) {
        setError('contact-name', 'Please enter your full name (at least 2 characters).');
        valid = false;
      } else setError('contact-name', '');

      if (org.length < 2) {
        setError('contact-org', 'Please specify your institution, clinic, or affiliation.');
        valid = false;
      } else setError('contact-org', '');

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setError('contact-email', 'Please enter a valid email address format (e.g. name@domain.example).');
        valid = false;
      } else setError('contact-email', '');

      if (message.length < 15) {
        setError('contact-message', 'Please provide at least 15 characters describing your enquiry.');
        valid = false;
      } else setError('contact-message', '');

      const consentErr = document.getElementById('contact-consent-error');
      if (!consent) {
        if (consentErr) consentErr.textContent = 'Please acknowledge that this form is a client-side demonstration.';
        valid = false;
      } else if (consentErr) {
        consentErr.textContent = '';
      }

      return valid;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm()) {
        if (statusLive) statusLive.textContent = 'Validation failed. Please review highlighted fields.';
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        topic: topicSelect.value,
        name: document.getElementById('contact-name').value.trim(),
        org: document.getElementById('contact-org').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        message: document.getElementById('contact-message').value.trim()
      };

      if (statusLive) {
        statusLive.textContent = 'Demonstration preview generated locally. No backend transmission occurred.';
      }
      if (feedbackBox) {
        feedbackBox.hidden = false;
        feedbackBox.innerHTML = `
          <div class="notice-banner" style="border-color: var(--accent-primary); background: rgba(10, 186, 181, 0.1);">
            <div>
              <p class="mono-code" style="color:var(--accent-primary);margin-bottom:0.35rem;">CLIENT-SIDE DEMO RECEIPT // NOT TRANSMITTED</p>
              <h4 style="margin-bottom:0.5rem;">Enquiry Validation Passed (Simulation Only)</h4>
              <p style="margin-bottom:0.65rem;">Because VetLab runs purely as a static client-side site without a backend server, <strong>no data has been saved, emailed, or sent to any laboratory</strong>. Below is a preview of your validated enquiry payload:</p>
              <ul style="margin:0 0 0.9rem;padding-left:1.2rem;">
                <li><strong>Category:</strong> ${escapeHtml(data.topic)}</li>
                <li><strong>Contact:</strong> ${escapeHtml(data.name)} (${escapeHtml(data.org)})</li>
                <li><strong>Email:</strong> ${escapeHtml(data.email)}</li>
                <li><strong>Summary:</strong> ${escapeHtml(data.message)}</li>
              </ul>
              <button type="button" class="btn btn--ghost btn--sm" id="reset-demo-form">Clear & Test Another Enquiry</button>
            </div>
          </div>
        `;
        const resetBtn = document.getElementById('reset-demo-form');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            form.reset();
            feedbackBox.hidden = true;
            if (statusLive) statusLive.textContent = '';
          });
        }
      }
    });
  };

  const initAllPages = () => {
    initHomeInteractions();
    initAboutCompass();
    initResearchGenetics();
    initServicesScopeBuilder();
    initAnimalTriad();
    initPublicationsRepository();
    initFacilitiesInspector();
    initContactForm();
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Pages = { init: initAllPages };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllPages);
  } else {
    initAllPages();
  }
})();
