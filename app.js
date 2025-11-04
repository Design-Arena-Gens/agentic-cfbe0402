const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
const body = document.body;
if (prefersLight) {
  body.classList.add('light');
}

const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const nextIsLight = !body.classList.toggle('light');
  themeToggle.textContent = nextIsLight ? '☾' : '☀';
});

// Smooth scroll navigation
const navButtons = document.querySelectorAll('.nav-link');
navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const section = document.getElementById(btn.dataset.target);
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Hero interactive blob
const heroCanvas = document.getElementById('hero-canvas');
const heroCtx = heroCanvas.getContext('2d');
let heroAnimationId;
const blobPoints = Array.from({ length: 8 }, (_, i) => ({
  angle: (Math.PI * 2 * i) / 8,
  radius: 180 + Math.random() * 40,
  pulse: Math.random() * Math.PI * 2,
}));

function resizeHeroCanvas() {
  const { width, height } = heroCanvas.getBoundingClientRect();
  heroCanvas.width = width * window.devicePixelRatio;
  heroCanvas.height = height * window.devicePixelRatio;
  heroCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
}

function animateHero(time = 0) {
  const { width, height } = heroCanvas.getBoundingClientRect();
  heroCtx.clearRect(0, 0, width, height);
  heroCtx.save();
  heroCtx.translate(width / 2, height / 2);

  const gradient = heroCtx.createRadialGradient(0, 0, 40, 0, 0, Math.max(width, height) / 1.2);
  gradient.addColorStop(0, 'rgba(14, 165, 233, 0.9)');
  gradient.addColorStop(0.4, 'rgba(56, 189, 248, 0.6)');
  gradient.addColorStop(1, 'rgba(15, 23, 42, 0.01)');

  heroCtx.fillStyle = gradient;

  heroCtx.beginPath();
  const wobble = 18;
  blobPoints.forEach((point, index) => {
    const pulse = Math.sin(time / 1200 + point.pulse) * wobble;
    const radius = point.radius + pulse;
    const x = Math.cos(point.angle) * radius;
    const y = Math.sin(point.angle) * radius;
    const nextIndex = (index + 1) % blobPoints.length;
    const nextPoint = blobPoints[nextIndex];
    const nextPulse = Math.sin(time / 1200 + nextPoint.pulse) * wobble;
    const nextRadius = nextPoint.radius + nextPulse;
    const nx = Math.cos(nextPoint.angle) * nextRadius;
    const ny = Math.sin(nextPoint.angle) * nextRadius;

    if (index === 0) {
      heroCtx.moveTo(x, y);
    }
    const midX = (x + nx) / 2;
    const midY = (y + ny) / 2;
    heroCtx.quadraticCurveTo(x, y, midX, midY);
  });
  heroCtx.closePath();
  heroCtx.fill();
  heroCtx.restore();
  heroAnimationId = requestAnimationFrame(animateHero);
}

resizeHeroCanvas();
animateHero();
window.addEventListener('resize', () => {
  cancelAnimationFrame(heroAnimationId);
  resizeHeroCanvas();
  animateHero();
});

// Cursor trail effect
const trailHost = document.getElementById('cursor-trail');
const trailCanvas = document.createElement('canvas');
trailHost.appendChild(trailCanvas);
const trailCtx = trailCanvas.getContext('2d');
const trailPoints = [];
function resizeTrailCanvas() {
  trailCanvas.width = window.innerWidth * window.devicePixelRatio;
  trailCanvas.height = window.innerHeight * window.devicePixelRatio;
  trailCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
resizeTrailCanvas();

let lastTrailTime = 0;
window.addEventListener('pointermove', (event) => {
  const now = performance.now();
  if (now - lastTrailTime < 12) return;
  lastTrailTime = now;
  trailPoints.push({ x: event.clientX, y: event.clientY, life: 1 });
});

function drawTrail() {
  trailCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = trailPoints.length - 1; i >= 0; i -= 1) {
    const point = trailPoints[i];
    point.life -= 0.015;
    if (point.life <= 0) {
      trailPoints.splice(i, 1);
      continue;
    }
    const radius = 120 * point.life;
    const gradient = trailCtx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius);
    gradient.addColorStop(0, `rgba(56, 189, 248, ${0.25 * point.life})`);
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');
    trailCtx.fillStyle = gradient;
    trailCtx.beginPath();
    trailCtx.arc(point.x, point.y, radius, 0, Math.PI * 2);
    trailCtx.fill();
  }
  requestAnimationFrame(drawTrail);
}
requestAnimationFrame(drawTrail);
window.addEventListener('resize', resizeTrailCanvas);

