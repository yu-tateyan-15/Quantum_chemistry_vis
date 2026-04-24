const state = {
  points: [],
  extent: 8,
  rotationX: -0.45,
  rotationY: 0.72,
  dragging: false,
  lastX: 0,
  lastY: 0,
  opacity: 0.72,
  electronCount: 1,
  language: "en",
};

const RADIAL_X_DOMAIN = [0, 50];
const NORMALIZED_Y_DOMAIN = [-1, 1];

const TEXT = {
  en: {
    language: "Language",
    electrons: "electrons",
    isovalue: "isovalue",
    opacity: "opacity",
    resolution: "resolution",
    autoRotate: "auto rotate",
    radialFunction: "Radial function",
    angularFunction: "Angular function",
    hydrogenicModel: "hydrogenic real orbital",
    twoElectronModel: "two-electron independent pair",
    densityDisplay: "density display",
    radialNodes: "radial nodes",
    angularNodes: "angular nodes",
    samples: "samples",
    allowed: "Allowed",
    electronOne: "1 e",
    electronTwo: "2 e pair",
    notation: "Notation",
    radialDefinition:
      "<var>r</var>: scalar radius; <var>R</var><sub>nl</sub>: radial function. The plotted vertical scale is <var>R</var><sub>nl</sub>(<var>r</var>)/max|<var>R</var><sub>nl</sub>|.",
    angularDefinition:
      "<var>Y</var><sub>l</sub><sup>m</sup>: angular function. The angular plot uses <var>Y</var><sub>l</sub><sup>m</sup>/max|<var>Y</var><sub>l</sub><sup>m</sup>| for a fixed comparison scale.",
    caseDefinition: "Uppercase letters name functions or constants; lowercase letters name coordinates or quantum indices.",
    polynomialDefinition: "L: associated Laguerre polynomial; P: associated Legendre polynomial; N: normalization constant.",
    angularSlice: "angular slice: 0..2pi",
  },
  ja: {
    language: "言語",
    electrons: "電子数",
    isovalue: "等値面しきい値",
    opacity: "透明度",
    resolution: "解像度",
    autoRotate: "自動回転",
    radialFunction: "動径関数",
    angularFunction: "角度関数",
    hydrogenicModel: "水素型実軌道",
    twoElectronModel: "2電子独立粒子近似",
    densityDisplay: "密度表示",
    radialNodes: "動径節",
    angularNodes: "角度節",
    samples: "表示点",
    allowed: "許容値",
    electronOne: "1電子",
    electronTwo: "2電子対",
    notation: "記号",
    radialDefinition:
      "<var>r</var>: 半径座標; <var>R</var><sub>nl</sub>: 動径関数。縦軸は比較用に <var>R</var><sub>nl</sub>(<var>r</var>)/max|<var>R</var><sub>nl</sub>| で固定しています。",
    angularDefinition:
      "<var>Y</var><sub>l</sub><sup>m</sup>: 角度関数。角度プロットは比較用に <var>Y</var><sub>l</sub><sup>m</sup>/max|<var>Y</var><sub>l</sub><sup>m</sup>| で固定しています。",
    caseDefinition: "大文字は関数または定数、小文字は座標または量子数の添字を表します。",
    polynomialDefinition: "L: 随伴 Laguerre 多項式; P: 随伴 Legendre 多項式; N: 規格化定数。",
    angularSlice: "角度断面: 0..2pi",
  },
};

const sceneCanvas = document.querySelector("#sceneCanvas");
const sceneCtx = sceneCanvas.getContext("2d");
const plotA = document.querySelector("#plotA");
const plotB = document.querySelector("#plotB");
const plotACtx = plotA.getContext("2d");
const plotBCtx = plotB.getContext("2d");
const metrics = document.querySelector("#metrics");
const modelLabel = document.querySelector("#modelLabel");
const viewTitle = document.querySelector("#viewTitle");
const formulaStrip = document.querySelector("#formulaStrip");
const formulaA = document.querySelector("#formulaA");
const formulaB = document.querySelector("#formulaB");
const definitionBox = document.querySelector("#definitionBox");
const quantumRule = document.querySelector("#quantumRule");

const controls = {
  aoN: document.querySelector("#aoN"),
  aoL: document.querySelector("#aoL"),
  aoM: document.querySelector("#aoM"),
  languageSelect: document.querySelector("#languageSelect"),
  electronCount: document.querySelector("#electronCount"),
  aoZeff: document.querySelector("#aoZeff"),
  aoThreshold: document.querySelector("#aoThreshold"),
  opacity: document.querySelector("#opacity"),
  gridSize: document.querySelector("#gridSize"),
  autoRotate: document.querySelector("#autoRotate"),
};

