const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

window.addEventListener('DOMContentLoaded', () => {
  const loader = document.querySelector('.motion-loader');
  if (!reducedMotion && loader) {
    document.body.classList.add('motion-lock');
    window.setTimeout(() => {
      document.body.classList.add('loaded');
      loader.classList.add('is-exit');
      document.body.classList.remove('motion-lock');
    }, 820);
  } else {
    requestAnimationFrame(() => document.body.classList.add('loaded'));
    loader?.classList.add('is-exit');
  }
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.14, rootMargin: '0px 0px -4% 0px' });

document.querySelectorAll('.section-reveal').forEach((el) => revealObserver.observe(el));

const projectObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-active');
  });
}, { threshold: 0.32 });

document.querySelectorAll('.project').forEach((project) => projectObserver.observe(project));

const nav = document.querySelector('[data-nav]');
const progress = document.querySelector('.page-progress span');
const railItems = [...document.querySelectorAll('.quick-item')];
const sectionTargets = railItems
  .map((item) => {
    const hash = item.getAttribute('href');
    const target = hash ? document.querySelector(hash) : null;
    return target ? { item, target } : null;
  })
  .filter(Boolean);

const updateScrollUI = () => {
  const y = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = docHeight > 0 ? Math.min(1, y / docHeight) : 0;
  nav?.classList.toggle('scrolled', y > 24);
  if (progress) progress.style.transform = `scaleX(${ratio})`;

  let activeMatch = null;
  sectionTargets.forEach(({ item, target }) => {
    const rect = target.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.3 && rect.bottom >= window.innerHeight * 0.3) {
      activeMatch = item;
    }
  });
  railItems.forEach((item) => item.classList.toggle('is-current', item === activeMatch || (!activeMatch && item.getAttribute('href') === '#top')));
};

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

if (!reducedMotion) {
  const hero = document.querySelector('[data-hero]');
  const parallaxEls = [...document.querySelectorAll('[data-depth]')];
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;

  hero?.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  hero?.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  const animateParallax = () => {
    pointerX += (targetX - pointerX) * 0.065;
    pointerY += (targetY - pointerY) * 0.065;
    parallaxEls.forEach((el) => {
      const depth = Number(el.dataset.depth || 0.1);
      const x = pointerX * 34 * depth;
      const y = pointerY * 28 * depth;
      el.style.translate = `${x}px ${y}px`;
    });
    requestAnimationFrame(animateParallax);
  };
  animateParallax();

  document.querySelectorAll('.magnetic').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate(${x * 0.12}px, ${y * 0.12}px)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });
}

const counter = document.querySelector('[data-counter]');
if (counter) {
  const target = Number(counter.dataset.counter || 0);
  const counterObserver = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    const start = performance.now();
    const duration = reducedMotion ? 1 : 900;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      counter.textContent = Math.round(target * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.disconnect();
  }, { threshold: 0.6 });
  counterObserver.observe(counter);
}

const track = document.querySelector('[data-competition-track]');
if (track) {
  let isDown = false;
  let startX = 0;
  let startScroll = 0;

  track.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch' || event.target.closest('a, button')) return;
    isDown = true;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    track.classList.add('grabbing');
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener('pointermove', (event) => {
    if (!isDown) return;
    track.scrollLeft = startScroll - (event.clientX - startX) * 1.2;
  });

  const stopDrag = () => {
    isDown = false;
    track.classList.remove('grabbing');
  };

  track.addEventListener('pointerup', stopDrag);
  track.addEventListener('pointercancel', stopDrag);

  track.addEventListener('wheel', (event) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const max = track.scrollWidth - track.clientWidth;
    const movingRight = event.deltaY > 0 && track.scrollLeft < max - 2;
    const movingLeft = event.deltaY < 0 && track.scrollLeft > 2;
    if (movingRight || movingLeft) {
      event.preventDefault();
      track.scrollLeft += event.deltaY * 0.8;
    }
  }, { passive: false });
}

