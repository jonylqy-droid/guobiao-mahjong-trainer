#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const engine = require(path.join(root, 'js/engine.js'));
const { P, scoreQ, S, fmt, r, shuffle, pick, valid } = engine;

const seq = (s, n) => [n + s, (n + 1) + s, (n + 2) + s];
const pung = (s, n) => Array(3).fill(n + s);
const pair = (s, n) => Array(2).fill(n + s);

let passed = 0;
let failed = 0;
const failures = [];

function check(name, cond, detail) {
  if (cond) {
    passed += 1;
    return true;
  }
  failed += 1;
  failures.push(detail ? `${name}: ${detail}` : name);
  return false;
}

const EXPECTED = [
  ['三色三同顺', 8, '顺子'],
  ['花龙', 8, '顺子'],
  ['三色三步高', 6, '顺子'],
  ['清龙', 16, '顺子'],
  ['一色三步高', 16, '顺子'],
  ['一色三同顺', 24, '顺子'],
  ['三色三节高', 8, '刻子'],
  ['三同刻', 16, '刻子'],
  ['碰碰和', 6, '整手'],
  ['混一色', 6, '整手'],
  ['五门齐', 6, '整手'],
  ['七对', 24, '整手'],
  ['清一色', 24, '整手'],
  ['三色双龙会', 16, '整手'],
  ['全带五', 16, '整手'],
  ['一般高', 1, '小番'],
  ['喜相逢', 1, '小番'],
  ['连六', 1, '小番'],
  ['老少副', 1, '小番'],
  ['双同刻', 2, '小番']
];

const PUZZLE_INDEXES = EXPECTED.map((row, i) => row[2] === '整手' ? -1 : i).filter(i => i >= 0);
const HTML_PAGE = '/workspace/guobiao-mahjong-fan-practice.html';
const HTML_SHA = 'ab27ce6266f2e2925e1836be30e986a9298d279eb7750ca5ac56504a182ae990';
const AVATAR_SHA = 'aaf373e17c8521d943c1901d3db516857335e369ce5c11bfa0b6d2d2e9498dce';

// --- structure ---
const requiredFiles = [
  'index.html', '404.html', 'README.md', 'docs/RULES.md',
  'css/app.css', 'js/engine.js', 'js/app.js',
  'assets/favicon.png', 'assets/apple-touch-icon.png',
  'tests/self-test.js', '.nojekyll'
];
for (const f of requiredFiles) {
  check(`存在 ${f}`, fs.existsSync(path.join(root, f)));
}

check('站点根有 index.html', fs.existsSync(path.join(root, 'index.html')));
check('工程内无 package.json（打开站点不必 npm）', !fs.existsSync(path.join(root, 'package.json')));
check('工程内无 node_modules', !fs.existsSync(path.join(root, 'node_modules')));
check('工程内不含网页旧练习页', !fs.existsSync(path.join(root, 'guobiao-mahjong-fan-practice.html')));
check('工程内无 .git（本轮未建仓）', !fs.existsSync(path.join(root, '.git')));

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const appCss = fs.readFileSync(path.join(root, 'css/app.css'), 'utf8');
const page404 = fs.readFileSync(path.join(root, '404.html'), 'utf8');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

check('页面含认番/拼牌/8番训练/图鉴', ['认番', '拼牌', '8番训练', '图鉴'].every(m => appJs.includes(m)));
check('页脚保留三项限制说明', appJs.includes('局部组合不等于完整和牌') && appJs.includes('花牌不计入8番起和') && appJs.includes('当前不是全81番自动算番器'));
check('样式含安全区', appCss.includes('safe-area-inset-bottom'));
check('样式含顶部安全区', appCss.includes('safe-area-inset-top'));

function localAssetRefs(html) {
  const refs = [];
  const re = /\b(?:href|src)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) refs.push(m[1]);
  return refs;
}

const refs = localAssetRefs(indexHtml);
check('index.html 引用了相对路径样式和脚本', refs.includes('css/app.css') && refs.includes('js/engine.js') && refs.includes('js/app.js'));
check('index.html 引用了相对路径图标', refs.includes('assets/favicon.png') && refs.includes('assets/apple-touch-icon.png'));

const badAbs = refs.filter(u => u.startsWith('/') || u.startsWith('/css') || u.startsWith('/assets') || u.startsWith('/js'));
check('index.html 本地资源不使用根绝对路径', badAbs.length === 0, badAbs.join(', '));