for (const input of Object.values(controls)) {
  input.addEventListener("input", () => {
    state.opacity = Number(controls.opacity.value);
    state.language = controls.languageSelect.value;
    applyLanguage();
    refreshDebounced();
  });
}

sceneCanvas.addEventListener("pointerdown", (event) => {
  state.dragging = true;
  state.lastX = event.clientX;
  state.lastY = event.clientY;
  sceneCanvas.setPointerCapture(event.pointerId);
});

sceneCanvas.addEventListener("pointermove", (event) => {
  if (!state.dragging) return;
  state.rotationY += (event.clientX - state.lastX) * 0.008;
  state.rotationX += (event.clientY - state.lastY) * 0.008;
  state.lastX = event.clientX;
  state.lastY = event.clientY;
  drawScene();
});

sceneCanvas.addEventListener("pointerup", () => {
  state.dragging = false;
});

let refreshTimer = 0;
function refreshDebounced() {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(refreshAo, 120);
}

async function refreshAo() {
  try {
    const { n, l, m } = normalizeQuantumInputs();
    const zEff = Number(controls.aoZeff.value);
    const threshold = Number(controls.aoThreshold.value);
    const gridSize = Number(controls.gridSize.value);
    const electronCount = Number(controls.electronCount.value);

    const [orbital, radial] = await Promise.all([
      getJson(
        `/api/orbital?n=${n}&l=${l}&m=${m}&z_eff=${zEff}&electrons=${electronCount}&threshold=${threshold}&grid_size=${gridSize}`,
      ),
      getJson(`/api/radial?n=${n}&l=${l}&z_eff=${zEff}`),
    ]);

    state.points = orbital.points;
    state.extent = orbital.extent;
    state.electronCount = electronCount;
    const text = TEXT[state.language];
    modelLabel.textContent = electronCount === 1 ? text.hydrogenicModel : text.twoElectronModel;
    viewTitle.textContent = electronCount === 1 ? `${n}${orbitalLetter(l)} m_l=${m}` : `2e ${n}${orbitalLetter(l)} pair`;

    formulaStrip.innerHTML =
      electronCount === 1
        ? mathAoFormula()
        : `${mathTwoElectronFormula()} <span class="math-note">${text.densityDisplay}</span>`;
    formulaA.innerHTML = mathRadialFormula();
    formulaB.innerHTML = mathAngularFormula(m);
    definitionBox.innerHTML = mathDefinitions();

    metrics.innerHTML = [
      metric(orbital.quantum_numbers.radial_nodes, text.radialNodes),
      metric(orbital.quantum_numbers.angular_nodes, text.angularNodes),
      metric(orbital.points.length, text.samples),
      metric(zEff.toFixed(2), "Z_eff"),
    ].join("");

    const radialValues = radial.map((point) => point.radial);
    const radialScale = Math.max(...radialValues.map((value) => Math.abs(value)), 1e-12);
    drawLinePlot({
      ctx: plotACtx,
      canvas: plotA,
      xs: radial.map((point) => point.r),
      ys: radialValues.map((value) => value / radialScale),
      color: "#007d7b",
      xLabelParts: [
        { text: "r / a" },
        { text: "0", sub: true },
      ],
      yLabelParts: [
        { text: "R" },
        { text: "nl", sub: true },
        { text: "(r) / max|R" },
        { text: "nl", sub: true },
        { text: "|" },
      ],
      xDomain: RADIAL_X_DOMAIN,
      yDomain: NORMALIZED_Y_DOMAIN,
    });
    drawAngularPlot(l, m);
    drawScene();
  } catch (error) {
    metrics.innerHTML = `<div class="metric"><b>!</b><span>${escapeHtml(error.message)}</span></div>`;
  }
}

function drawScene() {
  resizeCanvas(sceneCanvas, sceneCtx);
  const width = sceneCanvas.width;
  const height = sceneCanvas.height;
  sceneCtx.clearRect(0, 0, width, height);
  drawAxes(sceneCtx, width, height);
  if (!state.points.length) return;

  const projected = state.points.map((point) => project(point, width, height));
  projected.sort((a, b) => a.depth - b.depth);
  for (const point of projected) {
    const alpha = Math.min(1, Math.max(0.08, state.opacity * (0.18 + point.amplitude * 0.82)));
    sceneCtx.globalAlpha = alpha;
    sceneCtx.fillStyle = state.electronCount === 2 ? "#c69522" : point.value >= 0 ? "#007d7b" : "#be3e35";
    sceneCtx.beginPath();
    sceneCtx.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
    sceneCtx.fill();
  }
  sceneCtx.globalAlpha = 1;
}