// Morphing SVG pad
const morphSvg = document.getElementById('morph-svg');
const morphPad = document.getElementById('morph-pad');
const morphPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
morphPath.setAttribute('fill', 'url(#morph-gradient)');
morphPath.setAttribute('stroke', 'rgba(255,255,255,0.2)');
morphPath.setAttribute('stroke-width', '2');
morphPath.setAttribute('vector-effect', 'non-scaling-stroke');
const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
gradient.setAttribute('id', 'morph-gradient');
gradient.innerHTML = `
  <stop offset="0%" stop-color="rgba(56, 189, 248, 0.9)" />
  <stop offset="100%" stop-color="rgba(37, 99, 235, 0.25)" />
`;
defs.appendChild(gradient);
morphSvg.append(defs, morphPath);

const morphPoints = Array.from({ length: 6 }, (_, i) => ({
  x: 160 + Math.cos((Math.PI * 2 * i) / 6) * 80,
  y: 160 + Math.sin((Math.PI * 2 * i) / 6) * 80,
}));

const handleElements = morphPoints.map((point, index) => {
  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('r', '10');
  circle.setAttribute('fill', 'rgba(255,255,255,0.6)');
  circle.setAttribute('stroke', 'rgba(15,23,42,0.25)');
  circle.setAttribute('stroke-width', '2');
  circle.dataset.index = String(index);
  morphSvg.appendChild(circle);
  return circle;
});

let activeHandle = null;

function updateMorphPath() {
  const pathData = morphPoints.map((point, i) => {
    const prev = morphPoints[(i - 1 + morphPoints.length) % morphPoints.length];
    const next = morphPoints[(i + 1) % morphPoints.length];
    const ctrlX1 = (prev.x + point.x) / 2;
    const ctrlY1 = (prev.y + point.y) / 2;
    const ctrlX2 = (point.x + next.x) / 2;
    const ctrlY2 = (point.y + next.y) / 2;
    return { point, ctrlX1, ctrlY1, ctrlX2, ctrlY2 };
  });

  let d = `M ${pathData[0].point.x} ${pathData[0].point.y}`;
  pathData.forEach((segment, index) => {
    const next = pathData[(index + 1) % pathData.length];
    d += ` C ${segment.ctrlX2} ${segment.ctrlY2} ${next.ctrlX1} ${next.ctrlY1} ${next.point.x} ${next.point.y}`;
  });
  d += ' Z';
  morphPath.setAttribute('d', d);
  handleElements.forEach((circle, i) => {
    circle.setAttribute('cx', morphPoints[i].x);
    circle.setAttribute('cy', morphPoints[i].y);
  });
}

updateMorphPath();

function toLocalCoords(event) {
  const rect = morphPad.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 320,
    y: ((event.clientY - rect.top) / rect.height) * 320,
  };
}

handleElements.forEach((circle) => {
  circle.addEventListener('pointerdown', (event) => {
    activeHandle = Number(circle.dataset.index);
    circle.setPointerCapture(event.pointerId);
  });
  circle.addEventListener('pointermove', (event) => {
    if (activeHandle === null) return;
    const next = toLocalCoords(event);
    morphPoints[activeHandle].x = Math.min(300, Math.max(20, next.x));
    morphPoints[activeHandle].y = Math.min(300, Math.max(20, next.y));
    updateMorphPath();
  });
  circle.addEventListener('pointerup', () => {
    activeHandle = null;
  });
  circle.addEventListener('pointercancel', () => {
    activeHandle = null;
  });
});