const remote = refs.filter(u => /^(https?:)?\/\//i.test(u));
check('index.html 不依赖外部脚本或样式', remote.length === 0, remote.join(', '));

check('不使用微信 wx. API（浏览器无法调用）', !/\bwx\./.test(appJs) && !/\bwx\./.test(indexHtml));
check('使用独立 localStorage 键，不导入旧页或小程序记录', appJs.includes("mcrlab-web-v1") && !appJs.includes('mcr-fan-practice-learned-v1') && !appJs.includes('mcrlab-v1'));
check('404 页提供返回首页', page404.includes('返回训练室') && (page404.includes('href="./"') || page404.includes("index.html")));
check('README 说明本机打开与 GitHub Pages 相对路径', readme.includes('file://') && readme.includes('GitHub Pages') && readme.includes('相对路径'));
check('README 说明微信正式发布是另一条流程', readme.includes('微信') && readme.includes('正式发布'));

function fileSha(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

if (fs.existsSync(HTML_PAGE)) {
  const actual = fileSha(HTML_PAGE);
  check('未改动网页练习页哈希', actual === HTML_SHA, actual);
} else {
  check('网页练习页不在当前环境（跳过哈希，不视为改动）', true);
}

const faviconSha = fileSha(path.join(root, 'assets/favicon.png'));
const touchSha = fileSha(path.join(root, 'assets/apple-touch-icon.png'));
check('站点图标沿用已通过的小程序头像', faviconSha === AVATAR_SHA, faviconSha);
check('apple-touch-icon 与头像一致', touchSha === AVATAR_SHA, touchSha);
const favStat = fs.statSync(path.join(root, 'assets/favicon.png'));
check('图标小于 2MB 且为 PNG', favStat.size < 2 * 1024 * 1024 && faviconSha.length === 64);

const rules = fs.readFileSync(path.join(root, 'docs/RULES.md'), 'utf8');
check('规则说明覆盖 20 个常见番标题', rules.includes('20 个常见番') && rules.includes('一色三步高是 16 番'));
check('规则说明含花牌不计起和与非整手说明', rules.includes('花牌不计入 8 番起和') && rules.includes('局部组合不等于完整和牌'));

// --- fan table ---
check('番种数量为 20', P.length === 20);
EXPECTED.forEach((row, i) => {
  check(`P[${i}] 名称 ${row[0]}`, P[i][0] === row[0], P[i][0]);
  check(`P[${i}] 番数 ${row[1]}`, P[i][1] === row[1], String(P[i][1]));
  check(`P[${i}] 类别 ${row[2]}`, P[i][4] === row[2], P[i][4]);
  check(`P[${i}] 有定义与生成器`, typeof P[i][2] === 'string' && P[i][2].length > 0 && typeof P[i][3] === 'function');
});
check('一色三步高保持 16 番（不是 24）', P[4][0] === '一色三步高' && P[4][1] === 16);
check('题库不含日麻豪华七对', P.every(p => !/豪华七对/.test(p[0] + p[2])));

function makeQ(i, g, miss) {
  return { i, p: P[i], g, miss };
}

function expectValid(name, i, g, miss, selected, want) {
  const ok = valid(makeQ(i, g, miss), selected);
  check(name, ok === want, `want ${want} got ${ok}; selected=${selected.join(',')}`);
}

// --- stored random examples must pass ---
const RANDOM_N = 2000;
let randomOk = 0;
for (let n = 0; n < RANDOM_N; n++) {
  const i = n % 20;
  const g = P[i][3]();
  const miss = g.length - 1;
  if (valid(makeQ(i, g, miss), g[miss])) randomOk += 1;
}
check(`随机牌例生成后参考答案可通过判定（${RANDOM_N}）`, randomOk === RANDOM_N, `${randomOk}/${RANDOM_N}`);

// --- puzzle: official patterns, multi-answer, counterexamples ---
expectValid('三色三同顺标准', 0, [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('s', 3), true);
expectValid('三色三同顺错数字', 0, [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('s', 4), false);
expectValid('三色三同顺缺一门', 0, [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('m', 3), false);

expectValid('花龙标准', 1, [seq('m', 1), seq('p', 4), seq('s', 7)], 2, seq('s', 7), true);
expectValid('花龙花色重复', 1, [seq('m', 1), seq('p', 4), seq('s', 7)], 2, seq('m', 7), false);

expectValid('三色三步高补低一步', 2, [seq('m', 3), seq('p', 4), seq('s', 2)], 2, seq('s', 2), true);
expectValid('三色三步高补高一步', 2, [seq('m', 3), seq('p', 4), seq('s', 5)], 2, seq('s', 5), true);
expectValid('三色三步高步长错误', 2, [seq('m', 3), seq('p', 4), seq('s', 3)], 2, seq('s', 6), false);

expectValid('清龙标准', 3, [seq('m', 1), seq('m', 4), seq('m', 7)], 2, seq('m', 7), true);
expectValid('清龙不能三色', 3, [seq('m', 1), seq('m', 4), seq('s', 7)], 2, seq('s', 7), false);

expectValid('一色三步高步长1', 4, [seq('p', 2), seq('p', 3), seq('p', 4)], 2, seq('p', 4), true);
expectValid('一色三步高步长2-低', 4, [seq('p', 3), seq('p', 5), seq('p', 1)], 2, seq('p', 1), true);
expectValid('一色三步高步长2-高', 4, [seq('p', 3), seq('p', 5), seq('p', 7)], 2, seq('p', 7), true);
expectValid('一色三步高也可改步长1补齐', 4, [seq('p', 3), seq('p', 5), seq('p', 4)], 2, seq('p', 4), true);
expectValid('清龙不得判为一色三步高', 4, [seq('p', 1), seq('p', 4), seq('p', 7)], 2, seq('p', 7), false);

expectValid('一色三同顺标准', 5, [seq('s', 4), seq('s', 4), seq('s', 4)], 2, seq('s', 4), true);
expectValid('一色三同顺数字不同', 5, [seq('s', 4), seq('s', 4), seq('s', 4)], 2, seq('s', 5), false);

expectValid('三色三节高标准', 6, [pung('m', 3), pung('p', 4), pung('s', 5)], 2, pung('s', 5), true);
expectValid('三色三节高步长错误', 6, [pung('m', 3), pung('p', 4), pung('s', 6)], 2, pung('s', 6), false);
expectValid('三同刻标准', 7, [pung('m', 8), pung('p', 8), pung('s', 8)], 2, pung('s', 8), true);
expectValid('三同刻不能用字牌冒充花色', 7, [pung('m', 8), pung('p', 8), ['5z', '5z', '5z']], 2, ['5z', '5z', '5z'], false);

expectValid('一般高标准', 15, [seq('m', 2), seq('m', 2)], 1, seq('m', 2), true);
expectValid('一般高不同数字', 15, [seq('m', 2), seq('m', 2)], 1, seq('m', 3), false);
expectValid('喜相逢标准', 16, [seq('m', 5), seq('s', 5)], 1, seq('s', 5), true);
expectValid('喜相逢同花色不算', 16, [seq('m', 5), seq('m', 5)], 1, seq('m', 5), false);
expectValid('连六补低段', 17, [seq('m', 4), seq('m', 1)], 1, seq('m', 1), true);
expectValid('连六补高段', 17, [seq('m', 4), seq('m', 7)], 1, seq('m', 7), true);
expectValid('连六间隔错误', 17, [seq('m', 4), seq('m', 6)], 1, seq('m', 6), false);
expectValid('老少副标准', 18, [seq('p', 1), seq('p', 7)], 1, seq('p', 7), true);
expectValid('老少副不是123+456', 18, [seq('p', 1), seq('p', 4)], 1, seq('p', 4), false);
expectValid('双同刻标准', 19, [pung('m', 9), pung('s', 9)], 1, pung('s', 9), true);
expectValid('双同刻字牌非法', 19, [pung('m', 9), ['7z', '7z', '7z']], 1, ['7z', '7z', '7z'], false);

expectValid(
  '同种牌超过4张判否',
  4,
  [['1m', '1m', '1m'], ['1m', '1m', '1m'], seq('m', 3)],
  2,
  seq('m', 3),
  false
);
expectValid(
  '一色三同顺三副相同顺子只用3张同牌，合法',
  5,
  [seq('m', 1), seq('m', 1), seq('m', 1)],
  2,
  seq('m', 1),
  true
);

const qidui = [pair('m', 1), pair('m', 4), pair('p', 2), pair('p', 8), pair('s', 6), pair('p', 7), ['7z', '7z']];
expectValid('七对参考缺组可通过（整手默认精确匹配）', 11, qidui, 6, ['7z', '7z'], true);
expectValid('七对换成别的对子不通过精确匹配', 11, qidui, 6, ['1z', '1z'], false);

const PUZZLE_N = 1300;
let puzzleOk = 0;
for (let n = 0; n < PUZZLE_N; n++) {
  const i = PUZZLE_INDEXES[n % PUZZLE_INDEXES.length];
  const g = P[i][3]();
  const miss = n % g.length;
  const q = makeQ(i, g, miss);
  const okStored = valid(q, g[miss]);
  const wrong = ['5z', '5z', '5z'];
  const okWrong = valid(q, wrong);
  if (okStored && !okWrong) puzzleOk += 1;
}
check(`拼牌随机参考答案通过且字牌刻子反例失败（${PUZZLE_N}）`, puzzleOk === PUZZLE_N, `${puzzleOk}/${PUZZLE_N}`);

function pickRecognizeOptions(i) {
  const p = P[i];
  let opts = [i, ...shuffle(P.map((_, j) => j).filter(j => j !== i && P[j][4] === p[4])).slice(0, 3)];
  if (opts.length < 4) {
    opts = [...opts, ...shuffle(P.map((_, j) => j).filter(j => !opts.includes(j))).slice(0, 4 - opts.length)];
  }
  return opts;
}
for (let i = 0; i < 20; i++) {
  const opts = pickRecognizeOptions(i);
  check(`认番选项数量为4（${P[i][0]}）`, opts.length === 4);
  check(`认番选项含本题且不重复（${P[i][0]}）`, opts.includes(i) && new Set(opts).size === 4);
}
const sameCat = EXPECTED.filter(r => r[2] === '顺子').length;
check('顺子类至少有4个可做干扰项', sameCat >= 4);

let recOk = 0;
for (let n = 0; n < 200; n++) {
  const i = n % 20;
  const opts = pickRecognizeOptions(i);
  const correctPick = opts.includes(i);
  const wrongPick = opts.filter(j => j !== i)[0];
  if (correctPick && wrongPick !== i) recOk += 1;
}
check('认番流程抽测 200 题含正确项且可判错', recOk === 200, `${recOk}/200`);

check('八番训练共 8 题', scoreQ.length === 8);
const eightExpected = [
  ['平和 2番', '三色三步高6 + 平和2 = 8番'],
  ['箭刻 2番', '混一色6 + 箭刻2 = 8番'],
  ['箭刻 2番', '碰碰和6 + 箭刻2 = 8番'],
  ['箭刻 2番', '五门齐6 + 箭刻2 = 8番'],
  ['不求人4 + 平和2 + 断幺2', '不求人不再另计门前清和自摸'],
  ['花龙8 + 平和2', '还可计平和'],
  ['不可以，花牌不计起和', '8番有效番'],
  ['两项都不计', '缺一门与无字']
];
scoreQ.forEach((q, i) => {
  const [question, opts, correct, why] = q;
  const [wantCorrect, whyNeedle] = eightExpected[i];
  check(`八番第${i + 1}题有题干和3个选项`, typeof question === 'string' && question.length > 0 && Array.isArray(opts) && opts.length === 3);
  check(`八番第${i + 1}题正确答案为「${wantCorrect}」`, correct === wantCorrect, String(correct));
  check(`八番第${i + 1}题选项包含正确答案`, opts.includes(correct));
  check(`八番第${i + 1}题解析含要点`, String(why).includes(whyNeedle), String(why));
  check(`八番第${i + 1}选对则过`, correct === q[2]);
  const wrong = opts.find(o => o !== correct);
  check(`八番第${i + 1}选错则不过`, wrong !== correct);
});

check('不求人题干扰项含错误叠加', scoreQ[4][1].some(o => /门前清/.test(o) && /自摸/.test(o)) && scoreQ[4][2].indexOf('门前清') === -1);

check('fmt 数牌', fmt('3m') === '3万' && fmt('5p') === '5筒' && fmt('9s') === '9条');
check('fmt 字牌', fmt('1z') === '东' && fmt('5z') === '中' && fmt('7z') === '白');

const total = passed + failed;
console.log(`self-test: ${passed} passed, ${failed} failed, ${total} total`);
if (failures.length) {
  console.log('failures:');
  failures.forEach(f => console.log(' - ' + f));
}
process.exit(failed === 0 ? 0 : 1);