function drawAxes(ctx, width, height) {
  const origin = { x: width * 0.5, y: height * 0.48 };
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "#17201d";
  ctx.lineWidth = 1;
  for (const axis of [
    { x: 120, y: 0, label: "x" },
    { x: 0, y: -120, label: "z" },
    { x: -70, y: 70, label: "y" },
  ]) {
    ctx.beginPath();
    ctx.moveTo(origin.x, origin.y);
    ctx.lineTo(origin.x + axis.x, origin.y + axis.y);
    ctx.stroke();
    ctx.fillText(axis.label, origin.x + axis.x + 8, origin.y + axis.y);
  }
  ctx.restore();
}

function project(point, width, height) {
  const cx = Math.cos(state.rotationX);
  const sx = Math.sin(state.rotationX);
  const cy = Math.cos(state.rotationY);
  const sy = Math.sin(state.rotationY);
  const x1 = point.x * cy + point.z * sy;
  const z1 = -point.x * sy + point.z * cy;
  const y1 = point.y * cx - z1 * sx;
  const z2 = point.y * sx + z1 * cx;
  const scale = (Math.min(width, height) * 0.36) / state.extent;
  const perspective = 1.0 / (1.0 + z2 / (state.extent * 3.4));
  return {
    x: width * 0.5 + x1 * scale * perspective,
    y: height * 0.48 - y1 * scale * perspective,
    depth: z2,
    value: point.value,
    amplitude: point.amplitude,
    radius: (1.15 + point.amplitude * 3.2) * perspective,
  };
}

function drawLinePlot({ ctx, canvas, xs, ys, color, xLabelParts, yLabelParts, xDomain, yDomain }) {
  resizeCanvas(canvas, ctx);
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const minX = xDomain ? xDomain[0] : Math.min(...xs);
  const maxX = xDomain ? xDomain[1] : Math.max(...xs);
  const minY = yDomain ? yDomain[0] : Math.min(...ys);
  const maxY = yDomain ? yDomain[1] : Math.max(...ys);
  const padLeft = 42;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 32;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  ctx.strokeStyle = "#d9d1c2";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop);
  ctx.lineTo(padLeft, height - padBottom);
  ctx.lineTo(width - padRight, height - padBottom);
  ctx.stroke();

  const zeroY = height - padBottom - ((0 - minY) / Math.max(1e-12, maxY - minY)) * plotHeight;
  if (zeroY >= padTop && zeroY <= height - padBottom) {
    ctx.beginPath();
    ctx.moveTo(padLeft, zeroY);
    ctx.lineTo(width - padRight, zeroY);
    ctx.stroke();
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ys.forEach((y, i) => {
    const xPos = padLeft + ((xs[i] - minX) / Math.max(1e-12, maxX - minX)) * plotWidth;
    const yPos = height - padBottom - ((y - minY) / Math.max(1e-12, maxY - minY)) * plotHeight;
    if (xs[i] < minX || xs[i] > maxX) return;
    if (i === 0) ctx.moveTo(xPos, yPos);
    else ctx.lineTo(xPos, yPos);
  });
  ctx.stroke();

  ctx.fillStyle = "#17201d";
  ctx.font = "12px Georgia";
  drawMathLabel(ctx, xLabelParts, width - padRight - 62, height - 10);
  ctx.save();
  ctx.translate(14, padTop + 82);
  ctx.rotate(-Math.PI / 2);
  drawMathLabel(ctx, yLabelParts, 0, 0);
  ctx.restore();
  ctx.fillText(minX.toFixed(1), padLeft - 10, height - 10);
  ctx.fillText(maxX.toFixed(1), width - padRight - 28, height - 10);
  ctx.fillText(maxY.toFixed(1), padLeft + 4, padTop + 10);
  ctx.fillText(minY.toFixed(1), padLeft + 4, height - padBottom - 4);
}

function drawMathLabel(ctx, parts, x, y) {
  let cursor = x;
  for (const part of parts) {
    ctx.font = part.sub || part.sup ? "10px Georgia" : "12px Georgia";
    const yOffset = part.sub ? 5 : part.sup ? -6 : 0;
    ctx.fillText(part.text, cursor, y + yOffset);
    cursor += ctx.measureText(part.text).width;
  }
  ctx.font = "12px Georgia";
}

