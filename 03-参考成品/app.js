/*
 * 咖啡因分子 3D 探索页（参考成品）
 * 零外部依赖：无 CDN、无图片、无字体、无网络请求；原生 Canvas 2D 做 3D 投影。
 * 数据与 ../02-输入素材/data.json 同构同值，修改须同步（tests 深比较校验）。
 * 坐标为教学近似模型（见 MOLECULE.modelNote），不是实验测定数据。
 * 纯逻辑函数可在 Node 中 require 测试（见文件末尾 module.exports 守卫），
 * 浏览器行为仅在存在 document 时启动。
 */
'use strict';

/* ================= 数据（与 data.json 一致） ================= */

const MOLECULE = {
  name: '咖啡因',
  englishName: 'Caffeine',
  systematicName: '1,3,7-三甲基黄嘌呤（1,3,7-trimethylxanthine）',
  formula: 'C8H10N4O2',
  unit: 'angstrom',
  modelNote:
    '教学近似模型：双环骨架按平面理想几何构建，甲基氢按四面体方向放置；坐标为原创教学近似值，不是实验测定数据，不得用于科研定量或医疗判断。',
};

const ELEMENTS = {
  C: {
    name: '碳',
    color: '#3a3f4a',
    textColor: '#ffffff',
    vdwRadius: 1.7,
    atomicMass: 12.011,
  },
  H: {
    name: '氢',
    color: '#f4f4f5',
    textColor: '#27272a',
    vdwRadius: 1.2,
    atomicMass: 1.008,
  },
  N: {
    name: '氮',
    color: '#2563eb',
    textColor: '#ffffff',
    vdwRadius: 1.55,
    atomicMass: 14.007,
  },
  O: {
    name: '氧',
    color: '#dc2626',
    textColor: '#ffffff',
    vdwRadius: 1.52,
    atomicMass: 15.999,
  },
};

const ATOMS = [
  {
    id: 1,
    label: 'N1',
    element: 'N',
    x: -1.912,
    y: 0.7,
    z: 0.0,
    role: '六元环氮，连接甲基 C10',
  },
  {
    id: 2,
    label: 'C2',
    element: 'C',
    x: -1.912,
    y: -0.7,
    z: 0.0,
    role: '六元环羰基碳，连接 O13',
  },
  {
    id: 3,
    label: 'N3',
    element: 'N',
    x: -0.7,
    y: -1.4,
    z: 0.0,
    role: '六元环氮，连接甲基 C11',
  },
  {
    id: 4,
    label: 'C4',
    element: 'C',
    x: 0.512,
    y: -0.7,
    z: 0.0,
    role: '双环共享碳（五元环与六元环稠合边）',
  },
  {
    id: 5,
    label: 'C5',
    element: 'C',
    x: 0.512,
    y: 0.7,
    z: 0.0,
    role: '双环共享碳（五元环与六元环稠合边）',
  },
  {
    id: 6,
    label: 'C6',
    element: 'C',
    x: -0.7,
    y: 1.4,
    z: 0.0,
    role: '六元环羰基碳，连接 O14',
  },
  {
    id: 7,
    label: 'N7',
    element: 'N',
    x: 1.843,
    y: 1.133,
    z: 0.0,
    role: '五元环氮，连接甲基 C12',
  },
  {
    id: 8,
    label: 'C8',
    element: 'C',
    x: 2.666,
    y: 0.0,
    z: 0.0,
    role: '五元环碳，连接氢 H15',
  },
  {
    id: 9,
    label: 'N9',
    element: 'N',
    x: 1.843,
    y: -1.133,
    z: 0.0,
    role: '五元环亚胺氮',
  },
  {
    id: 10,
    label: 'C10',
    element: 'C',
    x: -3.185,
    y: 1.435,
    z: 0.0,
    role: 'N1 位甲基碳',
  },
  {
    id: 11,
    label: 'C11',
    element: 'C',
    x: -0.7,
    y: -2.87,
    z: 0.0,
    role: 'N3 位甲基碳',
  },
  {
    id: 12,
    label: 'C12',
    element: 'C',
    x: 2.297,
    y: 2.531,
    z: 0.0,
    role: 'N7 位甲基碳',
  },
  {
    id: 13,
    label: 'O13',
    element: 'O',
    x: -2.978,
    y: -1.315,
    z: 0.0,
    role: 'C2 羰基氧',
  },
  {
    id: 14,
    label: 'O14',
    element: 'O',
    x: -0.7,
    y: 2.63,
    z: 0.0,
    role: 'C6 羰基氧',
  },
  {
    id: 15,
    label: 'H15',
    element: 'H',
    x: 3.756,
    y: 0.0,
    z: 0.0,
    role: 'C8 上的氢',
  },
  {
    id: 16,
    label: 'H16',
    element: 'H',
    x: -3.5,
    y: 1.617,
    z: 1.028,
    role: '甲基 C10 的氢',
  },
  {
    id: 17,
    label: 'H17',
    element: 'H',
    x: -3.055,
    y: 2.387,
    z: -0.514,
    role: '甲基 C10 的氢',
  },
  {
    id: 18,
    label: 'H18',
    element: 'H',
    x: -3.945,
    y: 0.846,
    z: -0.514,
    role: '甲基 C10 的氢',
  },
  {
    id: 19,
    label: 'H19',
    element: 'H',
    x: -0.7,
    y: -3.233,
    z: 1.028,
    role: '甲基 C11 的氢',
  },
  {
    id: 20,
    label: 'H20',
    element: 'H',
    x: -1.59,
    y: -3.233,
    z: -0.514,
    role: '甲基 C11 的氢',
  },
  {
    id: 21,
    label: 'H21',
    element: 'H',
    x: 0.19,
    y: -3.233,
    z: -0.514,
    role: '甲基 C11 的氢',
  },
  {
    id: 22,
    label: 'H22',
    element: 'H',
    x: 2.41,
    y: 2.876,
    z: 1.028,
    role: '甲基 C12 的氢',
  },
  {
    id: 23,
    label: 'H23',
    element: 'H',
    x: 3.256,
    y: 2.601,
    z: -0.514,
    role: '甲基 C12 的氢',
  },
  {
    id: 24,
    label: 'H24',
    element: 'H',
    x: 1.563,
    y: 3.151,
    z: -0.514,
    role: '甲基 C12 的氢',
  },
];

const BONDS = [
  {
    a: 1,
    b: 2,
    order: 1,
  },
  {
    a: 2,
    b: 3,
    order: 1,
  },
  {
    a: 3,
    b: 4,
    order: 1,
  },
  {
    a: 4,
    b: 5,
    order: 2,
  },
  {
    a: 5,
    b: 6,
    order: 1,
  },
  {
    a: 6,
    b: 1,
    order: 1,
  },
  {
    a: 5,
    b: 7,
    order: 1,
  },
  {
    a: 7,
    b: 8,
    order: 1,
  },
  {
    a: 8,
    b: 9,
    order: 2,
  },
  {
    a: 9,
    b: 4,
    order: 1,
  },
  {
    a: 2,
    b: 13,
    order: 2,
  },
  {
    a: 6,
    b: 14,
    order: 2,
  },
  {
    a: 1,
    b: 10,
    order: 1,
  },
  {
    a: 3,
    b: 11,
    order: 1,
  },
  {
    a: 7,
    b: 12,
    order: 1,
  },
  {
    a: 8,
    b: 15,
    order: 1,
  },
  {
    a: 10,
    b: 16,
    order: 1,
  },
  {
    a: 10,
    b: 17,
    order: 1,
  },
  {
    a: 10,
    b: 18,
    order: 1,
  },
  {
    a: 11,
    b: 19,
    order: 1,
  },
  {
    a: 11,
    b: 20,
    order: 1,
  },
  {
    a: 11,
    b: 21,
    order: 1,
  },
  {
    a: 12,
    b: 22,
    order: 1,
  },
  {
    a: 12,
    b: 23,
    order: 1,
  },
  {
    a: 12,
    b: 24,
    order: 1,
  },
];

