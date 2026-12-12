// =========================================================================
// 2. INITIALIZE SPLIDE.JS CAROUSELS (#softwareSplide & #testimonialsSplide)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const autoplay = !document.body.hasAttribute('data-manual-carousels');
  const splideEl = document.getElementById('softwareSplide');
  if (splideEl && typeof Splide !== 'undefined') {
    new Splide('#softwareSplide', {
      type: 'loop',
      perPage: 6,
      perMove: 1,
      gap: '1rem',
      autoplay,
      interval: 2600,
      pauseOnHover: true,
      pagination: false,
      arrows: true,
      breakpoints: {
        1024: { perPage: 4 },
        768: { perPage: 3, padding: { right: '14%' }, pagination: true },
        480: { perPage: 2, padding: { right: '18%' }, pagination: true },
      },
    }).mount();
  }

  if (typeof Splide !== 'undefined') {
    ['testimonialsSplide', 'placementSplide'].forEach((id) => {
      const carousel = document.getElementById(id);
      if (!carousel) return;

      new Splide(carousel, {
        type: 'slide',
        perPage: 4,
        perMove: 1,
        gap: '1.25rem',
        arrows: id === 'testimonialsSplide',
        pagination: false,
        drag: true,
        breakpoints: {
          1023: { perPage: 2, padding: { right: '16%' }, arrows: true },
          767: { pagination: true },
          639: { perPage: 1, padding: { right: '24%' }, pagination: true },
        },
      }).mount();
    });
  }

  const facultiesSplideEl = document.getElementById('facultiesSplide');
  if (facultiesSplideEl && typeof Splide !== 'undefined') {
    new Splide('#facultiesSplide', {
      type: 'loop',
      perPage: 4,
      perMove: 1,
      gap: '1.25rem',
      autoplay,
      interval: 3200,
      pauseOnHover: true,
      arrows: true,
      pagination: false,
      breakpoints: {
        1024: { perPage: 3 },
        768: { perPage: 2, padding: { right: '16%' }, pagination: true },
        480: { perPage: 1, padding: { right: '24%' }, pagination: true },
      },
    }).mount();
  }

  const careerSplideEl = document.getElementById('careerSplide');
  if (careerSplideEl && typeof Splide !== 'undefined') {
    new Splide('#careerSplide', {
      type: 'loop',
      perPage: 4,
      perMove: 1,
      gap: '1.25rem',
      autoplay,
      interval: 3200,
      pauseOnHover: true,
      arrows: true,
      pagination: false,
      drag: true,
      breakpoints: {
        1023: { perPage: 2, padding: { right: '16%' } },
        767: { pagination: true },
        639: { perPage: 1, padding: { right: '24%' }, pagination: true },
      },
    }).mount();
  }
});

// Interactive Inline Video Testimonial Playback (No Popup)
function handleReelCardClick(cardEl) {
  const videoEl = cardEl.querySelector('.reel-video');
  if (!videoEl) return;

  // Pause any other playing videos first
  document.querySelectorAll('.reel-video').forEach((v) => {
    if (v !== videoEl) {
      v.pause();
      v.controls = false;
      const parent = v.closest('.reel-card');
      if (parent) {
        parent.querySelectorAll('.reel-ui').forEach((ui) => ui.classList.remove('hidden'));
      }
    }
  });

  if (videoEl.paused) {
    videoEl.controls = true;
    cardEl.querySelectorAll('.reel-ui').forEach((ui) => ui.classList.add('hidden'));
    videoEl.play().catch(() => {
      videoEl.controls = false;
      cardEl.querySelectorAll('.reel-ui').forEach((ui) => ui.classList.remove('hidden'));
    });
  } else {
    videoEl.pause();
  }
}

// =========================================================================
// 2B. GOOGLE ADS ATTRIBUTION CAPTURE (UTM_* & GCLID)
// =========================================================================
const ATTRIBUTION_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];

