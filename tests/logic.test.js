/*
 * 纯逻辑测试：node tests/logic.test.js 直接运行，零依赖（Node 内置 assert）。
 * 覆盖：原子计数/分子式/摩尔质量、键引用与键长、价态、投影与旋转保距、
 * 距离测量、缩放限幅、拾取、测量状态机、显示半径、数据深比较。
 */
'use strict';

const assert = require('node:assert');
const app = require('../03-参考成品/app.js');
const dataJson = require('../02-输入素材/data.json');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log('ok ' + passed + ' - ' + name);
}
const near = (a, b, eps) => Math.abs(a - b) <= (eps || 1e-9);

check('原子计数：共 24 个，8C/10H/4N/2O', () => {
  assert.strictEqual(app.ATOMS.length, 24);
  assert.deepStrictEqual(app.countByElement(), { N: 4, C: 8, O: 2, H: 10 });
});

check('分子式 Hill 记法为 C8H10N4O2', () => {
  assert.strictEqual(app.molecularFormula(), 'C8H10N4O2');
  assert.strictEqual(app.molecularFormula(), app.MOLECULE.formula);
});

check('摩尔质量约 194.19 g/mol', () => {
  assert.ok(near(app.molarMass(), 194.194, 0.001), String(app.molarMass()));
  assert.strictEqual(app.molarMass().toFixed(2), '194.19');
});

check('键引用合法：25 条键、无自键/重复键/悬空引用', () => {
  assert.strictEqual(app.BONDS.length, 25);
  assert.deepStrictEqual(app.validateMolecule(), []);
});

check('键长在合理范围：全部 1.0–1.55 Å', () => {
  app.BONDS.forEach((b) => {
    const d = app.bondLength(b);
    assert.ok(d >= 1.0 && d <= 1.55, b.a + '-' + b.b + ' = ' + d);
  });
});

check('特征键长：C–H≈1.09、C=O≈1.23、环内≈1.40、N–CH3≈1.47', () => {
  const len = (a, b) => app.distance3d(app.atomById(a), app.atomById(b));
  assert.ok(near(len(8, 15), 1.09, 0.01));
  assert.ok(near(len(2, 13), 1.23, 0.01));
  assert.ok(near(len(6, 14), 1.23, 0.01));
  assert.ok(near(len(4, 5), 1.4, 0.01));
  assert.ok(near(len(7, 12), 1.47, 0.01));
});

check('价态自洽：C=4、N=3、O=2、H=1（键级求和）', () => {
  const valence = {};
  app.BONDS.forEach((b) => {
    valence[b.a] = (valence[b.a] || 0) + b.order;
    valence[b.b] = (valence[b.b] || 0) + b.order;
  });
  const expect = { C: 4, N: 3, O: 2, H: 1 };
  app.ATOMS.forEach((a) => assert.strictEqual(valence[a.id], expect[a.element], a.label));
});

check('连接数：甲基碳连 4、羰基氧连 1、N7 连 3 且含甲基 C12', () => {
  assert.strictEqual(app.neighbors(10).length, 4);
  assert.strictEqual(app.neighbors(13).length, 1);
  const n7 = app.neighbors(7);
  assert.strictEqual(n7.length, 3);
  assert.ok(n7.some((n) => n.atom.label === 'C12'));
  assert.ok(app.neighbors(8).some((n) => n.atom.label === 'N9' && n.order === 2));
});

check('甲基氢四面体：H–C–H 夹角约 109.5°', () => {
  const c = app.atomById(11);
  const v = (id) => {
    const a = app.atomById(id);
    return [a.x - c.x, a.y - c.y, a.z - c.z];
  };
  const v1 = v(19);
  const v2 = v(20);
  const dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
  const cos = dot / (Math.hypot(...v1) * Math.hypot(...v2));
  const deg = (Math.acos(cos) * 180) / Math.PI;
  assert.ok(Math.abs(deg - 109.5) < 1.5, String(deg));
});