const MEASUREMENT = {
  unit: 'angstrom',
  symbol: 'Å',
  note: '距离为模型坐标的欧氏距离，保留两位小数显示',
};
const DISPLAY_MODES = ['ball-stick', 'spacefill', 'stick'];
const ZOOM_MIN = 0.45;
const ZOOM_MAX = 2.6;
const CAMERA_DISTANCE = 16; /* 透视投影相机距离（Å） */

/* ================= 纯逻辑（可测） ================= */

function atomById(id, atoms) {
  return (atoms || ATOMS).find((a) => a.id === id) || null;
}

function countByElement(atoms) {
  const counts = {};
  (atoms || ATOMS).forEach((a) => {
    counts[a.element] = (counts[a.element] || 0) + 1;
  });
  return counts;
}

/* Hill 记法：C 在前、H 次之，其余元素按字母序；个数为 1 时省略数字。 */
function molecularFormula(atoms) {
  const counts = countByElement(atoms);
  const order = [];
  if (counts.C) order.push('C');
  if (counts.H) order.push('H');
  Object.keys(counts)
    .filter((e) => e !== 'C' && e !== 'H')
    .sort()
    .forEach((e) => order.push(e));
  return order.map((e) => e + (counts[e] > 1 ? counts[e] : '')).join('');
}

function molarMass(atoms, elements) {
  const els = elements || ELEMENTS;
  return (atoms || ATOMS).reduce((sum, a) => sum + els[a.element].atomicMass, 0);
}

function distance3d(p, q) {
  return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
}

function bondLength(bond, atoms) {
  return distance3d(atomById(bond.a, atoms), atomById(bond.b, atoms));
}

function neighbors(id, bonds, atoms) {
  const out = [];
  (bonds || BONDS).forEach((b) => {
    if (b.a === id) out.push({ atom: atomById(b.b, atoms), order: b.order });
    else if (b.b === id) out.push({ atom: atomById(b.a, atoms), order: b.order });
  });
  return out;
}

function centroid(atoms) {
  const list = atoms || ATOMS;
  const c = list.reduce((s, a) => ({ x: s.x + a.x, y: s.y + a.y, z: s.z + a.z }), { x: 0, y: 0, z: 0 });
  return { x: c.x / list.length, y: c.y / list.length, z: c.z / list.length };
}

/* 先绕 Y 轴（左右拖拽）再绕 X 轴（上下拖拽）旋转；保距。 */
function rotatePoint(p, rx, ry) {
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y2 = p.y * cx - z1 * sx;
  const z2 = p.y * sx + z1 * cx;
  return { x: x1, y: y2, z: z2 };
}

/*
 * 透视投影：z 朝向观察者为正，factor = d/(d-z)，越近越大。
 * view = { rx, ry, scale（像素/Å）, cx, cy }；返回屏幕坐标与缩放因子。
 */
function projectPoint(p, view) {
  const r = rotatePoint(p, view.rx, view.ry);
  const factor = CAMERA_DISTANCE / (CAMERA_DISTANCE - r.z);
  return {
    x: view.cx + r.x * view.scale * factor,
    y: view.cy - r.y * view.scale * factor,
    z: r.z,
    factor,
  };
}

function clampZoom(zoom) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
}

/* 各显示模式下原子球半径（Å）：球棍=范德华×0.32，空间填充=范德华×0.95，棍状=细棍端点。 */
function displayRadius(element, mode) {
  const vdw = ELEMENTS[element].vdwRadius;
  if (mode === 'spacefill') return vdw * 0.95;
  if (mode === 'stick') return element === 'H' ? 0.12 : 0.16;
  return vdw * 0.32;
}

/* 先判断真正覆盖该像素的球面。只在未落入任何球体时扩大触摸热区。 */
function pickNearest(screenAtoms, x, y, tolerance = 14) {
  let hit = null,
    depth = -Infinity,
    fallback = null,
    gap = tolerance;
  for (const s of screenAtoms) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d <= (s.radiusPx || 0)) {
      const surface =
        (s.z ?? 0) +
        (s.depthScale ? Math.sqrt(Math.max(0, s.radiusPx * s.radiusPx - d * d)) / s.depthScale : 0);
      if (surface >= depth) {
        hit = s;
        depth = surface;
      }
    } else if (d <= gap) {
      gap = d;
      fallback = s;
    }
  }
  return hit || fallback;
}

/*
 * 测量选点状态机：pair 为已选原子 id 数组。
 * 点同一原子 → 提示不计入；选满两个后再点 → 以新点重新开始。
 */
function nextMeasureSelection(pair, id) {
  if (pair.length === 1 && pair[0] === id) {
    return { pair: pair.slice(), status: 'same-atom' };
  }
  if (pair.length >= 2) return { pair: [id], status: 'restarted' };
  const next = pair.concat(id);
  return { pair: next, status: next.length === 2 ? 'complete' : 'first' };
}

function formatAngstrom(d) {
  return d.toFixed(2) + ' ' + MEASUREMENT.symbol;
}

/* 数据自洽校验：返回问题字符串数组，空数组表示通过。 */
function validateMolecule(atoms, bonds) {
  const list = atoms || ATOMS;
  const bondList = bonds || BONDS;
  const problems = [];
  const ids = new Set();
  list.forEach((a) => {
    if (ids.has(a.id)) problems.push('重复原子 id: ' + a.id);
    ids.add(a.id);
    if (!Object.hasOwn(ELEMENTS, a.element)) problems.push('未知元素: ' + a.element);
    ['x', 'y', 'z'].forEach((k) => {
      if (!Number.isFinite(a[k])) problems.push('坐标非有限数: ' + a.label + '.' + k);
    });
  });
  const seen = new Set();
  bondList.forEach((b) => {
    if (!ids.has(b.a) || !ids.has(b.b)) problems.push('键引用不存在的原子: ' + b.a + '-' + b.b);
    if (b.a === b.b) problems.push('自键: ' + b.a);
    const key = Math.min(b.a, b.b) + '-' + Math.max(b.a, b.b);
    if (seen.has(key)) problems.push('重复键: ' + key);
    seen.add(key);
    if (b.order !== 1 && b.order !== 2) problems.push('非法键级: ' + key);
  });
  return problems;
}

/* ================= 相机与渲染 ================= */
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const limitPitch = (x) => clamp(x, -1.45, 1.45);
const HOME = { rx: -0.19, ry: -0.22, zoom: 1, panX: 0, panY: 0 };
const ROLL = -0.225;
const TAU = Math.PI * 2;