function captureAdAttribution() {
  const params = new URLSearchParams(window.location.search);
  let stored = {};

  try {
    stored = JSON.parse(sessionStorage.getItem('moople_ad_attribution') || '{}');
  } catch (e) {
    stored = {};
  }

  ATTRIBUTION_KEYS.forEach((key) => {
    const val = params.get(key);
    if (val) {
      stored[key] = val;
    }
  });

  stored.landing_page_url = window.location.href;

  try {
    sessionStorage.setItem('moople_ad_attribution', JSON.stringify(stored));
  } catch (e) {
    // Ignore storage errors in private browsing
  }

  return stored;
}

function populateAttributionInputs(formEl, attribution) {
  if (!formEl) return;
  [...ATTRIBUTION_KEYS, 'landing_page_url'].forEach((key) => {
    const input = formEl.querySelector(`input[name="${key}"]`);
    if (input) {
      input.value = attribution[key] || '';
    }
  });
}

const adAttribution = captureAdAttribution();
populateAttributionInputs(document.getElementById('heroLeadForm'), adAttribution);
populateAttributionInputs(document.getElementById('modalLeadForm'), adAttribution);

// Fire Google Tag Manager / Google Ads Conversion Events
function trackLeadConversion(payload) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'moople_lead_submit',
    lead_source: payload.form_source,
    course_selected: payload.course,
    campus_selected: payload.center,
    qualification: payload.qualification,
    utm_source: payload.utm_source || '(direct)',
    utm_medium: payload.utm_medium || '(none)',
    utm_campaign: payload.utm_campaign || '(none)',
    utm_term: payload.utm_term || '',
    gclid: payload.gclid || '',
  });

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'conversion', {
      event_category: 'Lead',
      event_label: payload.course + ' - ' + payload.center,
      value: 1.0,
      currency: 'INR',
    });
  }
}

// Build personalized WhatsApp counselor deep link
function buildWhatsAppUrl(data, opening = 'I just booked a Free Demo Class.') {
  const emailLine = data.email ? `\nEmail: ${data.email}` : '';
  const msg = `Hi Moople Counselor, ${opening}\nName: ${data.name}${emailLine}\nCourse: ${data.course}\nQualification: ${data.qualification}\nBranch: ${data.center}`;
  return `https://wa.me/919830868989?text=${encodeURIComponent(msg)}`;
}

// =========================================================================
// 3. SHARED 5-FIELD CRO FORM VALIDATION & HELPERS
// =========================================================================
function syncQualificationCourses(formEl) {
  const course = formEl?.elements.namedItem('course');
  if (!course?.querySelector('[data-requires-hs]')) return;

  const qualification = formEl.elements.namedItem('qualification').value;
  const preferred = course.value || course.dataset.preferredCourse;
  course.disabled = !qualification;
  for (const option of course.querySelectorAll('[data-requires-hs]')) {
    option.disabled = qualification === 'Completed Class 10';
    option.hidden = option.disabled;
  }

  if (qualification) {
    const eligible = [...course.options].find(option => option.value === preferred && !option.disabled);
    course.value = eligible?.value ?? '';
    delete course.dataset.preferredCourse;
  } else {
    course.value = '';
  }
  course.classList.toggle('is-placeholder', !course.value);
}

function bindStudioFormHelpers(formEl, selectIds) {
  if (!formEl) return;
  syncQualificationCourses(formEl);
  formEl.elements.namedItem('qualification')?.addEventListener('change', () => {
    syncQualificationCourses(formEl);
  });
  const inputs = formEl.querySelectorAll('.form-input-studio');
  selectIds.forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) {
      sel.addEventListener('change', () => {
        sel.classList.toggle('is-placeholder', !sel.value);
        sel.classList.remove('input-invalid');
      });
    }
  });
  inputs.forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('input-invalid');
    });
  });
}