check('data.json 六个字段与成品内嵌数据深比较一致，包括测量配置', () => {
  assert.deepStrictEqual(app.MOLECULE, dataJson.molecule);
  assert.deepStrictEqual(app.ELEMENTS, dataJson.elements);
  assert.deepStrictEqual(app.ATOMS, dataJson.atoms);
  assert.deepStrictEqual(app.BONDS, dataJson.bonds);
  assert.deepStrictEqual(app.DISPLAY_MODES, dataJson.displayModes);
  assert.deepStrictEqual(app.MEASUREMENT, dataJson.measurement);
  assert.deepStrictEqual(Object.keys(dataJson).sort(), [
    'atoms',
    'bonds',
    'displayModes',
    'elements',
    'measurement',
    'molecule',
  ]);
});

check('旋转保距：任意两原子旋转前后距离不变', () => {
  const a = app.atomById(1);
  const b = app.atomById(8);
  const before = app.distance3d(a, b);
  const after = app.distance3d(app.rotatePoint(a, 0.7, -1.2), app.rotatePoint(b, 0.7, -1.2));
  assert.ok(near(before, after, 1e-9));
});

check('旋转 2π 回到原点、零旋转恒等', () => {
  const p = { x: 1.5, y: -2, z: 0.5 };
  const q = app.rotatePoint(p, Math.PI * 2, Math.PI * 2);
  assert.ok(near(q.x, p.x, 1e-9) && near(q.y, p.y, 1e-9) && near(q.z, p.z, 1e-9));
  assert.deepStrictEqual(app.rotatePoint(p, 0, 0), p);
});

check('投影：原点落在画布中心，y 轴向上', () => {
  const view = { rx: 0, ry: 0, scale: 50, cx: 400, cy: 300 };
  const o = app.projectPoint({ x: 0, y: 0, z: 0 }, view);
  assert.strictEqual(o.x, 400);
  assert.strictEqual(o.y, 300);
  const up = app.projectPoint({ x: 0, y: 1, z: 0 }, view);
  assert.ok(up.y < 300);
  const right = app.projectPoint({ x: 1, y: 0, z: 0 }, view);
  assert.ok(right.x > 400);
});

check('透视：越靠近观察者缩放因子越大', () => {
  const view = { rx: 0, ry: 0, scale: 50, cx: 0, cy: 0 };
  const nearP = app.projectPoint({ x: 1, y: 0, z: 3 }, view);
  const farP = app.projectPoint({ x: 1, y: 0, z: -3 }, view);
  assert.ok(nearP.factor > 1 && farP.factor < 1);
  assert.ok(nearP.x > farP.x);
});

check('距离测量：已知原子对距离与格式化', () => {
  const d = app.distance3d(app.atomById(8), app.atomById(15));
  assert.strictEqual(app.formatAngstrom(d), '1.09 Å');
  assert.strictEqual(app.formatAngstrom(2.3456), '2.35 Å');
  const self = app.distance3d(app.atomById(8), app.atomById(8));
  assert.strictEqual(self, 0);
});

check('缩放限幅：clampZoom 夹在 0.45–2.6', () => {
  assert.strictEqual(app.clampZoom(100), app.ZOOM_MAX);
  assert.strictEqual(app.clampZoom(0.01), app.ZOOM_MIN);
  assert.strictEqual(app.clampZoom(1.3), 1.3);
});

check('显示半径：空间填充 > 球棍 > 棍状，氢最小', () => {
  ['C', 'N', 'O', 'H'].forEach((e) => {
    assert.ok(app.displayRadius(e, 'spacefill') > app.displayRadius(e, 'ball-stick'));
    assert.ok(app.displayRadius(e, 'ball-stick') > app.displayRadius(e, 'stick'));
  });
  assert.ok(app.displayRadius('H', 'ball-stick') < app.displayRadius('C', 'ball-stick'));
});

check('拾取：命中最近原子、容差外返回 null', () => {
  const screen = [
    { atom: { id: 1 }, x: 100, y: 100, radiusPx: 20 },
    { atom: { id: 2 }, x: 160, y: 100, radiusPx: 20 },
  ];
  assert.strictEqual(app.pickNearest(screen, 108, 96, 16).atom.id, 1);
  assert.strictEqual(app.pickNearest(screen, 155, 100, 16).atom.id, 2);
  assert.strictEqual(app.pickNearest(screen, 400, 400, 16), null);
});