function buildScene(state, width, height, top = 0, bottom = 0, margin = 15) {
  const center = centroid();
  const view = { ...state, cx: 0, cy: 0, scale: 1 };
  const c = Math.cos(ROLL),
    s = Math.sin(ROLL);
  const points = ATOMS.map((atom) => {
    const p = projectPoint({ x: atom.x - center.x, y: atom.y - center.y, z: atom.z - center.z }, view);
    return {
      atom,
      x: p.x * c + p.y * s,
      y: p.y * c - p.x * s,
      z: p.z,
      factor: p.factor,
      r: displayRadius(atom.element, state.mode) * p.factor,
    };
  });
  const extent = (axis) => [
    Math.min(...points.map((p) => p[axis] - p.r)),
    Math.max(...points.map((p) => p[axis] + p.r)),
  ];
  const [x0, x1] = extent('x'),
    [y0, y1] = extent('y');
  const room = Math.max(1, height - top - bottom);
  // 缩放从当前模式的完整包围盒起算。正对环平面时也保留外沿，侧转时不突跳放大。
  const unit = Math.min(
    Math.max(1, width - 2 * margin) / Math.max(7.9, x1 - x0),
    room / Math.max(state.mode === 'spacefill' ? 8.35 : 6.55, y1 - y0),
  );
  const scale = unit * state.zoom;
  const midX = width / 2 + state.panX * width,
    midY = top + room / 2 + state.panY * room;
  for (const p of points) {
    p.x = midX + scale * (p.x - (x0 + x1) / 2);
    p.y = midY + scale * (p.y - (y0 + y1) / 2);
    p.radiusPx = p.r * scale;
    if (state.mode === 'spacefill') p.depthScale = scale;
  }
  return {
    points,
    byId: new Map(points.map((p) => [p.atom.id, p])),
    scale,
    width,
    height,
    top,
    bottom,
    room,
    labels: state.labels,
  };
}

const materialCache = new Map();
/* 以球面法线求漫反射、软箱高光、蓝色轮廓光和下方反射。只对每种元素计算一次。 */
function material(element) {
  if (materialCache.has(element)) return materialCache.get(element);
  const tile = document.createElement('canvas');
  const n = (tile.width = tile.height = 384);
  const ctx = tile.getContext('2d');
  const bitmap = ctx.createImageData(n, n);
  const [r, g, b] = ELEMENTS[element].color
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  const soft = (x, y, w, h) => Math.exp((-x * x) / (w * w) - (y * y) / (h * h));
  const carbon = element === 'C',
    white = element === 'H';
  for (let j = 0, k = 0; j < n; j++)
    for (let i = 0; i < n; i++, k += 4) {
      const x = (2 * i + 1) / n - 1,
        y = (2 * j + 1) / n - 1;
      const rr = x * x + y * y;
      // 纹理边缘向外延展，球面边界在输出分辨率下用圆形路径抗锯齿。
      if (rr > 1.18) continue;
      const z = Math.sqrt(1 - rr);
      const key = Math.max(0, -0.46 * x - 0.72 * y + 0.52 * z);
      const rim = Math.pow(1 - z, 2.5);
      const back = Math.pow(Math.max(0, 0.88 * x - 0.43 * y + 0.06 * z), 5);
      const bounce = soft(x - 0.12, y - 0.94, 0.67, 0.19);
      const shine =
        (white ? 0.43 : 1) *
        (143 * soft(x + 0.32, y + 0.51, 0.145, 0.085) +
          47 * soft(x + 0.31, y + 0.51, 0.35, 0.24) +
          30 * soft(x + 0.12, y + 0.32, 0.58, 0.42) +
          14 * soft(x - 0.41, y + 0.68, 0.24, 0.14));
      const light = white ? 0.51 + 0.425 * key : carbon ? 0.29 + 0.88 * key : 0.34 + 0.77 * key;
      const fill = 10 * rim + 38 * back + 24 * bounce + (white ? 8 * y : 0);
      const edge = (white ? 38 : 92) * rim + 99 * back + 45 * bounce;
      const p = bitmap.data;
      p[k] = r * light + shine + fill + (carbon ? 9 * key : 0);
      p[k + 1] = g * light + shine + 0.77 * edge + 5;
      p[k + 2] = b * light + shine + edge + (carbon ? 12 : 9);
      p[k + 3] = 255;
    }
  ctx.putImageData(bitmap, 0, 0);
  materialCache.set(element, tile);
  return tile;
}

function circle(ctx, p, r) {
  ctx.beginPath();
  ctx.arc(p.x, p.y, r, 0, TAU);
}
function connector(ctx, a, b) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}
function ring(ctx, p, color, offset = 5, weight = 2) {
  ctx.save();
  ctx.lineWidth = weight;
  ctx.strokeStyle = color;
  circle(ctx, p, p.radiusPx + offset);
  ctx.stroke();
  ctx.restore();
}
function drawRod(ctx, a, b, order, scale, stick, active) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  if (len < 0.01) return;
  const size = (scale * (a.factor + b.factor)) / 2;
  const w = Math.max(1.5, size * (order === 2 ? (stick ? 0.109 : 0.092) : stick ? 0.245 : 0.166));
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(Math.atan2(dy, dx));
  const flip = dx > 0 ? 1 : -1;
  const offsets = order === 2 ? [-size * 0.101, size * 0.101] : [0];
  for (const y of offsets) {
    const g = ctx.createLinearGradient(0, y - w * 0.5 * flip, 0, y + w * 0.5 * flip);
    const palette = active
      ? ['#1c756f', '#7dffdf', '#32c6b3', '#146c68', '#39d6ca']
      : ['#859bb2', '#f6fbff', '#a9bdd2', '#4c5e75', '#8297af'];
    [0, 0.21, 0.48, 0.88, 1].forEach((stop, i) => g.addColorStop(stop, palette[i]));
    ctx.lineWidth = w;
    ctx.strokeStyle = g;
    ctx.lineCap = 'round';
    connector(ctx, { x: 0, y }, { x: len, y });
    // 在球棍交界处增加接触阴影。
    const shadow = ctx.createLinearGradient(0, 0, len, 0);
    shadow.addColorStop(0, '#020919cf');
    shadow.addColorStop(0.5, '#02091900');
    shadow.addColorStop(1, '#020919cf');
    ctx.strokeStyle = shadow;
    connector(ctx, { x: 0, y }, { x: len, y });
  }
  ctx.restore();
}

const AQUA = '#65f8dd',
  ORANGE = '#ffc161';
/* 空间填充的范德华球会相交。取投影圆等效球，求相交圆在屏幕上的椭圆，
 * 用其可见弧和当前球外沿围出被后球遮住的区域。这样转到共面时不会整球跳层。
 * depthScale 把沿视线的深度换算成屏幕单位，拾取和标签也使用相同的表面深度。 */
function intersectSurface(p, q) {
  const r = p.radiusPx,
    b = q.radiusPx;
  const dx = q.x - p.x,
    dy = q.y - p.y,
    dz = (p.z - q.z) * p.depthScale;
  const d = Math.hypot(dx, dy),
    D = Math.hypot(d, dz);
  if (D >= r + b || D + b <= r || D < 1e-8) return null;
  if (D + r <= b) return { hidden: true };
  const k = (r * r - b * b + D * D) / (2 * D);
  if (k >= (r * d) / D) return null;
  const h = Math.sqrt(Math.max(0, r * r - k * k));
  const inner = k <= (-r * d) / D;
  const polar = Math.atan2(dy, dx);
  return {
    inner,
    polar,
    offset: (k * d) / D,
    rx: (h * dz) / D,
    ry: h,
    rim: inner ? Math.PI : Math.acos(clamp((k * D) / (r * d), -1, 1)),
    arc: inner ? Math.PI : Math.acos(clamp((k * dz) / (h * d), -1, 1)),
  };
}

function clipSurface(ctx, p, previous) {
  const seams = [];
  for (const q of previous) {
    const cut = intersectSurface(p, q);
    if (!cut) continue;
    if (cut.hidden) return null;
    const { inner, polar, offset, rx, ry, rim, arc } = cut;
    const shape = new Path2D(),
      edge = new Path2D();
    const matrix = new DOMMatrix().translate(p.x, p.y).rotate((polar * 180) / Math.PI);
    if (!inner) shape.arc(0, 0, p.radiusPx, -rim, rim);
    shape.ellipse(offset, 0, rx, ry, 0, arc, -arc, true);
    edge.ellipse(offset, 0, rx, ry, 0, arc, -arc, true);
    shape.closePath();
    const clip = new Path2D();
    if (!inner)
      clip.rect(p.x - p.radiusPx - 2, p.y - p.radiusPx - 2, p.radiusPx * 2 + 4, p.radiusPx * 2 + 4);
    clip.addPath(shape, matrix);
    ctx.clip(clip, 'evenodd');
    const seam = new Path2D();
    seam.addPath(edge, matrix);
    seams.push(seam);
  }
  return seams;
}