function validateLeadFields({ nameEl, emailEl, phoneEl, courseEl, qualEl, centerEl, errBox, allInputs, formEl, formSource }) {
  const name = nameEl.value.trim();
  const email = emailEl.value.trim();
  const phone = phoneEl.value.replace(/\D/g, '').trim();
  const course = courseEl.value;
  const qual = qualEl.value;
  const center = centerEl.value;

  allInputs.forEach((el) => el.classList.remove('input-invalid'));

  if (name.length < 2) {
    nameEl.classList.add('input-invalid');
    errBox.textContent = 'Please enter your full name.';
    errBox.classList.remove('hidden');
    nameEl.focus();
    return null;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailEl.classList.add('input-invalid');
    errBox.textContent = 'Please enter a valid email address.';
    errBox.classList.remove('hidden');
    emailEl.focus();
    return null;
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    phoneEl.classList.add('input-invalid');
    errBox.textContent = 'Please enter a valid 10-digit Indian mobile number.';
    errBox.classList.remove('hidden');
    phoneEl.focus();
    return null;
  }
  if (!qual) {
    qualEl.classList.add('input-invalid');
    errBox.textContent = 'Please select your highest qualification.';
    errBox.classList.remove('hidden');
    qualEl.focus();
    return null;
  }
  if (!course || courseEl.selectedOptions[0]?.disabled) {
    courseEl.classList.add('input-invalid');
    errBox.textContent = 'Please select your preferred course.';
    errBox.classList.remove('hidden');
    courseEl.focus();
    return null;
  }
  if (!center) {
    centerEl.classList.add('input-invalid');
    errBox.textContent = 'Please select your preferred branch.';
    errBox.classList.remove('hidden');
    centerEl.focus();
    return null;
  }

  errBox.classList.add('hidden');

  const latestAttr = captureAdAttribution();
  populateAttributionInputs(formEl, latestAttr);

  return {
    name,
    email,
    phone: '+91' + phone,
    course,
    qualification: qual,
    center,
    form_source: formSource,
    submitted_at: new Date().toISOString(),
    ...latestAttr,
  };
}

// =========================================================================
// 4. INLINE HERO LEAD FORM (#heroLeadForm)
// =========================================================================
function setSubmitLabel(button, label, loading = false) {
  button.querySelector('span').textContent = label;
  button.querySelector('svg').classList.toggle('hidden', loading);
}

const heroFormEl = document.getElementById('heroLeadForm');
bindStudioFormHelpers(heroFormEl, ['heroCourse', 'heroCenter', 'heroQual']);

if (heroFormEl) {
  heroFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = validateLeadFields({
      nameEl: document.getElementById('heroName'),
      emailEl: document.getElementById('heroEmail'),
      phoneEl: document.getElementById('heroPhone'),
      courseEl: document.getElementById('heroCourse'),
      qualEl: document.getElementById('heroQual'),
      centerEl: document.getElementById('heroCenter'),
      errBox: document.getElementById('heroFormError'),
      allInputs: heroFormEl.querySelectorAll('.form-input-studio'),
      formEl: heroFormEl,
      formSource: 'hero_inline_form',
    });
    if (!payload) return;

    const preparesEnquiry = heroFormEl.hasAttribute('data-prepare-demo-enquiry');
    const submitBtn = document.getElementById('heroSubmitBtn');
    submitBtn.disabled = true;
    setSubmitLabel(submitBtn, preparesEnquiry ? 'Preparing Your Enquiry…' : 'Reserving Demo Slot...', true);

    // Track conversion & prepare CRM webhook payload
    trackLeadConversion(payload);

    setTimeout(() => {
      document.getElementById('heroSubmittedName').textContent = payload.name;
      document.getElementById('heroSubmittedCenter').textContent = payload.center;
      const waLink = document.getElementById('heroWhatsAppLink');
      if (waLink) {
        const opening = preparesEnquiry ? 'I’d like to request a free demo class.' : undefined;
        waLink.href = buildWhatsAppUrl(payload, opening);
      }
      document.getElementById('heroFormWrapper').classList.add('hidden');
      document.getElementById('heroSuccessWrapper').classList.remove('hidden');
    }, 320);
  });
}

function resetHeroForm() {
  if (heroFormEl) heroFormEl.reset();
  syncQualificationCourses(heroFormEl);
  populateAttributionInputs(heroFormEl, captureAdAttribution());
  ['heroCourse', 'heroCenter', 'heroQual'].forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) sel.classList.add('is-placeholder');
  });
  const submitBtn = document.getElementById('heroSubmitBtn');
  if (submitBtn) {
    submitBtn.disabled = false;
    setSubmitLabel(submitBtn, 'Get Free Demo Class');
  }
  document.getElementById('heroSuccessWrapper').classList.add('hidden');
  document.getElementById('heroFormWrapper').classList.remove('hidden');
}