const hazardGame = document.querySelector('[data-hazard-game]');
if (hazardGame) {
  const points = [...hazardGame.querySelectorAll('[data-inspection]')];
  const scoreEl = hazardGame.querySelector('[data-game-score]');
  const progressEl = hazardGame.querySelector('[data-game-progress]');
  const labelEl = hazardGame.querySelector('[data-game-label]');
  const feedbackEl = hazardGame.querySelector('[data-game-feedback]');
  const detailEl = hazardGame.querySelector('[data-game-detail]');
  const completeEl = hazardGame.querySelector('[data-game-complete]');
  const resetBtn = hazardGame.querySelector('[data-game-reset]');
  const hintBtn = hazardGame.querySelector('[data-game-hint]');
  const found = new Set();
  let hintCursor = 0;

  points.forEach((point, index) => {
    point.dataset.markerIndex = String(index + 1);
  });

  const renderSafetyProgress = () => {
    const progress = points.length ? (found.size / points.length) * 100 : 0;
    if (scoreEl) scoreEl.textContent = String(found.size);
    if (progressEl) progressEl.style.width = `${progress}%`;
    completeEl?.classList.toggle('is-visible', found.size === points.length);
  };

  const inspectPoint = (point) => {
    if (!found.has(point)) {
      found.add(point);
      point.classList.add('found');
      const marker = point.querySelector('span');
      if (marker) marker.textContent = '✓';
    }

    points.forEach((item) => item.classList.remove('hint'));
    if (labelEl) labelEl.textContent = point.dataset.inspection || 'INSPECTION LOG';
    if (feedbackEl) feedbackEl.textContent = found.size === points.length
      ? 'All four critical points have been reviewed.'
      : `Point ${point.dataset.markerIndex} checked successfully.`;
    if (detailEl) detailEl.textContent = point.dataset.inspectionDetail || 'Field check completed.';
    renderSafetyProgress();
  };

  points.forEach((point) => point.addEventListener('click', () => inspectPoint(point)));

  hintBtn?.addEventListener('click', () => {
    const remaining = points.filter((point) => !found.has(point));
    if (!remaining.length) {
      if (feedbackEl) feedbackEl.textContent = 'Inspection already complete.';
      if (detailEl) detailEl.textContent = 'Reset the mission if you want to run the inspection again.';
      return;
    }
    points.forEach((point) => point.classList.remove('hint'));
    const target = remaining[hintCursor % remaining.length];
    hintCursor += 1;
    target.classList.add('hint');
    if (labelEl) labelEl.textContent = 'HINT';
    if (feedbackEl) feedbackEl.textContent = 'One unchecked point is being highlighted.';
    if (detailEl) detailEl.textContent = 'Look for the pulsing marker in the field view.';
    window.setTimeout(() => target.classList.remove('hint'), 2300);
  });

  resetBtn?.addEventListener('click', () => {
    found.clear();
    hintCursor = 0;
    points.forEach((point, index) => {
      point.classList.remove('found', 'hint');
      const marker = point.querySelector('span');
      if (marker) marker.textContent = String(index + 1);
    });
    if (labelEl) labelEl.textContent = 'INSPECTION LOG';
    if (feedbackEl) feedbackEl.textContent = 'Select any marker to begin the inspection.';
    if (detailEl) detailEl.textContent = 'Each marker represents one field-check consideration.';
    renderSafetyProgress();
  });

  renderSafetyProgress();
}

