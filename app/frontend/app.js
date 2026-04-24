const state = {
  tab: "ao",
  points: [],
  extent: 8,
  rotationX: -0.45,
  rotationY: 0.72,
  dragging: false,
  lastX: 0,
  lastY: 0,
  opacity: 0.72,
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
const plotTitleA = document.querySelector("#plotTitleA");
const plotTitleB = document.querySelector("#plotTitleB");
const formulaStrip = document.querySelector("#formulaStrip");
const formulaA = document.querySelector("#formulaA");
const formulaB = document.querySelector("#formulaB");
const quantumRule = document.querySelector("#quantumRule");

const controls = {
  aoN: document.querySelector("#aoN"),
  aoL: document.querySelector("#aoL"),
  aoM: document.querySelector("#aoM"),
  electronCount: document.querySelector("#electronCount"),
  aoZeff: document.querySelector("#aoZeff"),
  aoThreshold: document.querySelector("#aoThreshold"),
  opacity: document.querySelector("#opacity"),
  gridSize: document.querySelector("#gridSize"),
  autoRotate: document.querySelector("#autoRotate"),
  lcaoDistance: document.querySelector("#lcaoDistance"),
  lcaoCa: document.querySelector("#lcaoCa"),
  lcaoCb: document.querySelector("#lcaoCb"),
  lcaoZeta: document.querySelector("#lcaoZeta"),
  lcaoThreshold: document.querySelector("#lcaoThreshold"),
  huckelAtoms: document.querySelector("#huckelAtoms"),
  huckelAlpha: document.querySelector("#huckelAlpha"),
  huckelBeta: document.querySelector("#huckelBeta"),
};

for (const tab of document.querySelectorAll(".tab")) {
  tab.addEventListener("click", () => {
    state.tab = tab.dataset.tab;
    document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("is-active", item === tab));
    document.querySelectorAll(".panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.id === `panel-${state.tab}`);
    });
    refresh();
  });
}