// Palette generator
const paletteEl = document.getElementById('palette');
const paletteRefresh = document.getElementById('palette-refresh');
const shufflePalette = document.getElementById('shuffle-palette');
const copyPalette = document.getElementById('copy-palette');

function randomPaletteColor(seed = Math.random()) {
  const hue = (seed * 360) % 360;
  const saturation = 55 + Math.random() * 25;
  const lightness = 45 + Math.random() * 18;
  return `hsl(${hue.toFixed(0)} ${saturation.toFixed(0)}% ${lightness.toFixed(0)}%)`;
}

let paletteState = [];

function regeneratePalette(forceNew = false) {
  if (!paletteState.length || forceNew) {
    paletteState = Array.from({ length: 5 }, () => ({ color: randomPaletteColor(), locked: false }));
  } else {
    paletteState = paletteState.map((entry) => (
      entry.locked ? entry : { ...entry, color: randomPaletteColor(Math.random()) }
    ));
  }
  renderPalette();
}

function renderPalette() {
  paletteEl.innerHTML = '';
  paletteState.forEach((entry, index) => {
    const button = document.createElement('button');
    const color = entry.color;
    button.style.background = color;
    const rgb = getComputedStyle(document.documentElement).color;
    button.textContent = color.match(/#[0-9a-f]{6}/i) ? color : hslToHex(color);
    button.setAttribute('aria-pressed', String(entry.locked));
    button.addEventListener('click', () => {
      paletteState[index].locked = !paletteState[index].locked;
      renderPalette();
    });
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'translateY(-6px)';
    });
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'translateY(-4px)';
    });
    paletteEl.appendChild(button);
  });
}

function hslToHex(hsl) {
  const [hue, saturation, lightness] = hsl
    .replace(/hsl\(|\)|%/g, '')
    .split(/[\s,]+/)
    .map(Number);

  const s = saturation / 100;
  const l = lightness / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const [r1, g1, b1] = hue < 60
    ? [c, x, 0]
    : hue < 120
    ? [x, c, 0]
    : hue < 180
    ? [0, c, x]
    : hue < 240
    ? [0, x, c]
    : hue < 300
    ? [x, 0, c]
    : [c, 0, x];
  const r = Math.round((r1 + m) * 255);
  const g = Math.round((g1 + m) * 255);
  const b = Math.round((b1 + m) * 255);
  return `#${[r, g, b]
    .map((val) => val.toString(16).padStart(2, '0'))
    .join('')}`;
}

paletteRefresh.addEventListener('click', () => regeneratePalette(true));
shufflePalette.addEventListener('click', () => regeneratePalette(false));

copyPalette.addEventListener('click', () => {
  const codes = paletteState.map((entry) => hslToHex(entry.color));
  navigator.clipboard
    .writeText(codes.join(', '))
    .then(() => toast('Palette copied to clipboard'))
    .catch(() => toast('Clipboard unavailable'));
});

regeneratePalette(true);

// Tone pads powered by Web Audio
const toneGrid = document.getElementById('tone-grid');
const frequencies = [196, 220, 247, 262, 294, 330, 349, 392];
let audioContext;
let activeOscillators = new Map();

function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

frequencies.forEach((freq) => {
  const pad = document.createElement('button');
  pad.className = 'tone-pad';
  pad.textContent = `${Math.round(freq)}Hz`;
  pad.addEventListener('pointerdown', (event) => {
    initAudio();
    if (!audioContext) return;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.001;
    gain.gain.linearRampToValueAtTime(0.18, audioContext.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 1.4);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    activeOscillators.set(pad, { osc, gain });
    pad.classList.add('active');
    setTimeout(() => {
      pad.classList.remove('active');
    }, 240);
    osc.stop(audioContext.currentTime + 1.5);
  });
  pad.addEventListener('pointerup', () => releaseOscillator(pad));
  pad.addEventListener('pointerleave', () => releaseOscillator(pad));
  toneGrid.appendChild(pad);
});