function drawGeometry(ctx, scene, state, focusIds) {
  const { points, byId, scale } = scene;
  const items = points.map((p) => ({ z: p.z, p }));
  if (state.mode !== 'spacefill') {
    for (const bond of BONDS) {
      const a = byId.get(bond.a),
        b = byId.get(bond.b);
      items.push({ z: (a.z + b.z) / 2 - 0.00001, a, b, order: bond.order });
    }
  }
  const focused = (p) => !focusIds.size || focusIds.has(p.atom.id);
  items.sort((a, b) => a.z - b.z);
  const previous = [];
  for (const item of items) {
    ctx.save();
    if (item.p) {
      const { p } = item,
        r = p.radiusPx;
      // 每个球仅投射一次软阴影，避免相邻轮廓叠加产生伪边。
      const shadow = ctx.createRadialGradient(p.x, p.y, r * 0.84, p.x, p.y, r * 1.43);
      shadow.addColorStop(0, '#010713a6');
      shadow.addColorStop(0.44, '#0107133b');
      shadow.addColorStop(1, '#01071300');
      ctx.fillStyle = shadow;
      if (!p.depthScale) ctx.fillRect(p.x - 1.45 * r, p.y - 1.45 * r, 2.9 * r, 2.9 * r);
      let seams;
      if (p.depthScale) {
        seams = clipSurface(ctx, p, previous);
        previous.push(p);
        if (!seams) {
          ctx.restore();
          continue;
        }
      }
      circle(ctx, p, r);
      ctx.clip();
      ctx.drawImage(material(p.atom.element), p.x - r, p.y - r, r * 2, r * 2);
      if (seams) {
        // 在交界处做窄范围接触遮光，不改变球面轮廓。
        for (const seam of seams) {
          ctx.strokeStyle = 'rgba(6,13,28,.026)';
          ctx.lineCap = 'round';
          for (const fraction of [0.33, 0.26, 0.21, 0.16, 0.12, 0.085, 0.056, 0.032, 0.018]) {
            ctx.lineWidth = Math.max(0.8, r * fraction);
            ctx.stroke(seam);
          }
        }
      }
      if (!focused(p)) {
        ctx.fillStyle = '#0d1a2ccc';
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      }
    } else {
      const { a, b, order } = item;
      const active = focusIds.size && focused(a) && focused(b);
      if (focusIds.size && !active) ctx.globalAlpha = 0.17;
      // 端点在投影中始终由自身的球体覆盖，视线平行化学键时不出现穿球的线。
      for (const p of [a, b])
        if (p.z <= item.z) {
          ctx.beginPath();
          ctx.rect(-2, -2, scene.width + 4, scene.height + 4);
          ctx.moveTo(p.x + p.radiusPx, p.y);
          ctx.arc(p.x, p.y, p.radiusPx, 0, TAU);
          ctx.clip('evenodd');
        }
      drawRod(ctx, a, b, order, scale, state.mode === 'stick', active);
    }
    ctx.restore();
  }
}

function measureText(pair) {
  const [a, b] = pair.map((id) => atomById(id));
  if (!a) return '依次选择两个原子';
  if (!b) return '起点 ' + a.label + ' · 请选择终点';
  const bond = neighbors(a.id).find((n) => n.atom.id === b.id);
  return (
    a.label +
    (bond ? (bond.order === 2 ? '=' : '–') : '···') +
    b.label +
    (bond ? ' 键长 ' : ' 间距 ') +
    formatAngstrom(distance3d(a, b))
  );
}

/* 标注最后绘制。距离牌搜索两侧空位，避免压住端点或移出画布。 */
function drawMeasure(ctx, scene, pair) {
  const [a, b] = pair.map((id) => scene.byId.get(id));
  if (!a) return;
  ring(ctx, a, ORANGE, 5, 2.5);
  if (!b) return;
  ring(ctx, b, ORANGE, 5, 2.5);
  ctx.save();
  const mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2;
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy);
  const nx = len < 1 ? 0 : -dy / len,
    ny = len < 1 ? -1 : dx / len;
  const top = scene.top,
    base = scene.height - scene.bottom;
  const text = formatAngstrom(distance3d(a.atom, b.atom));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 14px Consolas,monospace';
  const w = ctx.measureText(text).width + 24;
  let best = Infinity,
    plaque;
  for (const r of [42, 65, 92, 120, 152])
    for (const dir of [-1, 1]) {
      const x = clamp(mx + nx * r * dir, w / 2 + 6, scene.width - w / 2 - 6);
      const y = clamp(my + ny * r * dir, top + 14, base - 14);
      let cost = Math.hypot(x - mx, y - my);
      for (const p of scene.points) {
        const dist = Math.hypot(
          Math.max(0, Math.abs(p.x - x) - w / 2),
          Math.max(0, Math.abs(p.y - y) - 15),
        );
        cost += Math.max(0, p.radiusPx + 6 - dist) * (p === a || p === b ? 50 : 4);
      }
      if (cost < best) {
        best = cost;
        plaque = { x, y };
      }
    }
  // 标有编号时，从字号边缘开始画线，避免穿过端点文字。
  const inset = scene.labels ? Math.min(17, len * 0.21) : 0;
  const start = { x: a.x + (dx / (len || 1)) * inset, y: a.y + (dy / (len || 1)) * inset };
  const end = { x: b.x - (dx / (len || 1)) * inset, y: b.y - (dy / (len || 1)) * inset };
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 3.6;
  ctx.strokeStyle = '#40220f';
  connector(ctx, start, end);
  ctx.lineWidth = 2;
  ctx.strokeStyle = ORANGE;
  connector(ctx, start, end);
  ctx.lineWidth = 1.3;
  connector(ctx, { x: mx, y: my }, plaque);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.roundRect(plaque.x - w / 2, plaque.y - 14, w, 28, 7);
  ctx.fillStyle = '#30241b';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd79a';
  ctx.fillText(text, plaque.x, plaque.y + 1);
  ctx.restore();
}

function paint(ctx, scene, state, hover) {
  const focusIds = new Set(state.group ? GROUPS[state.group].ids : []);
  const marked = new Set([...state.measurePair, state.selectedId, hover]);
  const ordered = scene.points.slice().sort((a, b) => a.z - b.z);
  drawGeometry(ctx, scene, state, focusIds);
  drawMeasure(ctx, scene, state.measurePair);
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  for (const p of ordered) {
    const { id, element, label } = p.atom;
    if (focusIds.has(id)) ring(ctx, p, '#65f8ddad', 3, 1.6);
    if (state.labels && (p.radiusPx >= 9 || marked.has(id)) && (!focusIds.size || focusIds.has(id))) {
      const size = clamp(p.radiusPx * 0.58, 10, 16);
      ctx.font = 'bold ' + size + 'px "Segoe UI",sans-serif';
      const w = ctx.measureText(label).width / 2;
      const covered = p.depthScale
        ? pickNearest(ordered, p.x, p.y, 0) !== p
        : ordered.some((q) => q.z > p.z && Math.hypot(q.x - p.x, q.y - p.y) < q.radiusPx + w * 0.74);
      if (covered && !marked.has(id)) continue;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = element === 'H' ? '#ffffffc0' : '#0c172390';
      ctx.strokeText(label, p.x, p.y);
      ctx.fillStyle = ELEMENTS[element].textColor;
      ctx.fillText(label, p.x, p.y);
    }
  }
  ctx.restore();
  if (state.selectedId && !state.measurePair.includes(state.selectedId))
    ring(ctx, scene.byId.get(state.selectedId), AQUA, 6, 2.5);
  if (hover && hover !== state.selectedId) ring(ctx, scene.byId.get(hover), '#c6fff3', 4, 1.6);
}