function drawAngularPlot(l, m) {
  resizeCanvas(plotB, plotBCtx);
  const width = plotB.width;
  const height = plotB.height;
  const cx = width / 2;
  const cy = height / 2;
  const phi0 = m < 0 ? Math.PI / (2 * Math.abs(m)) : 0;
  const samples = [];

  for (let i = 0; i <= 360; i += 1) {
    const alpha = (2 * Math.PI * i) / 360;
    const theta = alpha <= Math.PI ? alpha : 2 * Math.PI - alpha;
    const phi = alpha <= Math.PI ? phi0 : phi0 + Math.PI;
    samples.push({ alpha, value: realSphericalHarmonic(l, m, theta, phi) });
  }

  const maxAbs = Math.max(...samples.map((item) => Math.abs(item.value)), 1e-12);
  plotBCtx.clearRect(0, 0, width, height);
  plotBCtx.strokeStyle = "#d9d1c2";
  plotBCtx.lineWidth = 1;
  plotBCtx.beginPath();
  plotBCtx.arc(cx, cy, Math.min(width, height) * 0.34, 0, Math.PI * 2);
  plotBCtx.moveTo(18, cy);
  plotBCtx.lineTo(width - 18, cy);
  plotBCtx.moveTo(cx, 18);
  plotBCtx.lineTo(cx, height - 18);
  plotBCtx.stroke();

  drawAngularLobe(samples, maxAbs, 1, "#007d7b", cx, cy, width, height);
  drawAngularLobe(samples, maxAbs, -1, "#be3e35", cx, cy, width, height);

  plotBCtx.fillStyle = "#17201d";
  plotBCtx.font = "12px Georgia";
  plotBCtx.fillText(TEXT[state.language].angularSlice, 14, height - 12);
  plotBCtx.fillText(`phi0=${formatAngle(phi0)}`, width - 88, height - 12);
}

function drawAngularLobe(samples, maxAbs, sign, color, cx, cy, width, height) {
  plotBCtx.beginPath();
  let started = false;
  for (const item of samples) {
    if (item.value * sign < 0) {
      started = false;
      continue;
    }
    const radius = (Math.min(width, height) * 0.40 * Math.abs(item.value)) / maxAbs;
    const x = cx + Math.sin(item.alpha) * radius;
    const y = cy - Math.cos(item.alpha) * radius;
    if (!started) {
      plotBCtx.moveTo(x, y);
      started = true;
    } else {
      plotBCtx.lineTo(x, y);
    }
  }
  plotBCtx.strokeStyle = color;
  plotBCtx.lineWidth = 2;
  plotBCtx.stroke();
}

function realSphericalHarmonic(l, m, theta, phi) {
  const absM = Math.abs(m);
  const norm = Math.sqrt(((2 * l + 1) / (4 * Math.PI)) * (factorial(l - absM) / factorial(l + absM)));
  const legendre = associatedLegendre(l, absM, Math.cos(theta));
  if (m > 0) return Math.SQRT2 * norm * legendre * Math.cos(absM * phi);
  if (m < 0) return Math.SQRT2 * norm * legendre * Math.sin(absM * phi);
  return norm * legendre;
}

function associatedLegendre(l, m, x) {
  let pmm = 1;
  if (m > 0) {
    const somx2 = Math.sqrt(Math.max(0, (1 - x) * (1 + x)));
    let factor = 1;
    for (let i = 1; i <= m; i += 1) {
      pmm *= -factor * somx2;
      factor += 2;
    }
  }
  if (l === m) return pmm;
  let pmmp1 = x * (2 * m + 1) * pmm;
  if (l === m + 1) return pmmp1;
  let previous = pmm;
  let current = pmmp1;
  for (let ell = m + 2; ell <= l; ell += 1) {
    const next = ((2 * ell - 1) * x * current - (ell + m - 1) * previous) / (ell - m);
    previous = current;
    current = next;
  }
  return current;
}

