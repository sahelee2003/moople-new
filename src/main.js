// =========================================================================
// 2. INITIALIZE SPLIDE.JS CAROUSELS (#softwareSplide & #testimonialsSplide)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const autoplay = !document.body.hasAttribute('data-manual-carousels');
  [['softwareSplide', 6], ['recruitersSplide', 5]].forEach(([id, perPage]) => {
    const carousel = document.getElementById(id);
    if (!carousel || typeof Splide === 'undefined') return;

    new Splide(carousel, {
      type: 'loop',
      perPage,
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
  });

  if (typeof Splide !== 'undefined') {
    ['testimonialsSplide', 'placementSplide'].forEach((id) => {
      const carousel = document.getElementById(id);
      if (!carousel) return;

      new Splide(carousel, {
        type: 'slide',
        perPage: 4,
        perMove: 1,
        gap: '1.25rem',
        arrows: id === 'testimonialsSplide' || carousel.querySelectorAll('.splide__slide').length > 4,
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

const heroFormEl = document.querySelector('[data-legacy-lead="hero"]') || document.getElementById('heroLeadForm');
const adAttribution = captureAdAttribution();
populateAttributionInputs(heroFormEl, adAttribution);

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
function qualificationField(formEl) {
  return formEl.elements.namedItem('educational_qualification') || formEl.elements.namedItem('qualification');
}

function leadFields(formEl) {
  return {
    nameEl: formEl.elements.namedItem('name'),
    emailEl: formEl.elements.namedItem('email'),
    phoneEl: formEl.elements.namedItem('phone'),
    courseEl: formEl.elements.namedItem('course'),
    qualEl: qualificationField(formEl),
    centerEl: formEl.elements.namedItem('location') || formEl.elements.namedItem('center'),
  };
}

function syncQualificationCourses(formEl) {
  const course = formEl?.elements.namedItem('course');
  if (!course?.querySelector('[data-requires-hs]')) return;

  const qualification = qualificationField(formEl).value;
  const preferred = course.value || course.dataset.preferredCourse || formEl.dataset.defaultCourse;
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

function bindStudioFormHelpers(formEl) {
  if (!formEl) return;
  syncQualificationCourses(formEl);
  qualificationField(formEl)?.addEventListener('change', () => {
    syncQualificationCourses(formEl);
  });
  const inputs = formEl.querySelectorAll('.form-input-studio');
  formEl.querySelectorAll('select.form-input-studio').forEach((select) => {
    select.addEventListener('change', () => {
      select.classList.toggle('is-placeholder', !select.value);
      select.classList.remove('input-invalid');
    });
  });
  inputs.forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('input-invalid');
    });
  });
}

function validateLeadFields({ nameEl, emailEl, phoneEl, courseEl, qualEl, centerEl, errBox, allInputs, formEl, formSource }) {
  const name = nameEl.value.trim();
  const email = emailEl?.value.trim() ?? '';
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
  if ((emailEl?.required || email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailEl.classList.add('input-invalid');
    errBox.textContent = email ? 'Please enter a valid email address.' : 'Please enter your email address.';
    errBox.classList.remove('hidden');
    emailEl.focus();
    return null;
  }
  if (phoneEl.pattern ? !phoneEl.validity.valid : !/^[6-9]\d{9}$/.test(phone)) {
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

bindStudioFormHelpers(heroFormEl);

document.querySelectorAll('[data-hero-course]').forEach((link) => {
  link.addEventListener('click', () => {
    const course = heroFormEl?.elements.namedItem('course');
    if (!course) return;

    course.dataset.preferredCourse = link.dataset.heroCourse;
    course.value = '';
    syncQualificationCourses(heroFormEl);
  });
});


if (heroFormEl) {
  heroFormEl.addEventListener('submit', (e) => {
    syncQualificationCourses(heroFormEl);
    const payload = validateLeadFields({
      ...leadFields(heroFormEl),
      errBox: document.getElementById('heroFormError'),
      allInputs: heroFormEl.querySelectorAll('.form-input-studio'),
      formEl: heroFormEl,
      formSource: 'hero_inline_form',
    });
    if (payload && heroFormEl.hasAttribute('data-legacy-lead')) {
      return;
    }
    e.preventDefault();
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
  heroFormEl?.querySelectorAll('select').forEach((select) => select.classList.add('is-placeholder'));
  const submitBtn = document.getElementById('heroSubmitBtn');
  if (submitBtn) {
    submitBtn.disabled = false;
    setSubmitLabel(submitBtn, submitBtn.dataset.submitLabel || 'Get Free Demo Class');
  }
  document.getElementById('heroSuccessWrapper').classList.add('hidden');
  document.getElementById('heroFormWrapper').classList.remove('hidden');
}

// =========================================================================
// 5. Graphic Design enquiry and brochure modals.
let demoPopupTimer;
const enquiryModal = document.getElementById('modal1');

function showGraphicModal(dialog, trigger) {
  clearTimeout(demoPopupTimer);
  if (!dialog || dialog.open) return;
  const form = dialog.querySelector('[data-modal-lead]');
  const { courseEl } = leadFields(form);
  form.reset();
  form.querySelectorAll('.input-invalid').forEach(field => field.classList.remove('input-invalid'));
  form.querySelectorAll('select').forEach(select => select.classList.add('is-placeholder'));
  form.querySelector('[data-modal-error]').classList.add('hidden');
  const preferredCourse = trigger?.dataset.demoCourse || '';
  if (courseEl.querySelector('[data-requires-hs]')) {
    courseEl.dataset.preferredCourse = preferredCourse;
    syncQualificationCourses(form);
  } else if ([...courseEl.options].some(option => option.value === preferredCourse)) {
    courseEl.value = preferredCourse;
    courseEl.classList.toggle('is-placeholder', !courseEl.value);
  }
  populateAttributionInputs(form, captureAdAttribution());
  dialog.querySelector('h2').textContent = trigger?.dataset.demoTitle || dialog.dataset.demoTitle || 'Get Free Demo Class';
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('graphic-modal-open');
}

if (enquiryModal && document.body.hasAttribute('data-auto-demo-popup')) {
  heroFormEl?.addEventListener('focusin', () => clearTimeout(demoPopupTimer), { once: true });
  demoPopupTimer = setTimeout(() => showGraphicModal(enquiryModal), 5000);
}

document.querySelectorAll('[data-modal-lead]').forEach((form) => {
  bindStudioFormHelpers(form);
  populateAttributionInputs(form, adAttribution);
  form.addEventListener('submit', (event) => {
    syncQualificationCourses(form);
    const payload = validateLeadFields({
      ...leadFields(form),
      errBox: form.querySelector('[data-modal-error]'),
      allInputs: form.querySelectorAll('.form-input-studio'),
      formEl: form,
      formSource: 'popup_modal_form',
    });
    if (!payload) event.preventDefault();
  });

  const dialog = form.closest('dialog');
  dialog.querySelector('[data-close-modal]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => document.body.classList.remove('graphic-modal-open'));
});

document.querySelectorAll('[data-modal-target]').forEach((trigger) => {
  trigger.addEventListener('click', () => showGraphicModal(document.getElementById(trigger.dataset.modalTarget), trigger));
});

// =========================================================================
// 6. FAQ ACCORDION
// =========================================================================
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  if (!item) return;
  const isOpen = item.classList.contains('open');
  item.closest('#faqAccordion').querySelectorAll('.faq-item').forEach((entry) => {
    const expanded = entry === item && !isOpen;
    entry.classList.toggle('open', expanded);
    entry.querySelector('[data-toggle-faq]').setAttribute('aria-expanded', String(expanded));
  });
}

// Declarative controls on the Graphic Design landing page.
[
  ['[data-reset-hero-form]', resetHeroForm],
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