check('测量状态机：首选/完成/同原子拒绝/选满重开', () => {
  let r = app.nextMeasureSelection([], 8);
  assert.deepStrictEqual(r, { pair: [8], status: 'first' });
  r = app.nextMeasureSelection(r.pair, 8);
  assert.deepStrictEqual(r, { pair: [8], status: 'same-atom' });
  r = app.nextMeasureSelection(r.pair, 15);
  assert.deepStrictEqual(r, { pair: [8, 15], status: 'complete' });
  r = app.nextMeasureSelection(r.pair, 1);
  assert.deepStrictEqual(r, { pair: [1], status: 'restarted' });
});

check('质心有限且校验能发现坏数据', () => {
  const c = app.centroid();
  assert.ok([c.x, c.y, c.z].every(Number.isFinite));
  const bad = app.validateMolecule(app.ATOMS, [
    { a: 1, b: 999, order: 1 },
    { a: 2, b: 2, order: 3 },
  ]);
  assert.ok(bad.length >= 3, bad.join(';'));
});

check('双键集合恰为 C2=O13、C4=C5、C6=O14、C8=N9，其余 21 条均为单键', () => {
  const doubles = app.BONDS.filter((b) => b.order === 2).map(({ a, b }) => {
    const left = app.atomById(Math.min(a, b));
    const right = app.atomById(Math.max(a, b));
    return left.label + '=' + right.label;
  });
  assert.deepStrictEqual(doubles.sort(), ['C2=O13', 'C4=C5', 'C6=O14', 'C8=N9']);
  assert.strictEqual(app.BONDS.filter((b) => b.order === 1).length, 21);
});