function drawAxis(canvas, state, dpr) {
  const ctx = canvas.getContext('2d');
  const n = Math.round(86 * dpr);
  if (canvas.width !== n) canvas.width = canvas.height = n;
  ctx.setTransform(n / 86, 0, 0, n / 86, 0, 0);
  ctx.clearRect(0, 0, 86, 86);
  ctx.translate(43, 43);
  ctx.font = 'bold 11px Arial';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  const axes = [
    ['X', '#fe888f'],
    ['Y', '#69e2be'],
    ['Z', '#78b3ff'],
  ].map(([label, color], i) => {
    const p = rotatePoint({ x: +(i === 0), y: +(i === 1), z: +(i === 2) }, state.rx, state.ry);
    const c = Math.cos(ROLL),
      s = Math.sin(ROLL);
    return { label, color, x: c * p.x - s * p.y, y: -c * p.y - s * p.x, z: p.z };
  });
  for (const p of axes.sort((a, b) => a.z - b.z)) {
    ctx.lineWidth = 1.65;
    ctx.fillStyle = ctx.strokeStyle = p.color;
    const xy = { x: 26 * p.x, y: 26 * p.y };
    connector(ctx, { x: 0, y: 0 }, xy);
    circle(ctx, xy, 2.8);
    ctx.fill();
    const k = Math.hypot(p.x, p.y);
    if (k > 0.12) ctx.fillText(p.label, xy.x + (11 * p.x) / k, xy.y + (11 * p.y) / k);
  }
  circle(ctx, { x: 0, y: 0 }, 3.7);
  ctx.fillStyle = '#a8bfd4';
  ctx.fill();
}

/* ================= 界面图形与结构式 ================= */
const GROUPS = {
  rings: {
    ids: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    text: '六元环与五元环共用 C4 和 C5。在这个教学模型中，九个环原子都在同一平面上。',
  },
  carbonyl: {
    ids: [2, 6, 13, 14],
    text: '两处羰基分别位于 C2 和 C6。两条平行线表示碳氧双键，模型键长均为 1.23 Å。',
  },
  methyl: {
    ids: [10, 11, 12, 16, 17, 18, 19, 20, 21, 22, 23, 24],
    text: '三个甲基分别连在 N1、N3 和 N7 上。旋转模型，观察氢原子伸出环平面的方向。',
  },
};
const ICONS = {
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4.1 2.1c-1.2.8-1.6 1.3-1.6 2.6M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4"/>',
  ball: '<circle cx="6" cy="16.5" r="3.5" fill="currentColor"/><circle cx="14" cy="5" r="2.5"/><circle cx="19" cy="17" r="2.7"/><path d="m8 13 4.5-6m2.5.5 3 7M10 17h6"/>',
  stick: '<path d="M3 16 9 6l6 11 6-10M4 18l5-8m4 8 6-11" stroke-width="2"/>',
  space:
    '<circle cx="15.5" cy="14.5" r="5.5" fill="currentColor"/><path d="M9 18a6 6 0 1 1 3-11m-6 0a6 6 0 0 1 11.5.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M4 10a8 8 0 1 1 .8 6M4 4v6h6"/>',
  play: '<path d="M8 4.7v14.6L19 12Z" fill="currentColor"/>',
  pause: '<path d="M8 6v12m8-12v12" stroke-width="3.3"/>',
  tag: '<path d="m10 3 11 11-7 7L3 10V3Z"/><circle cx="7.6" cy="7.6" r="1.3"/>',
  ruler: '<path d="m3 15 12-12 6 6L9 21ZM7 11l2 2m2-6 2 2m-4 0 1 1m3-5 1 1m-9 7 1 1"/>',
  focus: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  exit: '<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
  drag: '<path d="M3 12h18M12 3v18M9 6l3-3 3 3M6 9l-3 3 3 3m12 0 3-3-3-3M9 18l3 3 3-3"/>',
  wheel: '<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
  cursor: '<path d="m4 3 15 8-6.5 1.5L11 19ZM13 13l7 7"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  ring: '<path d="m3 8 7-4 7 4v8l-7 4-7-4Zm14 0 4-3m-4 11 4 3M6 10v4m4 2 4-2"/>',
  grid: '<rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.3"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.3"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.3"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.3"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',
};
function icon(name) {
  return (
    '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    ICONS[name] +
    '</svg>'
  );
}
function putIcon(el, name) {
  el.querySelector('.ico')?.remove();
  el.insertAdjacentHTML('afterbegin', icon(name));
}
const $ = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const pressed = (el, active) => el.setAttribute('aria-pressed', String(active));
const dot = (symbol) =>
  '<span class="dot" aria-hidden="true" style="--el:' + ELEMENTS[symbol].color + '"></span>';
function renderFacts() {
  $('name').textContent = MOLECULE.name;
  $('english').textContent = MOLECULE.englishName;
  $('systematic').textContent = MOLECULE.systematicName.split('（')[0];
  $('model-note').textContent = MOLECULE.modelNote;
  const formula = molecularFormula();
  $('stat-formula').innerHTML = formula.replace(/\d+/g, '<sub>$&</sub>');
  $('stat-formula').setAttribute('aria-label', '分子式 ' + formula);
  $('stat-mass').textContent = molarMass().toFixed(2);
  $('stat-mass').setAttribute('aria-label', molarMass().toFixed(2) + ' g/mol');
  $('stat-atoms').textContent = ATOMS.length;
  $('stat-bonds').textContent = BONDS.length;
  const counts = countByElement();
  for (const [symbol, el] of Object.entries(ELEMENTS)) {
    const count = counts[symbol];
    document
      .querySelector('.composition')
      .insertAdjacentHTML('beforeend', '<span style="flex:' + count + ';--el:' + el.color + '"></span>');
    $('legend').insertAdjacentHTML(
      'beforeend',
      '<li>' + dot(symbol) + '<b>' + symbol + '</b>' + el.name + '<i>×' + count + '</i></li>',
    );
  }
  for (const a of ATOMS) {
    const btn = document.createElement('button');
    btn.innerHTML = dot(a.element) + a.label;
    btn.dataset.atomId = a.id;
    btn.title = a.label + ' · ' + a.role;
    btn.setAttribute('aria-label', a.label + ' ' + ELEMENTS[a.element].name);
    $('atom-list').append(btn);
  }
}