// =========================================================================
// 5. POPUP LEAD FORM MODAL (#demoModal + #modalLeadForm)
// =========================================================================
const demoModalEl = document.getElementById('demoModal');
const modalFormEl = document.getElementById('modalLeadForm');
bindStudioFormHelpers(modalFormEl, ['modalCourse', 'modalCenter', 'modalQual']);

let demoPopupTimer;
if (demoModalEl && document.body.hasAttribute('data-auto-demo-popup')) {
  heroFormEl?.addEventListener('focusin', () => clearTimeout(demoPopupTimer), { once: true });
  demoPopupTimer = setTimeout(() => {
    openDemoModal({ title: 'Get Free Demo Class', badge: 'FREE STUDIO DEMO' });
  }, 5000);
}

function openDemoModal(options = {}, triggerEl = null) {
  clearTimeout(demoPopupTimer);
  const activeBtn = triggerEl || (document.activeElement && document.activeElement.closest ? document.activeElement.closest('button') : null);
  const buttonLabel = activeBtn ? activeBtn.textContent.replace(/\s+/g, ' ').trim() : '';

  const {
    title = buttonLabel || 'Get Free Demo Class',
    badge = 'FREE DEMO CLASS & BROCHURE',
    course = '',
    cta = '',
  } = options;

  if (modalFormEl) modalFormEl.reset();
  populateAttributionInputs(modalFormEl, captureAdAttribution());
  modalFormEl.querySelectorAll('.form-input-studio').forEach((el) => el.classList.remove('input-invalid'));
  document.getElementById('demoModalFormWrapper').classList.remove('hidden');
  document.getElementById('demoModalSuccessWrapper').classList.add('hidden');
  document.getElementById('demoModalError').classList.add('hidden');

  const submitLabel = cta || title || 'Get Free Demo Class';
  const submitBtn = document.getElementById('demoModalSubmitBtn');
  if (submitBtn) {
    submitBtn.disabled = false;
    setSubmitLabel(submitBtn, submitLabel);
  }

  document.getElementById('demoModalBadge').textContent = badge;
  document.getElementById('demoModalTitle').textContent = title;

  const subtitleEl = document.getElementById('demoModalSubtitle');
  const courseSelect = document.getElementById('modalCourse');
  if (courseSelect?.querySelector('[data-requires-hs]')) {
    courseSelect.dataset.preferredCourse = course;
    syncQualificationCourses(modalFormEl);
  }
  if (course && courseSelect) {
    const match = Array.from(courseSelect.options).find((opt) => opt.value === course);
    if (match && !courseSelect.disabled) {
      courseSelect.value = course;
      courseSelect.classList.remove('is-placeholder');
    }
    const programName = document.createElement('strong');
    programName.className = 'text-indigo-600';
    programName.textContent = course;
    subtitleEl.replaceChildren('Program of interest: ', programName, ' • Instant brochure & counselor callback.');
  } else {
    if (courseSelect) courseSelect.classList.add('is-placeholder');
    subtitleEl.textContent = 'Fill in your details for instant syllabus & fee structure access plus a counselor callback.';
  }

  ['modalCenter', 'modalQual'].forEach((id) => {
    const sel = document.getElementById(id);
    if (sel) sel.classList.add('is-placeholder');
  });

  demoModalEl.classList.remove('hidden');
  demoModalEl.classList.add('flex');
  document.getElementById('demoModalPanel').scrollTop = 0;
  requestAnimationFrame(() => {
    demoModalEl.classList.add('is-open');
  });
  document.body.style.overflow = 'hidden';

  const modalNameEl = document.getElementById('modalName');
  if (modalNameEl) setTimeout(() => modalNameEl.focus(), 120);
}

function closeDemoModal() {
  demoModalEl.classList.remove('is-open');
  document.body.style.overflow = '';
  setTimeout(() => {
    demoModalEl.classList.add('hidden');
    demoModalEl.classList.remove('flex');
  }, 240);
}