check('三个甲基共 18 个 H–C–H 与 N–C–H 键角均为 109.5° ± 1.5°', () => {
  let checked = 0;
  for (const id of [10, 11, 12]) {
    const c = app.atomById(id);
    const ends = app.neighbors(id).map((n) => n.atom);
    assert.deepStrictEqual(ends.map((a) => a.element).sort(), ['H', 'H', 'H', 'N'], c.label);
    const vectors = ends.map((a) => [a.x - c.x, a.y - c.y, a.z - c.z]);
    for (let i = 0; i < ends.length; i++) {
      for (let j = i + 1; j < ends.length; j++) {
        const u = vectors[i];
        const v = vectors[j];
        const dot = u.reduce((sum, value, k) => sum + value * v[k], 0);
        const deg = (Math.acos(dot / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI;
        const name = [ends[i].label, c.label, ends[j].label].join('–');
        assert.ok(near(deg, 109.5, 1.5), name + ' = ' + deg + '°');
        checked++;
      }
    }
  }
  assert.strictEqual(checked, 18);
});

check('276 对原子旋转保距，未直接成键的 O13···O14 间距为 4.56 Å', () => {
  const atoms = app.ATOMS;
  for (const [rx, ry] of [
    [0.7, -1.2],
    [-0.9, Math.PI / 2],
  ]) {
    const rotated = atoms.map((a) => app.rotatePoint(a, rx, ry));
    let checked = 0;
    for (let i = 0; i < atoms.length; i++) {
      for (let j = i + 1; j < atoms.length; j++) {
        const before = app.distance3d(atoms[i], atoms[j]);
        const after = app.distance3d(rotated[i], rotated[j]);
        assert.ok(Math.abs(before - after) < 1e-9, atoms[i].label + '···' + atoms[j].label);
        checked++;
      }
    }
    assert.strictEqual(checked, 276);
  }
  assert.ok(!app.neighbors(13).some((n) => n.atom.id === 14));
  const d = app.distance3d(app.atomById(13), app.atomById(14));
  assert.strictEqual(app.formatAngstrom(d), '4.56 Å');
});

check('逐项检出重复 id、反向重复键、自键、非法键级、悬空引用、非有限坐标和未知元素', () => {
  // 每次仅引入一种错误，防止某项校验漏报时被其他错误掩盖。
  function invalid(edit, expected) {
    const atoms = app.ATOMS.map((a) => ({ ...a }));
    const bonds = app.BONDS.map((b) => ({ ...b }));
    edit(atoms, bonds);
    const errors = app.validateMolecule(atoms, bonds);
    assert.ok(
      errors.some((e) => expected.test(e)),
      expected + '，实际为 ' + JSON.stringify(errors),
    );
  }
  invalid((atoms) => atoms.push({ ...atoms[0] }), /重复原子/);
  invalid((atoms, bonds) => {
    const { a, b, order } = bonds[0];
    bonds.push({ a: b, b: a, order });
  }, /重复键/);
  invalid((atoms, bonds) => {
    bonds[0].b = bonds[0].a;
  }, /自键/);
  invalid((atoms, bonds) => {
    bonds[0].order = 3;
  }, /非法键级/);
  invalid((atoms, bonds) => {
    bonds[0].b = null;
  }, /不存在|悬空/);
  invalid((atoms, bonds) => {
    bonds[0].a = 999;
  }, /不存在|悬空/);
  for (const [axis, value] of [
    ['x', NaN],
    ['y', Infinity],
    ['z', -Infinity],
  ]) {
    invalid((atoms) => {
      atoms[0][axis] = value;
    }, /坐标/);
  }
  invalid((atoms) => {
    atoms[0].element = 'Xx';
  }, /未知元素/);
});

check('遮挡拾取优先命中 z 较大的前球，即使点击位置更靠近后球中心', () => {
  const front = { atom: { id: 1 }, x: 112, y: 100, z: 2, radiusPx: 20 };
  const back = { atom: { id: 2 }, x: 100, y: 100, z: -2, radiusPx: 20 };
  for (const screen of [
    [back, front],
    [front, back],
  ]) {
    assert.strictEqual(app.pickNearest(screen, 101, 100, 14).atom.id, 1);
    assert.strictEqual(app.pickNearest(screen, 84, 100, 14).atom.id, 2);
  }
});

check('俯仰角限制与三种模式自适应，旋转一周不越出默认观察区', () => {
  assert.strictEqual(app.limitPitch(-9), -1.45);
  assert.strictEqual(app.limitPitch(9), 1.45);
  assert.strictEqual(app.limitPitch(0.4), 0.4);
  const eps = 1e-7;
  for (const mode of app.DISPLAY_MODES) {
    for (const [w, h, top, bottom, margin] of [
      [320, 495, 148, 177, 17],
      [1037, 832, 121, 137, 92],
    ]) {
      for (const rx of [-1.45, -0.19, 0, 1.45]) {
        for (let yaw = 0; yaw < 360; yaw += 10) {
          const state = { rx, ry: (yaw * Math.PI) / 180, mode, zoom: 1, panX: 0, panY: 0 };
          const scene = app.buildScene(state, w, h, top, bottom, margin);
          assert.strictEqual(scene.points.length, 24);
          for (const p of scene.points) {
            const r = p.radiusPx;
            assert.ok(p.x - r >= margin - eps && p.x + r <= w - margin + eps);
            assert.ok(p.y - r >= top - eps && p.y + r <= h - bottom + eps);
          }
        }
      }
    }
  }
});

check('空间填充拾取比较可见球面，对称球交线居中，分离球互不裁切', () => {
  const a = { x: 0, y: 0, z: 1, radiusPx: 8, depthScale: 1 };
  const b = { ...a, x: 10, z: 0 };
  assert.strictEqual(app.pickNearest([a, b], 3, 0), a);
  assert.strictEqual(app.pickNearest([a, b], 7, 0), b);
  const plane = app.intersectSurface(a, { ...b, z: a.z });
  assert.ok(near(plane.offset, 5) && near(plane.rx, 0));
  assert.strictEqual(app.intersectSurface(a, { ...b, x: 20 }), null);
  assert.ok(app.intersectSurface(a, { ...b, x: 0, radiusPx: 15 }).hidden);
});

check('模型编号与角色齐全，格式化采用素材中的 Å，四种元素数量之和为 24', () => {
  assert.strictEqual(app.MEASUREMENT.unit, app.MOLECULE.unit);
  assert.strictEqual(app.MEASUREMENT.symbol, 'Å');
  assert.strictEqual(new Set(app.ATOMS.map((a) => a.label)).size, 24);
  for (const atom of app.ATOMS) {
    assert.strictEqual(atom.label, atom.element + atom.id);
    assert.ok(typeof atom.role === 'string' && atom.role.trim().length > 0);
  }
  assert.strictEqual(
    Object.values(app.countByElement()).reduce((x, y) => x + y, 0),
    24,
  );
});

console.log('\n全部 ' + passed + ' 组测试通过。');