/* 由同一份连接表画骨架式。每个显式重原子含独立鼠标与键盘命中区域。 */
function renderDiagram() {
  const heavy = ATOMS.filter((a) => a.element !== 'H');
  const pos = new Map(heavy.map((a) => [a.id, { x: 157 + a.x * 26, y: 87 - a.y * 26 }]));
  let lines = '',
    nodes = '';
  for (const { a, b, order } of BONDS) {
    if (!pos.has(a) || !pos.has(b)) continue;
    const p = pos.get(a),
      q = pos.get(b),
      dx = q.x - p.x,
      dy = q.y - p.y,
      len = Math.hypot(dx, dy);
    for (const t of order === 1 ? [0] : [-2.1, 2.1]) {
      const ox = (-dy * t) / len,
        oy = (dx * t) / len;
      lines += '<path d="M' + (p.x + ox) + ' ' + (p.y + oy) + ' l' + dx + ' ' + dy + '"/>';
    }
  }
  for (const a of heavy) {
    const { x, y } = pos.get(a.id);
    const methyl = a.element === 'C' && a.id >= 10;
    const label = methyl ? (a.id === 10 ? 'H₃C' : 'CH₃') : a.element === 'C' ? '' : a.element;
    const off = methyl ? (a.id === 10 ? -10 : 10) : 0;
    const color = a.element === 'N' ? '#79aaff' : a.element === 'O' ? '#ff787f' : '#e2eafa';
    nodes +=
      '<g role="button" tabindex="0" data-node="' +
      a.id +
      '" aria-label="' +
      a.label +
      ' ' +
      a.role +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ')"><title>' +
      a.label +
      ' · ' +
      a.role +
      '</title>' +
      '<rect x="' +
      (off - (methyl ? 19 : 11)) +
      '" y="-11" width="' +
      (methyl ? 38 : 22) +
      '" height="22" rx="6" fill="transparent"/>' +
      (label
        ? '<rect fill="#0c1421" x="' +
          (off - (methyl ? 15 : 7)) +
          '" y="-7.5" width="' +
          (methyl ? 30 : 14) +
          '" height="15" rx="4"/>'
        : '') +
      '<rect class="glow" fill="#39ddc635" stroke="#69ebd5" x="' +
      (off - (methyl ? 18 : 10)) +
      '" y="-10" width="' +
      (methyl ? 36 : 20) +
      '" height="20" rx="9"/>' +
      '<text fill="' +
      color +
      '" x="' +
      off +
      '" y="5.1" font-size="15" font-weight="600" text-anchor="middle">' +
      label +
      '</text></g>';
  }
  $('diagram').innerHTML =
    '<svg viewBox="0 0 300 181" role="group" aria-label="咖啡因二维结构式，点击原子定位"><g fill="none" stroke="#bfd0e2" stroke-width="2" stroke-linecap="round">' +
    lines +
    '</g>' +
    nodes +
    '</svg>';
}
function showDetails(atom) {
  const ns = neighbors(atom.id),
    el = ELEMENTS[atom.element];
  const list = ns
    .map(
      (n) =>
        '<button data-neighbor="' +
        n.atom.id +
        '" aria-label="' +
        n.atom.label +
        (n.order === 2 ? ' 双键' : ' 单键') +
        '" title="' +
        (n.order === 2 ? '双键' : '单键') +
        ' · ' +
        formatAngstrom(distance3d(atom, n.atom)) +
        '">' +
        (n.order === 2 ? '=' : '–') +
        n.atom.label +
        '</button>',
    )
    .join('');
  $('atom-info').innerHTML =
    '<strong>' +
    atom.label +
    ' · ' +
    el.name +
    '</strong>' +
    atom.role +
    '<div class="neighbors">连接数 ' +
    ns.length +
    list +
    '</div><p class="coords">XYZ (' +
    [atom.x, atom.y, atom.z].map((v) => v.toFixed(3)).join(', ') +
    ') Å</p>';
  return (
    atom.label +
    '，' +
    el.name +
    '，' +
    atom.role +
    '。连接数 ' +
    ns.length +
    '，相连原子 ' +
    ns.map((n) => n.atom.label + (n.order === 2 ? ' 双键' : '')).join('、')
  );
}