const dssGame = document.querySelector('[data-dss-game]');
if (dssGame) {
  const availability = dssGame.querySelector('[data-dss-a]');
  const performance = dssGame.querySelector('[data-dss-p]');
  const quality = dssGame.querySelector('[data-dss-q]');
  const availabilityValue = dssGame.querySelector('[data-dss-a-value]');
  const performanceValue = dssGame.querySelector('[data-dss-p-value]');
  const qualityValue = dssGame.querySelector('[data-dss-q-value]');
  const availabilityBar = dssGame.querySelector('[data-dss-a-bar]');
  const performanceBar = dssGame.querySelector('[data-dss-p-bar]');
  const qualityBar = dssGame.querySelector('[data-dss-q-bar]');
  const oeeEl = dssGame.querySelector('[data-dss-oee]');
  const statusEl = dssGame.querySelector('[data-dss-status]');
  const signalEl = dssGame.querySelector('[data-dss-signal]');
  const driverEl = dssGame.querySelector('[data-dss-driver]');
  const barsEl = dssGame.querySelector('[data-dss-bars]');
  const countEl = dssGame.querySelector('[data-dss-count]');
  const evaluateBtn = dssGame.querySelector('[data-dss-evaluate]');
  const resetBtn = dssGame.querySelector('[data-dss-reset]');
  const gauge = dssGame.querySelector('.oee-gauge');
  const presetButtons = [...dssGame.querySelectorAll('[data-dss-preset]')];
  const history = [];

  const presets = {
    stable: { a: 94, p: 98, q: 97 },
    downtime: { a: 72, p: 96, q: 98 },
    quality: { a: 93, p: 102, q: 72 }
  };

  const getValues = () => ({
    a: Number(availability?.value || 0),
    p: Number(performance?.value || 0),
    q: Number(quality?.value || 0)
  });

  const calculateOEE = ({ a, p, q }) => (a * p * q) / 10000;

  const getDriver = ({ a, p, q }) => {
    const values = [
      ['Availability', a / 100],
      ['Performance', Math.min(p, 100) / 100],
      ['Quality', q / 100]
    ];
    return values.sort((x, y) => x[1] - y[1])[0][0];
  };

  const statusFor = (oee) => {
    if (oee >= 85) return {
      label: 'Maintain Process',
      text: 'OEE is above the 85% benchmark. Keep the process stable and monitor variation.',
      signal: '● HEALTHY',
      cls: ''
    };
    if (oee >= 70) return {
      label: 'Needs Improvement',
      text: 'OEE is below target. Improve the weakest factor before increasing production load.',
      signal: '● WATCH',
      cls: 'warn'
    };
    return {
      label: 'Priority Action',
      text: 'OEE is low. Investigate losses and stabilize the process before scaling production.',
      signal: '● ACTION',
      cls: 'danger'
    };
  };

  const updateMetricBars = ({ a, p, q }) => {
    if (availabilityBar) availabilityBar.style.setProperty('--metric', `${a}%`);
    if (performanceBar) performanceBar.style.setProperty('--metric', `${Math.min(100, p)}%`);
    if (qualityBar) qualityBar.style.setProperty('--metric', `${q}%`);
  };

  const updateLabels = ({ animate = true } = {}) => {
    const values = getValues();
    if (availabilityValue) availabilityValue.textContent = `${values.a}%`;
    if (performanceValue) performanceValue.textContent = `${values.p}%`;
    if (qualityValue) qualityValue.textContent = `${values.q}%`;
    updateMetricBars(values);

    const oee = calculateOEE(values);
    if (oeeEl) oeeEl.textContent = `${oee.toFixed(1)}%`;
    if (gauge) gauge.style.setProperty('--oee', `${Math.min(100, oee)}%`);

    const status = statusFor(oee);
    if (statusEl) {
      statusEl.classList.remove('warn', 'danger', 'flash');
      if (status.cls) statusEl.classList.add(status.cls);
      const strong = statusEl.querySelector(':scope > strong');
      const paragraph = statusEl.querySelector(':scope > p');
      if (strong) strong.textContent = status.label;
      if (paragraph) paragraph.textContent = status.text;
      if (animate && !reducedMotion) {
        requestAnimationFrame(() => {
          statusEl.classList.add('flash');
          window.setTimeout(() => statusEl.classList.remove('flash'), 180);
        });
      }
    }
    if (signalEl) signalEl.textContent = status.signal;
    if (driverEl) driverEl.textContent = getDriver(values);
    return oee;
  };

  const renderHistory = () => {
    if (!barsEl) return;
    barsEl.innerHTML = '';
    history.slice(-6).forEach((value) => {
      const bar = document.createElement('i');
      bar.style.setProperty('--v', `${Math.max(12, Math.min(100, value))}%`);
      const label = document.createElement('span');
      label.textContent = Math.round(value);
      bar.appendChild(label);
      barsEl.appendChild(bar);
    });
    if (countEl) countEl.textContent = `${history.length} ${history.length === 1 ? 'RUN' : 'RUNS'}`;
  };

  const setValues = ({ a, p, q }) => {
    if (availability) availability.value = String(a);
    if (performance) performance.value = String(p);
    if (quality) quality.value = String(q);
    updateLabels();
  };

  const setActivePreset = (key) => {
    presetButtons.forEach((button) => button.classList.toggle('is-active', button.dataset.dssPreset === key));
  };

  presetButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.dssPreset;
      if (!key || !presets[key]) return;
      setActivePreset(key);
      setValues(presets[key]);
    });
  });

  [availability, performance, quality].forEach((input) => input?.addEventListener('input', () => {
    presetButtons.forEach((button) => button.classList.remove('is-active'));
    updateLabels({ animate: false });
  }));

  evaluateBtn?.addEventListener('click', () => {
    const oee = updateLabels();
    history.push(oee);
    renderHistory();
    const original = evaluateBtn.innerHTML;
    evaluateBtn.innerHTML = 'Scenario saved ✓';
    evaluateBtn.disabled = true;
    window.setTimeout(() => {
      evaluateBtn.innerHTML = original;
      evaluateBtn.disabled = false;
    }, 900);
  });

  resetBtn?.addEventListener('click', () => {
    setActivePreset('stable');
    setValues(presets.stable);
    history.length = 0;
    history.push(updateLabels({ animate: false }));
    renderHistory();
  });

  setActivePreset('stable');
  history.push(updateLabels({ animate: false }));
  renderHistory();
}