function releaseOscillator(pad) {
  const node = activeOscillators.get(pad);
  if (!node || !audioContext) return;
  node.gain.gain.cancelScheduledValues(audioContext.currentTime);
  node.gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.2);
  activeOscillators.delete(pad);
}

// Idea board logic
const ideaPool = {
  vibes: [
    'Ethereal sunrise gradients',
    'Neon noir nightlife',
    'Desert dusk shimmer',
    'Glacial aurora bloom',
    'Botanical glow garden',
    'Retro vaporwave arcade',
    'Tactile paper collage',
    'Chromatic rainfall',
  ],
  motion: [
    'Perlin-noise ripples',
    'Magnetic particle trails',
    'Spiral orbit choreography',
    'Pulse-driven scaling',
    'Easing curve showcase',
    'Physics-based sway',
    'Bezier path parallax',
    'Audio reactive bloom',
  ],
  interaction: [
    'Drag-to-sculpt shapes',
    'Multi-touch ripple field',
    'Voice-activated gradients',
    'Hover-to-reveal stories',
    'Scroll-synced storytelling',
    'Gesture-based palette picking',
    'Micro-interaction toolkit',
    'AI-assisted layout remix',
  ],
};

const ideaColumns = document.querySelectorAll('.idea-column');

function pullIdeas(channel, count = 3) {
  const options = [...ideaPool[channel]];
  const list = [];
  while (options.length && list.length < count) {
    const index = Math.floor(Math.random() * options.length);
    list.push(options.splice(index, 1)[0]);
  }
  return list;
}

function renderIdeas(channel) {
  const column = document.querySelector(`.idea-column[data-channel="${channel}"]`);
  column.innerHTML = '';
  pullIdeas(channel, 4).forEach((idea) => {
    const chip = document.createElement('div');
    chip.className = 'idea-chip';
    chip.textContent = idea;
    column.appendChild(chip);
  });
}

['vibes', 'motion', 'interaction'].forEach(renderIdeas);

document.querySelectorAll('.idea-controls .pill-button').forEach((button) => {
  const channel = button.dataset.channel;
  if (!channel) return;
  button.addEventListener('click', () => renderIdeas(channel));
});

document.getElementById('randomize-all').addEventListener('click', () => {
  ['vibes', 'motion', 'interaction'].forEach(renderIdeas);
  toast('Idea board refreshed');
});

// Hero buttons
const playLaunch = document.getElementById('playground-launch');
playLaunch.addEventListener('click', () => {
  document.getElementById('section-play')?.scrollIntoView({ behavior: 'smooth' });
});

// Palette refresh from hero
paletteRefresh.addEventListener('click', () => toast('Fresh palette deployed'));

// Export state
const exportStateButton = document.getElementById('export-state');
exportStateButton.addEventListener('click', () => {
  const snapshot = {
    theme: body.classList.contains('light') ? 'light' : 'dark',
    palette: paletteState.map((entry) => ({
      color: hslToHex(entry.color),
      locked: entry.locked,
    })),
    ideas: Array.from(ideaColumns).map((column) =>
      Array.from(column.querySelectorAll('.idea-chip')).map((chip) => chip.textContent)
    ),
  };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'living-canvas-snapshot.json';
  document.body.appendChild(link);
  link.click();
  URL.revokeObjectURL(link.href);
  document.body.removeChild(link);
  toast('Snapshot exported as JSON');
});

// Toast helper
const toaster = document.getElementById('toaster');
let toastTimeout;
function toast(message) {
  toaster.textContent = message;
  toaster.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toaster.classList.remove('show');
  }, 2500);
}

// Smooth scroll to anchors triggered by offset
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navButtons.forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.target === entry.target.id);
        });
      }
    });
  },
  { threshold: 0.35 }
);

document.querySelectorAll('section[id^="section-"]').forEach((section) => observer.observe(section));