/* ================= 浏览器交互 ================= */
function initApp() {
  const problems = validateMolecule();
  if (problems.length) {
    $('live').className = '';
    $('live').textContent = '模型数据无效，无法加载。' + problems.join('、');
    return;
  }
  const canvas = $('stage'),
    ctx = canvas.getContext('2d');
  const viewer = document.querySelector('.viewer');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    ...HOME,
    mode: 'ball-stick',
    labels: false,
    autoRotate: !reduce.matches,
    selectedId: null,
    group: null,
    measureMode: false,
    measurePair: [],
    focus: false,
  };
  const pointers = new Map();
  let scene,
    width,
    height,
    dpr,
    pads,
    hover = null,
    noticeTimer,
    pinch = null;
  let frame = 0,
    last = 0;
  all('[data-icon]').forEach((el) => putIcon(el, el.dataset.icon));
  renderFacts();
  renderDiagram();
  const atomButtons = all('[data-atom-id]'),
    nodes = all('[data-node]');
  const measureBtn = $('toggle-measure'),
    rotateBtn = $('toggle-rotate'),
    labelBtn = $('toggle-labels');

  function announce(str) {
    $('live').textContent = str;
  }
  function notify(str, voice = str) {
    clearTimeout(noticeTimer);
    $('hint').hidden = true;
    $('feedback').textContent = str;
    $('feedback').hidden = false;
    announce(voice);
    noticeTimer = setTimeout(() => {
      $('feedback').hidden = true;
      $('hint').hidden = false;
    }, 3300);
  }
  function fit() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = window.devicePixelRatio || 1;
    const w = Math.round(width * dpr),
      h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    const header = document.querySelector('.view-head').getBoundingClientRect();
    const dock = document.querySelector('.dock').getBoundingClientRect();
    const small = width < 700;
    pads = [
      header.bottom - rect.top + (small ? 14 : 10),
      rect.bottom - dock.top + (small ? 16 : 18),
      matchMedia('(max-width:700px)').matches ? 17 : Math.min(width * 0.122, 92),
    ];
    draw();
  }
  function draw() {
    if (!width) return;
    scene = buildScene(state, width, height, ...pads);
    ctx.clearRect(0, 0, width, height);
    paint(ctx, scene, state, hover);
    drawAxis($('axis'), state, dpr);
  }
  function syncHighlights() {
    const group = state.group ? GROUPS[state.group].ids : [];
    const hot = (id) => id === hover || group.includes(id);
    for (const btn of atomButtons) {
      const id = Number(btn.dataset.atomId);
      pressed(btn, id === state.selectedId);
      btn.classList.toggle('in-pair', state.measurePair.includes(id));
      btn.classList.toggle('hot', hot(id));
    }
    const toHeavy = (id) => {
      if (!id) return null;
      const a = atomById(id);
      return a.element === 'H' ? neighbors(id)[0].atom.id : id;
    };
    const ids = new Set([state.selectedId, hover, ...state.measurePair].map(toHeavy));
    for (const node of nodes) {
      const id = Number(node.dataset.node);
      node.classList.toggle('hot', ids.has(id) || group.includes(id));
      pressed(node, toHeavy(state.selectedId) === id);
    }
  }
  function syncPanel() {
    const a = atomById(state.selectedId);
    document.querySelector('.structure').classList.toggle('selected', !!a);
    $('topics').hidden = $('insight').hidden = !!a;
    $('atom-info').hidden = !a;
    $('clear-selection').hidden = !a && !state.group;
    $('structure-hint').hidden = !!a || !!state.group;
    $('structure-heading').lastChild.textContent = a ? '原子详情' : '结构解析';
    all('[data-group]').forEach((btn) => pressed(btn, btn.dataset.group === state.group));
    $('insight').textContent = state.group
      ? GROUPS[state.group].text
      : '两个环共用 C4 和 C5。点击结构式中的原子，在三维模型中找到它。';
    if (!a) $('atom-info').replaceChildren();
    const voice = a ? showDetails(a) : '';
    $('index-hint').textContent = state.measureMode ? '选择原子测距' : '按模型编号排列';
    const short = a ? a.label + ' · ' + a.role : '点选原子，查看下方详情';
    $('mobile-state').textContent = state.measureMode ? $('measure-readout').textContent : short;
    $('mobile-result').textContent = state.measureMode
      ? $('measure-readout').textContent
      : a
        ? short
        : '选择编号，查看原子信息';
    syncHighlights();
    return voice;
  }
  function syncMeasure(duplicate = false) {
    const was = $('measure-box').offsetHeight;
    pressed(measureBtn, state.measureMode);
    canvas.classList.toggle('measuring', state.measureMode);
    $('measure-box').hidden = !state.measureMode;
    $('measure-readout').textContent = state.measureMode
      ? duplicate
        ? '不能与自己测距，请选另一原子'
        : measureText(state.measurePair)
      : '';
    if (was !== $('measure-box').offsetHeight) fit();
  }
  function spin(on) {
    state.autoRotate = on;
    pressed(rotateBtn, on);
    putIcon(rotateBtn, on ? 'pause' : 'play');
    rotateBtn.title = on ? '暂停自动旋转' : '开始自动旋转';
    schedule();
  }
  function schedule() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (state.autoRotate && !document.hidden && !pointers.size && !$('guide').open)
      frame = requestAnimationFrame(tick);
  }
  function tick(t) {
    if (!last) last = t;
    if (t - last >= 1000 / 45) {
      const dt = Math.min(0.06, (t - last) / 1000);
      // 转到侧面时略加速，延长可清楚观察双环的时间。
      state.ry = (state.ry + dt * (0.116 + 0.21 * Math.sin(state.ry) ** 2)) % TAU;
      last = t;
      draw();
      if (cursor) {
        const id = hitAt(cursor);
        if (id !== hover) updateHover(id, cursor);
      }
    }
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    if (state.autoRotate) spin(false);
  }
  function clearSelection() {
    state.selectedId = state.group = null;
    state.measurePair = [];
    updateHover(null);
    syncMeasure();
    syncPanel();
    draw();
  }
  function select(id) {
    stop();
    state.group = null;
    state.selectedId = id;
    const a = atomById(id);
    let duplicate = false;
    if (state.measureMode) {
      const result = nextMeasureSelection(state.measurePair, id);
      state.measurePair = result.pair;
      duplicate = result.status === 'same-atom';
    }
    syncMeasure(duplicate);
    const voice = syncPanel();
    if (state.measureMode) {
      const msg = $('measure-readout').textContent;
      notify(
        duplicate
          ? '已保留起点 ' + a.label
          : state.measurePair.length === 2
            ? '再选一个原子开始下一次测量'
            : '可从模型或原子索引选择终点',
        msg + '。' + voice,
      );
    } else notify(a.label + ' · ' + ELEMENTS[a.element].name + '  /  ' + a.role, voice);
    // 高倍率下用索引选择时，将画外的目标平移回观察区。
    const p = scene.byId.get(id);
    if (p.x < 10 || p.x > width - 10 || p.y < scene.top - 18 || p.y > height - scene.bottom + 18) {
      pan(width / 2 - p.x, scene.top + scene.room / 2 - p.y);
    }
    draw();
  }
  function measurement(on) {
    if (on) stop();
    state.measureMode = on;
    clearSelection();
    notify(on ? '测距已开启，选择两个原子' : '已退出测距');
  }
  function focus(on) {
    state.focus = on;
    document.body.classList.toggle('focus', on);
    pressed($('focus'), on);
    putIcon($('focus'), on ? 'exit' : 'focus');
    $('focus').title = on ? '退出专注视图 (Esc)' : '专注视图';
    fit();
    notify(on ? '专注视图 · 再按一次按钮或 Esc 退出' : '已恢复信息面板');
  }
  function reset() {
    stop();
    Object.assign(state, HOME);
    lastTap = null;
    viewer.classList.remove('enlarged');
    $('zoom-level').textContent = '100%';
    clearSelection();
    notify('视角已重置，已清除选点');
  }
  function pan(dx, dy) {
    const limit = Math.min(0.46, Math.max(0, (state.zoom - 1) / 2 + 0.1));
    state.panX = clamp(state.panX + dx / width, -limit, limit);
    state.panY = clamp(state.panY + dy / scene.room, -limit, limit);
  }
  function zoom(value) {
    const previous = state.zoom;
    state.zoom = clampZoom(value);
    viewer.classList.toggle('enlarged', state.zoom > 1);
    const factor = state.zoom / previous;
    state.panX *= factor;
    state.panY *= factor;
    if (state.zoom <= 1) state.panX = state.panY = 0;
    else pan(0, 0);
    const level = Math.round(state.zoom * 100) + '%';
    $('zoom-level').textContent = level;
    announce('当前缩放 ' + level);
    draw();
  }
  function rotate(dx, dy) {
    state.ry = (state.ry + dx) % TAU;
    state.rx = limitPitch(state.rx + dy);
    draw();
  }
  function changeGroup(key) {
    stop();
    if (state.measureMode) {
      state.measureMode = false;
      clearSelection();
      syncMeasure();
    }
    state.group = state.group === key ? null : key;
    state.selectedId = null;
    syncPanel();
    draw();
    notify(
      state.group
        ? document.querySelector('[data-group="' + key + '"]').textContent + '已高亮'
        : '已恢复完整结构',
      $('insight').textContent,
    );
  }
  for (const btn of all('[data-mode]'))
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      all('[data-mode]').forEach((el) => pressed(el, el === btn));
      announce('已切换到' + btn.textContent);
      draw();
    });
  for (const btn of all('[data-group]'))
    btn.addEventListener('click', () => changeGroup(btn.dataset.group));
  for (const btn of all('[data-pair]'))
    btn.addEventListener('click', () => {
      stop();
      clearSelection();
      for (const id of btn.dataset.pair.split(',').map(Number)) select(id);
    });
  for (const el of [...atomButtons, ...nodes]) {
    const id = Number(el.dataset.atomId || el.dataset.node);
    el.addEventListener('click', () => select(id));
    if (el.dataset.node)
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select(id);
        }
      });
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') updateHover(id);
    });
    el.addEventListener('pointerleave', () => updateHover(null));
  }
  $('atom-info').addEventListener('click', (e) => {
    const node = e.target.closest('[data-neighbor]');
    if (!node) return;
    const old = state.selectedId;
    select(+node.dataset.neighbor);
    if (!e.detail) document.querySelector('[data-neighbor="' + old + '"]')?.focus();
  });
  $('clear-selection').onclick = () => {
    clearSelection();
    notify('已清除选择');
  };
  $('clear-measure').onclick = () => {
    clearSelection();
    notify('已清除测量选点');
  };
  $('zoom-in').onclick = () => zoom(state.zoom * 1.2);
  $('zoom-out').onclick = () => zoom(state.zoom / 1.2);
  $('reset-view').onclick = reset;
  $('focus').onclick = () => focus(!state.focus);
  measureBtn.onclick = () => measurement(!state.measureMode);
  labelBtn.onclick = () => {
    state.labels = !state.labels;
    pressed(labelBtn, state.labels);
    announce(state.labels ? '已显示原子标签' : '已隐藏原子标签');
    draw();
  };
  rotateBtn.onclick = () => {
    spin(!state.autoRotate);
    announce(state.autoRotate ? '自动旋转已开启' : '自动旋转已暂停');
  };
  for (const key of ['help', 'about'])
    $(key).onclick = () => {
      $('guide-content').hidden = key !== 'help';
      $('about-content').hidden = key !== 'about';
      $('guide').setAttribute('aria-labelledby', key === 'help' ? 'guide-title' : 'about-title');
      $('guide').showModal();
      schedule();
    };
  $('guide').addEventListener('close', schedule);
  $('guide').addEventListener('click', (e) => {
    if (e.target === $('guide')) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        e.target.close();
    }
  });

  /* 拖拽按最大位移而非事件次数判定。双指抬起后不把剩下的一指误判为点击。 */
  let cursor = null,
    lastTap = null;
  function updateHover(id, pos) {
    cursor = pos || null;
    const tip = $('tooltip');
    tip.hidden = !id || !pos;
    canvas.classList.toggle('hit', !!id && !!pos);
    if (!tip.hidden) {
      const a = atomById(id);
      tip.textContent = a.label + ' · ' + ELEMENTS[a.element].name;
      tip.style.left = clamp(pos.x + 13, 6, width - tip.offsetWidth - 6) + 'px';
      tip.style.top = clamp(pos.y - 43, 6, height - 38) + 'px';
    }
    if (hover === id) return;
    hover = id;
    syncHighlights();
    draw();
  }
  function local(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function hitAt(p, touch = false) {
    return pickNearest(scene.points, p.x, p.y, touch ? 16 : 10)?.atom.id || null;
  }
  function twoFingers() {
    const [a, b] = pointers.values();
    return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    const p = local(e);
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { ...p, start: p, moved: false, pan: e.shiftKey });
    schedule();
    updateHover(null);
    if (pointers.size === 2) {
      for (const point of pointers.values()) point.moved = true;
      pinch = twoFingers();
      stop();
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e),
      prev = pointers.get(e.pointerId);
    if (!prev) {
      if (!pointers.size && e.pointerType === 'mouse') updateHover(hitAt(p), p);
      return;
    }
    if (!prev.moved && Math.hypot(p.x - prev.start.x, p.y - prev.start.y) < 5) return;
    const dx = p.x - prev.x,
      dy = p.y - prev.y;
    Object.assign(prev, p, { moved: true });
    canvas.classList.add('drag');
    stop();
    lastTap = null;
    if (pointers.size === 2 && pinch) {
      const now = twoFingers();
      pan(now.x - pinch.x, now.y - pinch.y);
      zoom((state.zoom * now.d) / pinch.d);
      pinch = now;
    } else if (prev.pan) {
      pan(dx, dy);
      draw();
    } else rotate(dx * 0.009, dy * 0.009);
  });
  function endPointer(e) {
    const start = pointers.get(e.pointerId);
    if (!start) return;
    pointers.delete(e.pointerId);
    pinch = null;
    if (!pointers.size) canvas.classList.remove('drag');
    schedule();
    const p = local(e);
    if (e.type !== 'pointerup' || start.moved || Math.hypot(p.x - start.x, p.y - start.y) >= 5) return;
    const id = hitAt(p, e.pointerType !== 'mouse');
    if (!id) {
      if (!state.measureMode) clearSelection();
      notify('未点中原子，可用原子索引选择');
      lastTap = null;
      return;
    }
    // 首次双击在第二次抬起时进入测距，测量中的连续点击交给同点拦截。
    if (
      !state.measureMode &&
      lastTap &&
      lastTap.id === id &&
      e.timeStamp - lastTap.time <= 450 &&
      Math.hypot(lastTap.x - p.x, lastTap.y - p.y) < 10
    ) {
      measurement(true);
      lastTap = null;
    } else lastTap = { ...p, id, time: e.timeStamp };
    select(id);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, endPointer);
  canvas.addEventListener('pointerleave', () => updateHover(null));
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      updateHover(null);
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
      zoom(state.zoom * Math.exp(clamp(-e.deltaY * unit * 0.0012, -1, 1)));
    },
    { passive: false },
  );
  canvas.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir) {
      stop();
      if (e.shiftKey) {
        pan(dir[0] * 25, dir[1] * 25);
        draw();
        announce('视图已平移');
      } else {
        rotate(dir[0] * 0.12, dir[1] * 0.12);
        announce('已旋转视图');
      }
    } else if (e.key === '+' || e.key === '=') zoom(state.zoom * 1.2);
    else if (e.key === '-' || e.key === '−') zoom(state.zoom / 1.2);
    else if (e.key === '0') reset();
    else return;
    e.preventDefault();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('guide').open) return;
    if (state.focus) focus(false);
    else if (state.measureMode) measurement(false);
    else clearSelection();
  });
  document.addEventListener('visibilitychange', schedule);
  reduce.addEventListener('change', () => {
    if (reduce.matches) stop();
  });
  window.addEventListener('resize', fit);
  const observer = new ResizeObserver(fit);
  for (const el of [viewer, document.querySelector('.view-head'), document.querySelector('.dock')])
    observer.observe(el);
  $('export').onclick = () => {
    const out = document.createElement('canvas');
    // 保留当前画布宽高比，PNG 长边至少 2048 像素。原场景按输出密度重绘。
    const ratio = Math.max(2048 / Math.max(width, height), 1);
    out.width = Math.round(width * ratio);
    out.height = Math.round(height * ratio);
    const g = out.getContext('2d');
    g.scale(ratio, ratio);
    g.imageSmoothingQuality = 'high';
    const bg = g.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.hypot(width, height) * 0.52,
    );
    bg.addColorStop(0, '#1b3148');
    bg.addColorStop(1, '#0a111d');
    g.fillStyle = bg;
    g.fillRect(0, 0, width, height);
    paint(g, scene, state, null);
    const size = clamp(width / 28, 14, 32),
      margin = width * 0.043;
    function caption(y, str, sz, color, align = 'left') {
      g.font = '600 ' + sz + 'px "Microsoft YaHei",sans-serif';
      g.fillStyle = color;
      g.textAlign = align;
      g.lineWidth = 4;
      g.strokeStyle = '#0a111d';
      g.lineJoin = 'round';
      const x = align === 'left' ? margin : width - margin;
      g.strokeText(str, x, y, width - 2 * margin);
      g.fillText(str, x, y, width - 2 * margin);
    }
    caption(size * 1.85, MOLECULE.name + '  ' + MOLECULE.englishName, size, '#eef5ff');
    caption(
      size * 1.85,
      molecularFormula().replace(/\d/g, (n) => '₀₁₂₃₄₅₆₇₈₉'[+n]),
      size * 0.78,
      AQUA,
      'right',
    );
    const note = state.measurePair.length
      ? measureText(state.measurePair)
      : state.selectedId
        ? atomById(state.selectedId).label + ' · ' + atomById(state.selectedId).role
        : state.group
          ? document.querySelector('[data-group="' + state.group + '"]').textContent
          : '';
    caption(height - size * 2.2, note, Math.max(12, size * 0.65), state.measureMode ? ORANGE : AQUA);
    caption(
      height - size,
      'MolScope   /   教学近似模型 · 非实验测定数据',
      Math.max(11, size * 0.5),
      '#b0c5dd',
    );
    out.toBlob((blob) => {
      if (!blob) {
        notify('图像生成失败，请缩小窗口后重试');
        return;
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'MolScope-Caffeine.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      notify('PNG 已生成 · ' + out.width + ' × ' + out.height);
    }, 'image/png');
  };
  syncPanel();
  syncMeasure();
  fit();
  spin(state.autoRotate);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    MOLECULE,
    ELEMENTS,
    ATOMS,
    BONDS,
    DISPLAY_MODES,
    MEASUREMENT,
    ZOOM_MIN,
    ZOOM_MAX,
    CAMERA_DISTANCE,
    atomById,
    countByElement,
    molecularFormula,
    molarMass,
    distance3d,
    bondLength,
    neighbors,
    centroid,
    rotatePoint,
    projectPoint,
    clampZoom,
    displayRadius,
    pickNearest,
    nextMeasureSelection,
    formatAngstrom,
    validateMolecule,
    buildScene,
    limitPitch,
    intersectSurface,
  };
}