for (const input of Object.values(controls)) {
  input.addEventListener("input", () => {
    state.opacity = Number(controls.opacity.value);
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
  const dx = event.clientX - state.lastX;
  const dy = event.clientY - state.lastY;
  state.rotationY += dx * 0.008;
  state.rotationX += dy * 0.008;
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
  refreshTimer = window.setTimeout(refresh, 120);
}

async function refresh() {
  try {
    if (state.tab === "ao") await refreshAo();
    if (state.tab === "lcao") await refreshLcao();
    if (state.tab === "huckel") await refreshHuckel();
  } catch (error) {
    metrics.innerHTML = `<div class="metric"><b>!</b><span>${escapeHtml(error.message)}</span></div>`;
  }
}

async function refreshAo() {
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
  modelLabel.textContent = electronCount === 1 ? "hydrogenic real orbital" : "two-electron independent pair";
  viewTitle.textContent = electronCount === 1 ? `${n}${orbitalLetter(l)} m=${m}` : `2e ${n}${orbitalLetter(l)} pair`;
  formulaStrip.textContent =
    electronCount === 1
      ? "psi_nlm(r,theta,phi) = R_nl(r) Y_lm(theta,phi)"
      : "Psi(r1,r2) = psi(r1)psi(r2) chi_singlet; rho(r) = 2|psi(r)|^2";
  metrics.innerHTML = [
    metric(orbital.quantum_numbers.radial_nodes, "radial nodes"),
    metric(orbital.quantum_numbers.angular_nodes, "angular nodes"),
    metric(electronCount, "electrons"),
    metric(zEff.toFixed(2), "Zeff"),
  ].join("");
  plotTitleA.textContent = "Radial function";
  plotTitleB.textContent = "Angular function";
  formulaA.textContent =
    "R_nl(r) = N exp(-rho/2) rho^l L_{n-l-1}^{2l+1}(rho), rho = 2 Z_eff r / n";
  formulaB.textContent =
    m < 0
      ? "Y_lm^real(theta,phi) = sqrt(2) N P_l^|m|(cos theta) sin(|m| phi)"
      : m > 0
        ? "Y_lm^real(theta,phi) = sqrt(2) N P_l^m(cos theta) cos(m phi)"
        : "Y_l0(theta) = N P_l(cos theta)";
  drawLinePlot({
    ctx: plotACtx,
    canvas: plotA,
    xs: radial.map((point) => point.r),
    ys: radial.map((point) => point.radial),
    color: "#007d7b",
    xLabel: "r / a0",
    yLabel: "R_nl(r)",
  });
  drawAngularPlot(l, m);
  drawScene();
}

async function refreshLcao() {
  const distance = Number(controls.lcaoDistance.value);
  const ca = Number(controls.lcaoCa.value);
  const cb = Number(controls.lcaoCb.value);
  const zeta = Number(controls.lcaoZeta.value);
  const threshold = Number(controls.lcaoThreshold.value);
  const payload = await getJson(
    `/api/lcao?distance=${distance}&ca=${ca}&cb=${cb}&zeta=${zeta}&threshold=${threshold}&grid_size=${controls.gridSize.value}`,
  );
  state.points = payload.points;
  state.extent = payload.extent;
  state.electronCount = 1;
  modelLabel.textContent = "two-center 1s LCAO";
  viewTitle.textContent = ca * cb >= 0 ? "Bonding mix" : "Antibonding mix";
  formulaStrip.textContent = "psi = c_A chi_A + c_B chi_B";
  metrics.innerHTML = [
    metric(distance.toFixed(2), "distance"),
    metric(ca.toFixed(2), "cA"),
    metric(cb.toFixed(2), "cB"),
    metric(payload.points.length, "samples"),
  ].join("");
  plotTitleA.textContent = "LCAO coefficients";
  plotTitleB.textContent = "Nodal cue";
  formulaA.textContent = "psi = c_A chi_A + c_B chi_B";
  formulaB.textContent = "same sign: bonding combination; opposite sign: node between centers";
  drawBarPlot(plotACtx, plotA, [
    { label: "A", value: ca },
    { label: "B", value: cb },
  ]);
  drawLcaoCue(ca, cb);
  drawScene();
}

async function refreshHuckel() {
  const atoms = Number(controls.huckelAtoms.value);
  const alpha = Number(controls.huckelAlpha.value);
  const beta = Number(controls.huckelBeta.value);
  const payload = await getJson(`/api/huckel?atoms=${atoms}&alpha=${alpha}&beta=${beta}`);
  state.points = [];
  state.electronCount = 1;
  modelLabel.textContent = "simple Huckel pi system";
  viewTitle.textContent = `${atoms}-site pi chain`;
  formulaStrip.textContent = "H = alpha I + beta A; H c_k = E_k c_k";
  metrics.innerHTML = [
    metric(atoms, "p orbitals"),
    metric(payload.homo_index + 1, "HOMO"),
    metric(payload.lumo_index + 1, "LUMO"),
    metric(beta.toFixed(1), "beta"),
  ].join("");
  plotTitleA.textContent = "Energy levels";
  plotTitleB.textContent = "HOMO coefficients";
  formulaA.textContent = "H_ii = alpha, H_ij = beta for adjacent pi centers";
  formulaB.textContent = "HOMO coefficient c_i gives the signed pi amplitude on site i";
  drawEnergyLevels(payload);
  drawCoefficientPlot(payload.eigenvectors[payload.homo_index]);
  drawHuckelScene(payload);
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
    const alpha = Math.min(1, Math.max(0.08, state.opacity * (0.22 + point.amplitude * 0.78)));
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

function drawHuckelScene(payload) {
  resizeCanvas(sceneCanvas, sceneCtx);
  const width = sceneCanvas.width;
  const height = sceneCanvas.height;
  sceneCtx.clearRect(0, 0, width, height);
  const atoms = payload.adjacency.length;
  const spacing = Math.min(86, (width * 0.72) / Math.max(1, atoms - 1));
  const startX = width / 2 - (spacing * (atoms - 1)) / 2;
  const y = height * 0.48;
  sceneCtx.lineWidth = 3;
  sceneCtx.strokeStyle = "#17201d";
  for (let i = 0; i < atoms - 1; i += 1) {
    sceneCtx.beginPath();
    sceneCtx.moveTo(startX + i * spacing, y);
    sceneCtx.lineTo(startX + (i + 1) * spacing, y);
    sceneCtx.stroke();
  }
  const coeffs = payload.eigenvectors[payload.homo_index];
  for (let i = 0; i < atoms; i += 1) {
    const radius = 18 + Math.abs(coeffs[i]) * 34;
    sceneCtx.globalAlpha = 0.84;
    sceneCtx.fillStyle = coeffs[i] >= 0 ? "#007d7b" : "#be3e35";
    sceneCtx.beginPath();
    sceneCtx.arc(startX + i * spacing, y, radius, 0, Math.PI * 2);
    sceneCtx.fill();
    sceneCtx.globalAlpha = 1;
    sceneCtx.fillStyle = "#17201d";
    sceneCtx.fillText(String(i + 1), startX + i * spacing - 4, y + 5);
  }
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
  const scale = Math.min(width, height) * 0.34 / state.extent;
  const perspective = 1.0 / (1.0 + z2 / (state.extent * 3.4));
  return {
    x: width * 0.5 + x1 * scale * perspective,
    y: height * 0.48 - y1 * scale * perspective,
    depth: z2,
    value: point.value,
    amplitude: point.amplitude,
    radius: (1.3 + point.amplitude * 3.6) * perspective,
  };
}

function drawLinePlot({ ctx, canvas, xs, ys, color, xLabel, yLabel }) {
  resizeCanvas(canvas, ctx);
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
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
    const xPos = padLeft + (plotWidth * i) / (ys.length - 1);
    const yPos = height - padBottom - ((y - minY) / Math.max(1e-12, maxY - minY)) * plotHeight;
    if (i === 0) ctx.moveTo(xPos, yPos);
    else ctx.lineTo(xPos, yPos);
  });
  ctx.stroke();
  ctx.fillStyle = "#17201d";
  ctx.font = "12px Georgia";
  ctx.fillText(xLabel, width - padRight - 52, height - 10);
  ctx.save();
  ctx.translate(14, padTop + 80);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(yLabel, 0, 0);
  ctx.restore();
  ctx.fillText(xs[0].toFixed(1), padLeft - 10, height - 10);
  ctx.fillText(xs[xs.length - 1].toFixed(1), width - padRight - 24, height - 10);
}

function drawAngularPlot(l, m) {
  resizeCanvas(plotB, plotBCtx);
  const width = plotB.width;
  const height = plotB.height;
  const cx = width / 2;
  const cy = height / 2;
  const phi = m < 0 ? Math.PI / (2 * Math.abs(m)) : 0;
  const samples = [];
  for (let i = 0; i <= 240; i += 1) {
    const theta = (Math.PI * i) / 240;
    const value = realSphericalHarmonic(l, m, theta, phi);
    samples.push({ theta, value });
  }
  const maxAbs = Math.max(...samples.map((item) => Math.abs(item.value)), 1e-12);
  plotBCtx.clearRect(0, 0, width, height);
  plotBCtx.strokeStyle = "#d9d1c2";
  plotBCtx.beginPath();
  plotBCtx.arc(cx, cy, Math.min(width, height) * 0.36, 0, Math.PI * 2);
  plotBCtx.stroke();
  for (const sign of [1, -1]) {
    let started = false;
    plotBCtx.beginPath();
    samples.forEach((item) => {
      const value = item.value * sign;
      if (value < 0) return;
      const radius = (Math.min(width, height) * 0.38 * value) / maxAbs;
      const x = cx + Math.sin(item.theta) * radius;
      const y = cy - Math.cos(item.theta) * radius;
      if (!started) {
        plotBCtx.moveTo(x, y);
        started = true;
      }
      else plotBCtx.lineTo(x, y);
    });
    plotBCtx.strokeStyle = sign > 0 ? "#007d7b" : "#be3e35";
    plotBCtx.lineWidth = 2;
    plotBCtx.stroke();
  }
  plotBCtx.fillStyle = "#17201d";
  plotBCtx.font = "12px Georgia";
  plotBCtx.fillText("theta: 0..pi", 14, height - 12);
  plotBCtx.fillText(`phi = ${formatAngle(phi)}`, width - 88, height - 12);
}

function drawBarPlot(ctx, canvas, values) {
  resizeCanvas(canvas, ctx);
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  const zero = height / 2;
  ctx.strokeStyle = "#d9d1c2";
  ctx.beginPath();
  ctx.moveTo(16, zero);
  ctx.lineTo(width - 16, zero);
  ctx.stroke();
  values.forEach((item, index) => {
    const x = 56 + index * 86;
    const barHeight = item.value * 42;
    ctx.fillStyle = item.value >= 0 ? "#007d7b" : "#be3e35";
    ctx.fillRect(x, zero - Math.max(0, barHeight), 42, Math.abs(barHeight));
    ctx.fillStyle = "#17201d";
    ctx.fillText(item.label, x + 14, height - 16);
  });
}

function drawLcaoCue(ca, cb) {
  resizeCanvas(plotB, plotBCtx);
  const width = plotB.width;
  const height = plotB.height;
  plotBCtx.clearRect(0, 0, width, height);
  plotBCtx.strokeStyle = "#d9d1c2";
  plotBCtx.beginPath();
  plotBCtx.moveTo(width / 2, 18);
  plotBCtx.lineTo(width / 2, height - 18);
  plotBCtx.stroke();
  plotBCtx.fillStyle = ca * cb >= 0 ? "#007d7b" : "#be3e35";
  plotBCtx.font = "22px Georgia";
  plotBCtx.fillText(ca * cb >= 0 ? "in phase" : "node at center", 24, height / 2);
}

function drawEnergyLevels(payload) {
  resizeCanvas(plotA, plotACtx);
  const width = plotA.width;
  const height = plotA.height;
  plotACtx.clearRect(0, 0, width, height);
  const min = Math.min(...payload.eigenvalues);
  const max = Math.max(...payload.eigenvalues);
  payload.eigenvalues.forEach((energy, index) => {
    const y = height - 22 - ((energy - min) / Math.max(1e-12, max - min)) * (height - 44);
    plotACtx.strokeStyle = index <= payload.homo_index ? "#007d7b" : "#c69522";
    plotACtx.lineWidth = 3;
    plotACtx.beginPath();
    plotACtx.moveTo(42, y);
    plotACtx.lineTo(width - 42, y);
    plotACtx.stroke();
    plotACtx.fillStyle = "#17201d";
    plotACtx.fillText(energy.toFixed(2), width - 78, y - 5);
  });
}

function drawCoefficientPlot(coeffs) {
  drawBarPlot(
    plotBCtx,
    plotB,
    coeffs.map((value, index) => ({ label: String(index + 1), value })),
  );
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
  quantumRule.textContent = `Allowed: n=${n}; l=0..${n - 1}; m_l in {${allowedM}}`;
  return { n, l, m };
}

function factorial(n) {
  let value = 1;
  for (let i = 2; i <= n; i += 1) value *= i;
  return value;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return entities[char];
  });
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

async function getJson(url) {
  const response = await fetch(url);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || response.statusText);
  return payload;
}

function tick() {
  if (controls.autoRotate.checked && !state.dragging && (state.tab === "ao" || state.tab === "lcao")) {
    state.rotationY += 0.004;
    drawScene();
  }
  requestAnimationFrame(tick);
}

window.addEventListener("resize", () => {
  if (state.tab === "huckel") refreshDebounced();
  else drawScene();
});

refresh();
tick();