function resizeCanvas(canvas, ctx) {
  const rect = canvas.getBoundingClientRect();
  const nextWidth = Math.max(1, Math.floor(rect.width));
  const nextHeight = Math.max(1, Math.floor(rect.height));
  if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
    canvas.width = nextWidth;
    canvas.height = nextHeight;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function normalizeQuantumInputs() {
  const n = clampInt(controls.aoN.value, 1, 5);
  controls.aoN.value = String(n);
  controls.aoL.min = "0";
  controls.aoL.max = String(n - 1);
  const l = clampInt(controls.aoL.value, 0, n - 1);
  controls.aoL.value = String(l);
  controls.aoM.min = String(-l);
  controls.aoM.max = String(l);
  const m = clampInt(controls.aoM.value, -l, l);
  controls.aoM.value = String(m);
  const allowedM = Array.from({ length: 2 * l + 1 }, (_, index) => formatSigned(index - l)).join(", ");
  quantumRule.innerHTML = `${TEXT[state.language].allowed}: n=${n}; l=0..${n - 1}; m<sub>l</sub> in {${allowedM}}`;
  return { n, l, m };
}

function mathAoFormula() {
  return `&psi;<sub>n&ell;m</sub>(r,&theta;,&phi;) = R<sub>n&ell;</sub>(r)Y<sub>&ell;</sub><sup>m</sup>(&theta;,&phi;)`;
}

function mathTwoElectronFormula() {
  return `&Psi;(r<sub>1</sub>,r<sub>2</sub>) = &psi;(r<sub>1</sub>)&psi;(r<sub>2</sub>)&chi;<sub>singlet</sub>; &rho;(r)=2|&psi;(r)|<sup>2</sup>`;
}

function mathRadialFormula() {
  return `R<sub>nl</sub>(r) = N&nbsp;e<sup>-&rho;/2</sup>&nbsp;&rho;<sup>l</sup>&nbsp;L<sub>n-l-1</sub><sup>2l+1</sup>(&rho;), &rho; = 2Z<sub>eff</sub>r/n`;
}

function mathAngularFormula(m) {
  if (m < 0) {
    return `Y<sub>l</sub><sup>m,real</sup>(&theta;,&phi;) = &radic;2 N P<sub>l</sub><sup>|m|</sup>(cos&nbsp;&theta;) sin(|m|&phi;)`;
  }
  if (m > 0) {
    return `Y<sub>l</sub><sup>m,real</sup>(&theta;,&phi;) = &radic;2 N P<sub>l</sub><sup>m</sup>(cos&nbsp;&theta;) cos(m&phi;)`;
  }
  return `Y<sub>l</sub><sup>0</sup>(&theta;) = N P<sub>l</sub>(cos&nbsp;&theta;)`;
}

function mathDefinitions() {
  const text = TEXT[state.language];
  return [
    `<b>${text.notation}</b>`,
    `<span>${text.radialDefinition}</span>`,
    `<span>${text.angularDefinition}</span>`,
    `<span>${text.caseDefinition}</span>`,
    `<span>${text.polynomialDefinition}</span>`,
  ].join("");
}

function applyLanguage() {
  const text = TEXT[state.language];
  document.documentElement.lang = state.language;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = text[element.dataset.i18n];
  });
  controls.electronCount.options[0].textContent = text.electronOne;
  controls.electronCount.options[1].textContent = text.electronTwo;
}

function metric(value, label) {
  return `<div class="metric"><b>${escapeHtml(String(value))}</b><span>${escapeHtml(label)}</span></div>`;
}

function orbitalLetter(l) {
  return ["s", "p", "d", "f", "g"][l] || `l=${l}`;
}

function clampInt(value, min, max) {
  const parsed = Number.parseInt(value, 10);
  const fallback = min <= 0 && max >= 0 ? 0 : min;
  return Math.max(min, Math.min(max, Number.isFinite(parsed) ? parsed : fallback));
}

function factorial(n) {
  let value = 1;
  for (let i = 2; i <= n; i += 1) value *= i;
  return value;
}

function formatSigned(value) {
  return value > 0 ? `+${value}` : String(value);
}

function formatAngle(value) {
  if (value === 0) return "0";
  const ratio = value / Math.PI;
  if (Math.abs(ratio - 0.5) < 1e-9) return "pi/2";
  if (Math.abs(ratio - 0.25) < 1e-9) return "pi/4";
  return `${ratio.toFixed(2)} pi`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return entities[char];
  });
}

async function getJson(url) {
  const response = await fetch(url);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || response.statusText);
  return payload;
}

function tick() {
  if (controls.autoRotate.checked && !state.dragging) {
    state.rotationY += 0.004;
    drawScene();
  }
  requestAnimationFrame(tick);
}

window.addEventListener("resize", drawScene);

refreshAo();
tick();