if (modalFormEl) {
  modalFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = validateLeadFields({
      nameEl: document.getElementById('modalName'),
      emailEl: document.getElementById('modalEmail'),
      phoneEl: document.getElementById('modalPhone'),
      courseEl: document.getElementById('modalCourse'),
      qualEl: document.getElementById('modalQual'),
      centerEl: document.getElementById('modalCenter'),
      errBox: document.getElementById('demoModalError'),
      allInputs: modalFormEl.querySelectorAll('.form-input-studio'),
      formEl: modalFormEl,
      formSource: 'popup_modal_form',
    });
    if (!payload) return;

    const submitBtn = document.getElementById('demoModalSubmitBtn');
    submitBtn.disabled = true;
    setSubmitLabel(submitBtn, 'Unlocking Demo & Brochure...', true);

    // Track conversion & prepare CRM webhook payload
    trackLeadConversion(payload);

    setTimeout(() => {
      document.getElementById('modalSubmittedName').textContent = payload.name;
      document.getElementById('modalSubmittedCourse').textContent = payload.course;
      document.getElementById('modalSubmittedCenter').textContent = payload.center;
      const waLink = document.getElementById('modalWhatsAppLink');
      if (waLink) waLink.href = buildWhatsAppUrl(payload);
      document.getElementById('demoModalFormWrapper').classList.add('hidden');
      document.getElementById('demoModalSuccessWrapper').classList.remove('hidden');
    }, 320);
  });
}

// Backdrop click & Escape key close for #demoModal
window.addEventListener('click', (e) => {
  if (e.target === demoModalEl) closeDemoModal();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && demoModalEl && demoModalEl.classList.contains('is-open')) {
    closeDemoModal();
  }
});

// =========================================================================
// 6. FAQ ACCORDION & BROCHURE DOWNLOAD
// =========================================================================
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  if (!item) return;
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('#faqAccordion .faq-item').forEach((el) => el.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

function triggerBrochureDownload() {
  const content = [
    'MOOPLE INSTITUTE OF ANIMATION AND DESIGN (A Unit of Hi-Tech Animation)',
    'Certificate in Graphic Design — 6-Month Job-Oriented Course Brochure',
    '========================================================================',
    'Duration: 6 Months | Eligibility: 10+2 / Higher Secondary | 100% Placement Support',
    '',
    'PROGRAMS OFFERED:',
    '- Certificate in Graphic Design (6 Months)',
    '- Graphic & Web Design (GWD — 12 Months)',
    '- B.Sc. in Graphic & Digital Media (3 Years)',
    '- Advanced Digital & AI Graphic Design (4 Months)',
    '',
    'SOFTWARE COVERED:',
    'Adobe Photoshop | Adobe Illustrator | Adobe InDesign | CorelDRAW | Figma | Adobe Firefly',
    '',
    'CAMPUSES:',
    'Dunlop HO | Salt Lake | Chowringhee | Behala | Tollygunge | Ultadanga | Barasat | Howrah | Durgapur | Siliguri',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Moople-Certificate-in-Graphic-Design-Brochure.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Declarative controls on the Graphic Design landing page.
document.querySelectorAll('[data-demo-modal]').forEach((button) => {
  button.addEventListener('click', () => {
    const { demoTitle: title, demoBadge: badge, demoCourse: course } = button.dataset;
    openDemoModal({ title, badge, course }, button);
  });
});

[
  ['[data-download-brochure]', triggerBrochureDownload],
  ['[data-reset-hero-form]', resetHeroForm],
  ['[data-close-demo-modal]', closeDemoModal],
  ['[data-toggle-faq]', toggleFaq],
  ['[data-reel-play]', handleReelCardClick],
].forEach(([selector, handler]) => {
  document.querySelectorAll(selector).forEach((control) => {
    control.addEventListener('click', (event) => {
      if (control.hasAttribute('data-reel-play') && event.target.closest('video[controls]')) return;
      handler(control);
    });
  });
});

document.querySelectorAll('[data-reel-play]').forEach((card) => {
  card.addEventListener('keydown', (event) => {
    if (event.target !== card || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    handleReelCardClick(card);
  });
});

document.querySelectorAll('img[data-fallback-src]').forEach((image) => {
  const useFallback = () => {
    image.removeEventListener('error', useFallback);
    image.src = image.dataset.fallbackSrc;
  };
  image.addEventListener('error', useFallback);
  if (image.complete && !image.naturalWidth) useFallback();
});
