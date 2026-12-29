// 用法：node tests/package.test.js。只读检查交付文件，临时服务只监听本机。
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { once } = require('node:events');

const root = path.resolve(__dirname, '..');
const page = '03-参考成品/';
const mime = { 'index.html': 'text/html', 'styles.css': 'text/css', 'app.js': 'text/javascript' };

function read(name) {
  const text = fs.readFileSync(path.join(root, name), 'utf8');
  assert.ok(text.trim(), name + ' 是空文件');
  return text;
}

function checkPackage() {
  const brief = read('01-原始需求.md');
  const rubric = read('04-验收rubric.md');
  for (const file of [
    'README.md',
    'VERIFICATION.md',
    '02-输入素材/设计说明.md',
    '05-素材来源与授权.md',
    'tests/logic.test.js',
  ])
    read(file);
  for (const name of ['overview', 'distance']) {
    const png = fs.readFileSync(path.join(root, 'preview', name + '.png'));
    assert.ok(png.length > 24 && png.readUInt32BE(0) === 0x89504e47, 'PNG 预览无效 ' + name);
  }
  const data = JSON.parse(read('02-输入素材/data.json'));
  assert.equal(data.atoms?.length, 24, 'data.json 应含 24 个原子');
  assert.equal(data.bonds?.length, 25, 'data.json 应含 25 条键');
  const files = new Map(Object.keys(mime).map((name) => [name, read(page + name)]));
  console.log('通过 · 四部分交付文件、运行说明、授权与测试齐全');

  // 只统计条目本身，忽略导语、目录和汇总中的编号。
  const requirements = new Set(Array.from(brief.matchAll(/^[ \t#>*|_~-]*(R\d+)/gm), (m) => m[1]));
  const covered = new Set();
  const rows = new Set();
  for (const line of rubric.split(/\r?\n/)) {
    const id = line.match(/^\s*\|\s*\**([ABC]\d+)\**\s*\|/)?.[1];
    if (!id) continue;
    assert.ok(!rows.has(id), 'rubric 编号重复 ' + id);
    rows.add(id);
    const refs = line.match(/R\d+/g) || [];
    assert.ok(refs.length, 'rubric 缺少对应需求 ' + id);
    for (const ref of refs) {
      assert.ok(requirements.has(ref), id + ' 引用了未定义的 ' + ref);
      covered.add(ref);
    }
  }
  for (const group of 'ABC')
    assert.ok(
      [...rows].some((id) => id.startsWith(group)),
      'rubric 缺少 ' + group + ' 组',
    );
  for (let i = 1; i <= 23; i++) assert.ok(requirements.has('R' + i), '需求缺少 R' + i);
  for (const [group, n] of Object.entries({ A: 9, B: 22, C: 14 })) {
    for (let i = 1; i <= n; i++) assert.ok(rows.has(group + i), 'rubric 缺少 ' + group + i);
  }
  for (const ref of requirements) assert.ok(covered.has(ref), 'rubric 未覆盖 ' + ref);
  console.log('通过 · ' + rows.size + ' 条评分项覆盖 ' + covered.size + ' 项需求');
  return files;
}

// 静态检查常见资源入口。允许页内锚点和内嵌数据，SVG 命名空间不产生请求。
function checkResources(files) {
  const html = files.get('index.html').replace(/<!--[\s\S]*?-->/g, '');
  const resources = new Set();
  function checkLink(name, value) {
    const url = value.trim();
    if (url.startsWith('#') || /^data:/i.test(url)) return;
    const file = url.split(/[?#]/)[0].replace(/^\.\//, '');
    assert.ok(files.has(file), name + ' 引用了非交付资源 ' + url);
    return file;
  }
  for (const m of html.matchAll(
    /<([\w:-]+)\b[^>]*?\s(?:src|href|poster|xlink:href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
  )) {
    const file = checkLink('index.html', m[2] ?? m[3] ?? m[4]);
    if (file) resources.add(m[1].toLowerCase() + '/' + file);
  }
  assert.ok(resources.has('link/styles.css'), 'index.html 未引入 styles.css');
  assert.ok(resources.has('script/app.js'), 'index.html 未引入 app.js');
  for (const [name, text] of files) {
    assert.doesNotMatch(text, /@import\b/i, name + ' 出现样式导入');
    for (const m of text.matchAll(/\burl\(\s*(['"]?)(.*?)\1\s*\)/gi)) checkLink(name, m[2]);
    const source = text.replace(/https?:\/\/www\.w3\.org\/(?:2000\/svg|1999\/xlink)\b/g, '');
    assert.doesNotMatch(
      source,
      /(?:https?|wss?):\/\/|\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import)\s*\(/i,
      name + ' 存在外部地址或动态加载调用',
    );
  }
  console.log('通过 · 本地脚本、样式引用正确，未检出常见外部资源引用');
}

async function checkHttp(files) {
  const server = http.createServer((req, res) => {
    const file = Object.keys(mime).find((name) => req.url === encodeURI('/' + page + name));
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': mime[file] + '; charset=utf-8' });
    fs.createReadStream(path.join(root, page, file))
      .on('error', (err) => res.destroy(err))
      .pipe(res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    for (const [name, expected] of files) {
      const url = new URL(page + name, 'http://127.0.0.1:' + server.address().port);
      const req = http.get(url, { agent: false });
      req.setTimeout(5000, () => req.destroy(new Error('GET 超时 ' + name)));
      const [res] = await once(req, 'response');
      assert.equal(res.statusCode, 200, 'GET 失败 ' + name);
      let actual = '';
      for await (const chunk of res.setEncoding('utf8')) actual += chunk;
      assert.ok(actual === expected, 'HTTP 内容与磁盘文件不一致 ' + name);
    }
    console.log('通过 · 本机 HTTP GET 三文件均为 200，正文与磁盘一致');
  } finally {
    server.close();
  }
}

async function main() {
  const files = checkPackage();
  checkResources(files);
  await checkHttp(files);
}

main().catch((err) => {
  console.error('未通过 · ' + err.message);
  process.exitCode = 1;
});