const photoModal = document.querySelector('[data-photo-modal]');
const photoModalImage = photoModal?.querySelector('[data-photo-modal-image]');
const photoModalCaption = photoModal?.querySelector('[data-photo-modal-caption]');
const closePhotoModal = () => {
  if (!photoModal) return;
  photoModal.classList.remove('open');
  photoModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
};

document.querySelectorAll('[data-photo-peek]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!photoModal || !photoModalImage) return;
    photoModalImage.src = button.dataset.photoPeek;
    photoModalImage.alt = button.dataset.photoTitle || 'Project image preview';
    if (photoModalCaption) photoModalCaption.textContent = button.dataset.photoTitle || 'Project image';
    photoModal.classList.add('open');
    photoModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});

photoModal?.querySelector('[data-photo-close]')?.addEventListener('click', closePhotoModal);
photoModal?.addEventListener('click', (event) => {
  if (event.target === photoModal) closePhotoModal();
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePhotoModal();
});

const slider = document.querySelector('[data-exp-slider]');
if (slider) {
  const slides = [...slider.querySelectorAll('.exp-slide')];
  const dotsContainer = slider.querySelector('[data-exp-dots]');
  const thumbs = [...slider.querySelectorAll('[data-exp-thumb]')];
  const prev = slider.querySelector('[data-exp-prev]');
  const next = slider.querySelector('[data-exp-next]');
  const currentEl = slider.querySelector('[data-exp-current]');
  const totalEl = slider.querySelector('[data-exp-total]');
  const kindLabel = slider.querySelector('[data-exp-kind-label]');
  const titleLabel = slider.querySelector('[data-exp-title-label]');
  const jumpButtons = [...document.querySelectorAll('[data-exp-jump]')];
  let index = 0;
  let autoTimer;

  if (totalEl) totalEl.textContent = String(slides.length).padStart(2, '0');

  const dots = slides.map((_, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show slide ${i + 1}`);
    button.addEventListener('click', () => setSlide(i));
    dotsContainer?.appendChild(button);
    return button;
  });

  const renderSlides = () => {
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === index));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    thumbs.forEach((thumb, i) => thumb.classList.toggle('is-active', i === index));
    const active = slides[index];
    if (currentEl) currentEl.textContent = String(index + 1).padStart(2, '0');
    if (kindLabel) kindLabel.textContent = active?.dataset.expKind || '';
    if (titleLabel) titleLabel.textContent = active?.dataset.expTitle || '';
  };

  const restartAuto = () => {
    if (reducedMotion) return;
    clearInterval(autoTimer);
    autoTimer = setInterval(() => setSlide(index + 1, false), 4300);
  };

  function setSlide(value, restart = true) {
    index = (value + slides.length) % slides.length;
    renderSlides();
    if (restart) restartAuto();
  }

  thumbs.forEach((thumb) => thumb.addEventListener('click', () => setSlide(Number(thumb.dataset.expThumb || 0))));
  jumpButtons.forEach((button) => button.addEventListener('click', () => {
    setSlide(Number(button.dataset.expJump || 0));
    slider.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  }));
  prev?.addEventListener('click', () => setSlide(index - 1));
  next?.addEventListener('click', () => setSlide(index + 1));

  renderSlides();
  restartAuto();

  if (!reducedMotion) {
    slider.addEventListener('mouseenter', () => clearInterval(autoTimer));
    slider.addEventListener('mouseleave', restartAuto);
  }
}

// Refined award-card depth interaction
if (!reducedMotion) {
  document.querySelectorAll('.award-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(x * 5).toFixed(2)}deg`);
      card.style.setProperty('--glow-x', `${((x + 0.5) * 100).toFixed(0)}%`);
      card.style.setProperty('--glow-y', `${((y + 0.5) * 100).toFixed(0)}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  document.querySelectorAll('[data-tool-card]').forEach((card, index) => {
    card.style.setProperty('--tool-delay', `${index * 45}ms`);
  });
}

// Swipe support for the experience gallery
const expSwipe = document.querySelector('[data-exp-slider]');
if (expSwipe) {
  let startX = null;
  expSwipe.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    startX = event.clientX;
  });
  expSwipe.addEventListener('pointerup', (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) < 45) return;
    const button = delta < 0 ? expSwipe.querySelector('[data-exp-next]') : expSwipe.querySelector('[data-exp-prev]');
    button?.click();
  });
  expSwipe.addEventListener('pointercancel', () => { startX = null; });
}

// Competition carousel controls, focus state, and progress
const competitionSection = document.querySelector('[data-competition-section]');
if (competitionSection && track) {
  const cards = [...track.querySelectorAll('.award-card')];
  const prevButton = competitionSection.querySelector('[data-comp-prev]');
  const nextButton = competitionSection.querySelector('[data-comp-next]');
  const progressBar = competitionSection.querySelector('[data-comp-progress]');
  const activeName = competitionSection.querySelector('[data-comp-active-name]');

  const getStep = () => {
    const first = cards[0];
    if (!first) return track.clientWidth * 0.8;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || 0);
    return first.getBoundingClientRect().width + gap;
  };

  const updateCompetitionState = () => {
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const progressValue = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
    if (progressBar) progressBar.style.transform = `scaleX(${progressValue})`;

    const trackRect = track.getBoundingClientRect();
    const focusX = trackRect.left + Math.min(trackRect.width * 0.46, 440);
    let nearest = cards[0];
    let nearestDistance = Infinity;

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const distance = Math.abs(center - focusX);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = card;
      }
    });

    cards.forEach((card) => card.classList.toggle('is-active', card === nearest));
    if (activeName && nearest) activeName.textContent = nearest.dataset.awardName || '';
  };

  prevButton?.addEventListener('click', () => {
    track.scrollBy({ left: -getStep(), behavior: reducedMotion ? 'auto' : 'smooth' });
  });
  nextButton?.addEventListener('click', () => {
    track.scrollBy({ left: getStep(), behavior: reducedMotion ? 'auto' : 'smooth' });
  });

  cards.forEach((card) => {
    card.addEventListener('focus', () => {
      card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    });
  });

  track.addEventListener('scroll', updateCompetitionState, { passive: true });
  window.addEventListener('resize', updateCompetitionState);
  requestAnimationFrame(updateCompetitionState);

  const competitionObserver = new IntersectionObserver((entries) => {
    if (!entries[0]?.isIntersecting) return;
    competitionSection.classList.add('competition-visible');
    competitionObserver.disconnect();
  }, { threshold: 0.18 });
  competitionObserver.observe(competitionSection);
}

// Selected Work navigation and subtle depth interaction
const projectsSection = document.querySelector('[data-projects-section]');
if (projectsSection) {
  const switches = [...projectsSection.querySelectorAll('[data-project-target]')];
  const projects = [...projectsSection.querySelectorAll('[data-project]')];

  const setActiveSwitch = (key) => {
    switches.forEach((button) => button.classList.toggle('is-active', button.dataset.projectTarget === key));
  };

  switches.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.projectTarget;
      const target = projects.find((project) => project.dataset.project === key);
      if (!target) return;
      setActiveSwitch(key);
      target.classList.remove('project-focus');
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => {
        target.classList.add('project-focus');
        window.setTimeout(() => target.classList.remove('project-focus'), 850);
      }, reducedMotion ? 0 : 420);
    });
  });

  const switchObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible?.target?.dataset.project) setActiveSwitch(visible.target.dataset.project);
  }, { threshold: [0.25, 0.45, 0.65], rootMargin: '-15% 0px -40% 0px' });

  projects.forEach((project) => switchObserver.observe(project));

  if (!reducedMotion && window.matchMedia('(pointer:fine)').matches) {
    projects.forEach((project) => {
      project.addEventListener('pointermove', (event) => {
        const rect = project.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        project.style.setProperty('--project-rx', `${(-y * 1.1).toFixed(2)}deg`);
        project.style.setProperty('--project-ry', `${(x * 1.1).toFixed(2)}deg`);
        project.style.transform = `perspective(1200px) rotateX(var(--project-rx)) rotateY(var(--project-ry)) translateY(-5px)`;
      });
      project.addEventListener('pointerleave', () => {
        project.style.removeProperty('--project-rx');
        project.style.removeProperty('--project-ry');
        project.style.transform = '';
      });
    });
  }
}

// =========================================================
// PREMIUM MOTION SYSTEM
// =========================================================
(() => {
  const luxItems = [...document.querySelectorAll('.lux-reveal, .lux-photo, .lux-card, .lux-heading')];
  if (reducedMotion) {
    luxItems.forEach((item) => item.classList.add('lux-in'));
    return;
  }

  const luxObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('lux-in');
      luxObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
  luxItems.forEach((item) => luxObserver.observe(item));

  // Soft cursor light. Intentionally subtle so it does not look like a gimmick.
  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && window.matchMedia('(pointer:fine)').matches) {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let tx = cx;
    let ty = cy;
    window.addEventListener('pointermove', (event) => {
      tx = event.clientX;
      ty = event.clientY;
      document.body.classList.add('has-pointer');
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => document.body.classList.remove('has-pointer'));
    const animateGlow = () => {
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;
      cursorGlow.style.left = `${cx}px`;
      cursorGlow.style.top = `${cy}px`;
      requestAnimationFrame(animateGlow);
    };
    animateGlow();
  }

  // Editorial photo parallax in About.
  const about = document.querySelector('#about');
  const aboutPhotos = [...document.querySelectorAll('#about .about-photo')];
  let aboutTicking = false;
  const updateAboutMotion = () => {
    aboutTicking = false;
    if (!about || !aboutPhotos.length || window.innerWidth < 901) return;
    const rect = about.getBoundingClientRect();
    const view = window.innerHeight;
    const progress = Math.max(-1, Math.min(1, (view * 0.5 - (rect.top + rect.height * 0.5)) / (view + rect.height) * 2.2));
    const distances = [-18, 26, -13];
    aboutPhotos.forEach((photo, index) => {
      photo.style.setProperty('--motion-y', `${(progress * (distances[index] || 12)).toFixed(2)}px`);
    });
  };
  const requestAboutMotion = () => {
    if (aboutTicking) return;
    aboutTicking = true;
    requestAnimationFrame(updateAboutMotion);
  };
  window.addEventListener('scroll', requestAboutMotion, { passive: true });
  window.addEventListener('resize', requestAboutMotion);
  updateAboutMotion();

  // Gentle perspective on interactive demo cards.
  if (window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1400px) rotateX(${(-y * 1.8).toFixed(2)}deg) rotateY(${(x * 1.8).toFixed(2)}deg) translateY(-7px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    document.querySelectorAll('.tool-logo').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateY(-8px) scale(1.015)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Navigation softens while scrolling, then settles back.
  let scrollTimer;
  window.addEventListener('scroll', () => {
    document.body.classList.add('is-scrolling');
    clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => document.body.classList.remove('is-scrolling'), 170);
  }, { passive: true });
})();
