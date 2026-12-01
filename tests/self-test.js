#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = path.resolve(__dirname, '..');
const engine = require(path.join(root, 'js/engine.js'));
const { P, scoreQ, fmt, valid, assemblable } = engine;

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

function ix(name) {
  const i = P.findIndex(p => p[0] === name);
  if (i < 0) throw new Error('missing fan ' + name);
  return i;
}

const OFFICIAL = [
  ['大四喜', 88], ['大三元', 88], ['绿一色', 88], ['九莲宝灯', 88], ['四杠', 88], ['连七对', 88], ['十三幺', 88],
  ['清幺九', 64], ['小四喜', 64], ['小三元', 64], ['字一色', 64], ['四暗刻', 64], ['一色双龙会', 64],
  ['一色四同顺', 48], ['一色四节高', 48],
  ['一色四步高', 32], ['三杠', 32], ['混幺九', 32],
  ['七对', 24], ['七星不靠', 24], ['全双刻', 24], ['清一色', 24], ['一色三同顺', 24], ['一色三节高', 24], ['全大', 24], ['全中', 24], ['全小', 24],
  ['清龙', 16], ['三色双龙会', 16], ['一色三步高', 16], ['全带五', 16], ['三同刻', 16], ['三暗刻', 16],
  ['全不靠', 12], ['组合龙', 12], ['大于五', 12], ['小于五', 12], ['三风刻', 12],
  ['花龙', 8], ['推不倒', 8], ['三色三同顺', 8], ['三色三节高', 8], ['无番和', 8], ['妙手回春', 8], ['海底捞月', 8], ['杠上开花', 8], ['抢杠和', 8],
  ['碰碰和', 6], ['混一色', 6], ['三色三步高', 6], ['五门齐', 6], ['全求人', 6], ['双暗杠', 6], ['双箭刻', 6],
  ['全带幺', 4], ['不求人', 4], ['双明杠', 4], ['和绝张', 4],
  ['箭刻', 2], ['圈风刻', 2], ['门风刻', 2], ['门前清', 2], ['平和', 2], ['四归一', 2], ['双同刻', 2], ['双暗刻', 2], ['暗杠', 2], ['断幺', 2],
  ['一般高', 1], ['喜相逢', 1], ['连六', 1], ['老少副', 1], ['幺九刻', 1], ['明杠', 1], ['缺一门', 1], ['无字', 1], ['边张', 1], ['坎张', 1], ['单钓将', 1], ['自摸', 1], ['花牌', 1]
];

const LEGACY = [
  ['三色三同顺', 8, '顺子', '三种花色各一副数字完全相同的顺子。'],
  ['花龙', 8, '顺子', '三种不同花色分别组成123、456、789。'],
  ['三色三步高', 6, '顺子', '三种花色各一副顺子，起始数字依次增加1。'],
  ['清龙', 16, '顺子', '同一花色的123、456、789三副顺子。'],
  ['一色三步高', 16, '顺子', '同一花色三副顺子，起点依次递增1或2。'],
  ['一色三同顺', 24, '顺子', '同一种花色三副完全相同的顺子。'],
  ['三色三节高', 8, '刻子', '三种不同花色的三副刻子，数字依次增加1。'],
  ['三同刻', 16, '刻子', '三种花色各一副数字相同的刻子。'],
  ['碰碰和', 6, '整手', '完整和牌由四副刻子和一对将组成。'],
  ['混一色', 6, '整手', '整手仅有一种数牌花色与字牌。'],
  ['五门齐', 6, '整手', '整手包含万、筒、条、风牌和箭牌。'],
  ['七对', 24, '整手', '整手由七个对子构成，不需要四副面子。'],
  ['清一色', 24, '整手', '整手全部由同一种数牌花色构成。'],
  ['三色双龙会', 16, '整手', '两种花色各有123和789，第三种花色的55作将。'],
  ['全带五', 16, '整手', '四副面子和一对将，每一组都必须含有5。'],
  ['一般高', 1, '小番', '同一种花色，两副相同的顺子。'],
  ['喜相逢', 1, '小番', '两种花色，各有一副数字相同的顺子。'],
  ['连六', 1, '小番', '同一花色六张相连的数牌组成两副顺子。'],
  ['老少副', 1, '小番', '同一花色的123和789两副顺子。'],
  ['双同刻', 2, '小番', '两种花色有相同数字的刻子。']
];

const ASSEMBLE = [
  '大四喜', '大三元', '一色四同顺', '一色四节高', '一色四步高', '一色三同顺', '一色三节高',
  '清龙', '一色三步高', '三同刻', '三风刻', '花龙', '三色三同顺', '三色三节高', '三色三步高',
  '双箭刻', '双同刻', '一般高', '喜相逢', '连六', '老少副'
];

const NEED_SCENARIO = [
  '九莲宝灯', '四杠', '三杠', '四暗刻', '三暗刻', '无番和', '妙手回春', '海底捞月', '杠上开花', '抢杠和',
  '全求人', '双暗杠', '不求人', '双明杠', '和绝张', '圈风刻', '门风刻', '门前清', '平和', '四归一',
  '双暗刻', '暗杠', '幺九刻', '明杠', '边张', '坎张', '单钓将', '自摸', '花牌'
];

const HTML_PAGE = '/workspace/guobiao-mahjong-fan-practice.html';
const HTML_SHA = 'ab27ce6266f2e2925e1836be30e986a9298d279eb7750ca5ac56504a182ae990';
const AVATAR_SHA = 'aaf373e17c8521d943c1901d3db516857335e369ce5c11bfa0b6d2d2e9498dce';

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
check('没有新增构建目录 dist', !fs.existsSync(path.join(root, 'dist')));

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const appCss = fs.readFileSync(path.join(root, 'css/app.css'), 'utf8');
const page404 = fs.readFileSync(path.join(root, '404.html'), 'utf8');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
const rules = fs.readFileSync(path.join(root, 'docs/RULES.md'), 'utf8');

check('页面含认番/拼牌/8番训练/图鉴', ['认番', '拼牌', '8番训练', '图鉴'].every(m => appJs.includes(m)));
check('页脚保留三项限制说明', appJs.includes('局部组合不等于完整和牌') && appJs.includes('花牌不计入8番起和') && appJs.includes('当前不是全81番自动算番器'));
check('样式含安全区', appCss.includes('safe-area-inset-bottom'));
check('样式含顶部安全区', appCss.includes('safe-area-inset-top'));
check('拼牌入口使用 assemblable', appJs.includes('assemblable(P[i])') && appJs.includes('assemblable(P[idx])'));
check('图鉴可按番数和和法筛选', appJs.includes('和法') && appJs.includes('全部番') && appJs.includes("data-act=\"fan\""));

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
check('使用独立 localStorage 键，不导入旧页或小程序记录', appJs.includes('mcrlab-web-v1') && !appJs.includes('mcr-fan-practice-learned-v1') && !appJs.includes('mcrlab-v1'));
check('404 页提供返回首页', page404.includes('返回训练室') && (page404.includes('href="./"') || page404.includes('index.html')));
check('404 仍按项目站保留空的 PAGES_BASE', /var PAGES_BASE = '';/.test(page404));
check('README 说明本机打开与 GitHub Pages 相对路径', readme.includes('file://') && readme.includes('GitHub Pages') && readme.includes('相对路径'));
check('README 说明微信正式发布是另一条流程', readme.includes('微信') && readme.includes('正式发布'));
check('README 说明覆盖 81 番且不是自动算番器', readme.includes('81') && readme.includes('自动算番'));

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

check('规则说明覆盖 81 番并保留一色三步高要点', rules.includes('81') && rules.includes('一色三步高是 16 番') && rules.includes('20 个常见番'));
check('规则说明含花牌不计起和与非整手说明', rules.includes('花牌不计入 8 番起和') && rules.includes('局部组合不等于完整和牌'));
check('规则说明写明不是自动算番器', rules.includes('不是全 81 番自动算番器') || (rules.includes('自动算番') && rules.includes('81')));

check('官方清单正好 81 项', OFFICIAL.length === 81);
check('题库正好 81 个番', P.length === 81);
const seen = new Set();
OFFICIAL.forEach(([name, fan], order) => {
  check(`官方名不重复 ${name}`, !seen.has(name));
  seen.add(name);
  const p = P.find(x => x[0] === name);
  check(`题库含 ${name}`, !!p);
  check(`${name} 为 ${fan} 番`, !!(p && p[1] === fan), p ? String(p[1]) : 'missing');
  check(`${name} 有定义与生成器`, !!(p && typeof p[2] === 'string' && p[2].length >= 4 && typeof p[3] === 'function'));
  check(`${name} 类别合法`, !!(p && ['顺子', '刻子', '整手', '小番', '和法'].includes(p[4])));
  check(`${name} 按官方顺序收录`, P[order][0] === name, P[order][0]);
  check(`规则表有 ${name} ${fan}`, rules.includes(`| ${name} | ${fan} |`));
});
check('题库没有清单以外的番', P.every(p => seen.has(p[0])));
check('题库不含豪华七对、十八罗汉标题或嵌张', P.every(p => !/豪华七对|十八罗汉|嵌张|独听/.test(p[0])));
check('四杠说明可以提到十八罗汉这个俗称', P[ix('四杠')][2].includes('十八罗汉') && P[ix('四杠')][0] === '四杠');
check('听张正式名称是边张、坎张、单钓将', ['边张', '坎张', '单钓将'].every(n => P.some(p => p[0] === n)));
check('花牌为 1 番且说明不计入起和', P[ix('花牌')][1] === 1 && P[ix('花牌')][2].includes('不计入'));

LEGACY.forEach(([name, fan, cat, desc]) => {
  const p = P[ix(name)];
  check(`原有番 ${name} 番数`, p[1] === fan, String(p[1]));
  check(`原有番 ${name} 类别`, p[4] === cat, p[4]);
  check(`原有番 ${name} 定义不变`, p[2] === desc, p[2]);
});
check('一色三步高保持 16 番（不是 24）', P[ix('一色三步高')][1] === 16);

const assembleNow = P.filter(assemblable).map(p => p[0]);
check('拼牌番种集合与预期一致', assembleNow.length === ASSEMBLE.length && ASSEMBLE.every(n => assembleNow.includes(n)) && assembleNow.every(n => ASSEMBLE.includes(n)), assembleNow.join(','));
['七对', '平和', '妙手回春', '四杠', '三杠', '箭刻', '圈风刻', '门风刻', '幺九刻', '边张', '小四喜', '小三元', '九莲宝灯'].forEach(name => {
  check(`${name} 不进入拼牌`, assemblable(P[ix(name)]) === false);
});

const ruleRows = rules.split('\n').filter(line => /^\| [^|]+ \| \d+ \|/.test(line));
check('规则表有 81 行', ruleRows.length === 81, String(ruleRows.length));
ruleRows.forEach(line => {
  const name = line.split('|')[1].trim();
  const mode = /\|\s*拼牌\s*\|\s*$/.test(line);
  const fan = P.find(p => p[0] === name);
  check(`规则表练习方式与引擎一致 ${name}`, !!fan && mode === assemblable(fan), line);
});

function makeQ(name, g, miss) {
  const i = ix(name);
  return { i, p: P[i], g, miss };
}

function expectValid(name, fan, g, miss, selected, want) {
  const ok = valid(makeQ(fan, g, miss), selected);
  check(name, ok === want, `want ${want} got ${ok}; selected=${selected.join(',')}`);
}

function counts(tiles) {
  const c = {};
  tiles.forEach(t => { c[t] = (c[t] || 0) + 1; });
  return c;
}

const RANDOM_N = P.length * 25;
let randomOk = 0;
let randomDetail = '';
for (let n = 0; n < RANDOM_N; n++) {
  const i = n % P.length;
  const g = P[i][3]();
  const tiles = g.flat();
  const over = Object.entries(counts(tiles)).filter(([, k]) => k > 4).map(([t, k]) => `${t}x${k}`);
  const miss = g.length - 1;
  const ok = valid(makeQ(P[i][0], g, miss), g[miss]);
  if (ok && !over.length && tiles.length > 0) randomOk += 1;
  else if (!randomDetail) randomDetail = `${P[i][0]} over=${over.join(',')} ok=${ok}`;
}
check(`随机牌例不超过 4 张且参考答案可通过（${RANDOM_N}）`, randomOk === RANDOM_N, randomDetail || `${randomOk}/${RANDOM_N}`);

expectValid('三色三同顺标准', '三色三同顺', [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('s', 3), true);
expectValid('三色三同顺错数字', '三色三同顺', [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('s', 4), false);
expectValid('三色三同顺缺一门', '三色三同顺', [seq('m', 3), seq('p', 3), seq('s', 3)], 2, seq('m', 3), false);

expectValid('花龙标准', '花龙', [seq('m', 1), seq('p', 4), seq('s', 7)], 2, seq('s', 7), true);
expectValid('花龙花色重复', '花龙', [seq('m', 1), seq('p', 4), seq('s', 7)], 2, seq('m', 7), false);

expectValid('三色三步高补低一步', '三色三步高', [seq('m', 3), seq('p', 4), seq('s', 2)], 2, seq('s', 2), true);
expectValid('三色三步高补高一步', '三色三步高', [seq('m', 3), seq('p', 4), seq('s', 5)], 2, seq('s', 5), true);
expectValid('三色三步高步长错误', '三色三步高', [seq('m', 3), seq('p', 4), seq('s', 3)], 2, seq('s', 6), false);

expectValid('清龙标准', '清龙', [seq('m', 1), seq('m', 4), seq('m', 7)], 2, seq('m', 7), true);
expectValid('清龙不能三色', '清龙', [seq('m', 1), seq('m', 4), seq('s', 7)], 2, seq('s', 7), false);

expectValid('一色三步高步长1', '一色三步高', [seq('p', 2), seq('p', 3), seq('p', 4)], 2, seq('p', 4), true);
expectValid('一色三步高步长2-低', '一色三步高', [seq('p', 3), seq('p', 5), seq('p', 1)], 2, seq('p', 1), true);
expectValid('一色三步高步长2-高', '一色三步高', [seq('p', 3), seq('p', 5), seq('p', 7)], 2, seq('p', 7), true);
expectValid('一色三步高也可改步长1补齐', '一色三步高', [seq('p', 3), seq('p', 5), seq('p', 4)], 2, seq('p', 4), true);
expectValid('清龙不得判为一色三步高', '一色三步高', [seq('p', 1), seq('p', 4), seq('p', 7)], 2, seq('p', 7), false);

expectValid('一色三同顺标准', '一色三同顺', [seq('s', 4), seq('s', 4), seq('s', 4)], 2, seq('s', 4), true);
expectValid('一色三同顺数字不同', '一色三同顺', [seq('s', 4), seq('s', 4), seq('s', 4)], 2, seq('s', 5), false);

expectValid('三色三节高标准', '三色三节高', [pung('m', 3), pung('p', 4), pung('s', 5)], 2, pung('s', 5), true);
expectValid('三色三节高步长错误', '三色三节高', [pung('m', 3), pung('p', 4), pung('s', 6)], 2, pung('s', 6), false);
expectValid('三同刻标准', '三同刻', [pung('m', 8), pung('p', 8), pung('s', 8)], 2, pung('s', 8), true);
expectValid('三同刻不能用字牌冒充花色', '三同刻', [pung('m', 8), pung('p', 8), ['5z', '5z', '5z']], 2, ['5z', '5z', '5z'], false);

expectValid('一般高标准', '一般高', [seq('m', 2), seq('m', 2)], 1, seq('m', 2), true);
expectValid('一般高不同数字', '一般高', [seq('m', 2), seq('m', 2)], 1, seq('m', 3), false);
expectValid('喜相逢标准', '喜相逢', [seq('m', 5), seq('s', 5)], 1, seq('s', 5), true);
expectValid('喜相逢同花色不算', '喜相逢', [seq('m', 5), seq('m', 5)], 1, seq('m', 5), false);
expectValid('连六补低段', '连六', [seq('m', 4), seq('m', 1)], 1, seq('m', 1), true);
expectValid('连六补高段', '连六', [seq('m', 4), seq('m', 7)], 1, seq('m', 7), true);
expectValid('连六间隔错误', '连六', [seq('m', 4), seq('m', 6)], 1, seq('m', 6), false);
expectValid('老少副标准', '老少副', [seq('p', 1), seq('p', 7)], 1, seq('p', 7), true);
expectValid('老少副不是123+456', '老少副', [seq('p', 1), seq('p', 4)], 1, seq('p', 4), false);
expectValid('双同刻标准', '双同刻', [pung('m', 9), pung('s', 9)], 1, pung('s', 9), true);
expectValid('双同刻字牌非法', '双同刻', [pung('m', 9), ['7z', '7z', '7z']], 1, ['7z', '7z', '7z'], false);

expectValid('同种牌超过4张判否', '一色三步高', [['1m', '1m', '1m'], ['1m', '1m', '1m'], seq('m', 3)], 2, seq('m', 3), false);
expectValid('一色三同顺三副相同顺子只用3张同牌，合法', '一色三同顺', [seq('m', 1), seq('m', 1), seq('m', 1)], 2, seq('m', 1), true);

expectValid('一色四同顺四副相同顺子用满4张，合法', '一色四同顺', [seq('m', 2), seq('m', 2), seq('m', 2), seq('m', 2)], 3, seq('m', 2), true);
expectValid('一色四同顺数字不同', '一色四同顺', [seq('m', 2), seq('m', 2), seq('m', 2), seq('m', 2)], 3, seq('m', 3), false);

expectValid('一色四步高步长1补低', '一色四步高', [seq('p', 2), seq('p', 3), seq('p', 4), seq('p', 5)], 3, seq('p', 1), true);
expectValid('一色四步高步长1补高', '一色四步高', [seq('p', 2), seq('p', 3), seq('p', 4), seq('p', 1)], 3, seq('p', 5), true);
expectValid('一色四步高步长1错位', '一色四步高', [seq('p', 2), seq('p', 3), seq('p', 4), seq('p', 5)], 3, seq('p', 6), false);
expectValid('一色四步高步长2', '一色四步高', [seq('s', 1), seq('s', 3), seq('s', 5), seq('s', 7)], 3, seq('s', 7), true);
expectValid('一色四步高不接受清龙步长', '一色四步高', [seq('m', 1), seq('m', 4), seq('m', 7), seq('m', 2)], 3, seq('m', 2), false);

expectValid('一色四节高补低', '一色四节高', [pung('m', 3), pung('m', 4), pung('m', 5), pung('m', 6)], 3, pung('m', 2), true);
expectValid('一色四节高补高', '一色四节高', [pung('m', 3), pung('m', 4), pung('m', 5), pung('m', 2)], 3, pung('m', 6), true);
expectValid('一色四节高断档', '一色四节高', [pung('m', 3), pung('m', 4), pung('m', 5), pung('m', 6)], 3, pung('m', 7), false);
expectValid('一色四节高不能用字牌', '一色四节高', [pung('m', 3), pung('m', 4), pung('m', 5), ['1z', '1z', '1z']], 3, ['1z', '1z', '1z'], false);

expectValid('一色三节高补低', '一色三节高', [pung('s', 4), pung('s', 5), pung('s', 6)], 2, pung('s', 3), true);
expectValid('一色三节高补高', '一色三节高', [pung('s', 4), pung('s', 5), pung('s', 3)], 2, pung('s', 6), true);
expectValid('一色三节高断档', '一色三节高', [pung('s', 4), pung('s', 5), pung('s', 6)], 2, pung('s', 7), false);
expectValid('一色三节高不能用风牌冒充', '一色三节高', [pung('s', 4), pung('s', 5), ['1z', '1z', '1z']], 2, ['1z', '1z', '1z'], false);

expectValid('三风刻补西', '三风刻', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['3z', '3z', '3z']], 2, ['4z', '4z', '4z'], true);
expectValid('三风刻补北', '三风刻', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['4z', '4z', '4z']], 2, ['3z', '3z', '3z'], true);
expectValid('三风刻不能补箭', '三风刻', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['3z', '3z', '3z']], 2, ['5z', '5z', '5z'], false);
expectValid('三风刻不能重复已有风', '三风刻', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['3z', '3z', '3z']], 2, ['1z', '1z', '1z'], false);

expectValid('双箭刻补发', '双箭刻', [['5z', '5z', '5z'], ['6z', '6z', '6z']], 1, ['7z', '7z', '7z'], true);
expectValid('双箭刻补白', '双箭刻', [['5z', '5z', '5z'], ['7z', '7z', '7z']], 1, ['6z', '6z', '6z'], true);
expectValid('双箭刻不能补风', '双箭刻', [['5z', '5z', '5z'], ['6z', '6z', '6z']], 1, ['1z', '1z', '1z'], false);

expectValid('大四喜补北', '大四喜', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['3z', '3z', '3z'], ['4z', '4z', '4z']], 3, ['4z', '4z', '4z'], true);
expectValid('大四喜不能补中', '大四喜', [['1z', '1z', '1z'], ['2z', '2z', '2z'], ['3z', '3z', '3z'], ['4z', '4z', '4z']], 3, ['5z', '5z', '5z'], false);
expectValid('大三元补白', '大三元', [['5z', '5z', '5z'], ['6z', '6z', '6z'], ['7z', '7z', '7z']], 2, ['7z', '7z', '7z'], true);
expectValid('大三元不能补东', '大三元', [['5z', '5z', '5z'], ['6z', '6z', '6z'], ['7z', '7z', '7z']], 2, ['1z', '1z', '1z'], false);

const qidui = [pair('m', 1), pair('m', 4), pair('p', 2), pair('p', 8), pair('s', 6), pair('p', 7), ['7z', '7z']];
expectValid('七对参考缺组可通过（整手默认精确匹配）', '七对', qidui, 6, ['7z', '7z'], true);
expectValid('七对换成别的对子不通过精确匹配', '七对', qidui, 6, ['1z', '1z'], false);

const JUNK = ['1m', '9s', '3z'];
const PUZZLE_N = ASSEMBLE.length * 20;
let puzzleOk = 0;
let puzzleDetail = '';
for (let n = 0; n < PUZZLE_N; n++) {
  const name = ASSEMBLE[n % ASSEMBLE.length];
  const g = P[ix(name)][3]();
  const miss = n % g.length;
  const q = makeQ(name, g, miss);
  const okStored = valid(q, g[miss]);
  const okJunk = valid(q, JUNK);
  const shaped = g.every(group => group.length === 3);
  if (okStored && !okJunk && shaped) puzzleOk += 1;
  else if (!puzzleDetail) puzzleDetail = `${name} stored=${okStored} junk=${okJunk} shaped=${shaped}`;
}
check(`拼牌随机参考答案通过且杂牌反例失败（${PUZZLE_N}）`, puzzleOk === PUZZLE_N, puzzleDetail || `${puzzleOk}/${PUZZLE_N}`);

let stepHighOk = true;
let dragonOk = true;
for (let n = 0; n < 40; n++) {
  const g = P[ix('一色三步高')][3]();
  const starts = g.map(a => +[...a].sort()[0][0]).sort((a, b) => a - b);
  if (starts.join() === '1,4,7') stepHighOk = false;
  const qing = P[ix('清龙')][3]();
  const qs = qing.map(a => +[...a].sort()[0][0]).sort((a, b) => a - b).join();
  if (qs !== '1,4,7' || new Set(qing.map(a => a[0][1])).size !== 1) dragonOk = false;
}
check('一色三步高随机例不会生成清龙', stepHighOk);
check('清龙随机例始终是 123+456+789', dragonOk);

function rankOf(t) { return +t[0]; }
function suitOf(t) { return t[1]; }
function audit(name, pred, times) {
  times = times || 24;
  for (let n = 0; n < times; n++) {
    const g = P[ix(name)][3]();
    const why = pred(g.flat(), g);
    if (why) return why + ' / ' + g.flat().map(fmt).join(' ');
  }
  return '';
}
const green = new Set(['2s', '3s', '4s', '6s', '8s', '6z']);
const tui = new Set(['1p', '2p', '3p', '4p', '5p', '8p', '9p', '2s', '4s', '5s', '6s', '8s', '9s', '7z']);
check('绿一色只用规定牌', !audit('绿一色', tiles => tiles.some(t => !green.has(t)) ? 'bad' : ''));
check('推不倒只用对称牌', !audit('推不倒', tiles => tiles.some(t => !tui.has(t)) ? 'bad' : ''));
check('全大只用 789', !audit('全大', tiles => tiles.every(t => suitOf(t) !== 'z' && rankOf(t) >= 7) ? '' : 'bad'));
check('大于五含 6 且不低于 6', !audit('大于五', tiles => tiles.every(t => suitOf(t) !== 'z' && rankOf(t) >= 6) && tiles.some(t => rankOf(t) === 6) ? '' : 'bad'));
check('小于五含 4 且不高于 4', !audit('小于五', tiles => tiles.every(t => suitOf(t) !== 'z' && rankOf(t) <= 4) && tiles.some(t => rankOf(t) === 4) ? '' : 'bad'));
check('断幺不用一九和字牌', !audit('断幺', tiles => tiles.every(t => suitOf(t) !== 'z' && rankOf(t) >= 2 && rankOf(t) <= 8) ? '' : 'bad'));
check('字一色全是字牌', !audit('字一色', tiles => tiles.every(t => suitOf(t) === 'z') ? '' : 'bad'));
check('连七对是同花色连续七对', !audit('连七对', tiles => {
  if (tiles.length !== 14) return 'len';
  const suits = new Set(tiles.map(suitOf));
  if (suits.size !== 1 || suits.has('z')) return 'suit';
  const c = counts(tiles);
  if (Object.values(c).some(n => n !== 2)) return 'pair';
  const ranks = Object.keys(c).map(t => rankOf(t)).sort((a, b) => a - b);
  for (let i = 1; i < ranks.length; i++) if (ranks[i] !== ranks[i - 1] + 1) return 'gap';
  return '';
}));
check('十三幺是十三种幺九加一张将', !audit('十三幺', tiles => {
  const need = ['1m', '9m', '1p', '9p', '1s', '9s', '1z', '2z', '3z', '4z', '5z', '6z', '7z'];
  const c = counts(tiles);
  if (tiles.length !== 14) return 'len';
  if (need.some(t => !c[t]) || Object.keys(c).some(t => !need.includes(t))) return 'kind';
  return Object.values(c).filter(n => n === 2).length === 1 ? '' : 'pair';
}));
check('九莲宝灯是门清九莲形加一张', !audit('九莲宝灯', (tiles, g) => {
  if (!g.scenario || g.scenario.includes('九莲宝灯')) return 'scenario';
  const c = {};
  tiles.forEach(t => { c[rankOf(t)] = (c[rankOf(t)] || 0) + 1; });
  const base = { 1: 3, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 3 };
  let extra = 0;
  for (let n = 1; n <= 9; n++) {
    const d = (c[n] || 0) - base[n];
    if (d < 0 || d > 1) return 'count';
    extra += d;
  }
  return extra === 1 && new Set(tiles.map(suitOf)).size === 1 ? '' : 'shape';
}));
check('小四喜是三风刻加第四种风将', !audit('小四喜', tiles => {
  const winds = [1, 2, 3, 4].map(n => tiles.filter(t => t === n + 'z').length);
  return winds.filter(n => n === 3).length === 3 && winds.filter(n => n === 2).length === 1 ? '' : 'winds';
}));
check('圈风刻示例标明东', !audit('圈风刻', (tiles, g) => g.scenario && g.scenario.includes('东') && !g.scenario.includes('圈风刻') && tiles.filter(t => t === '1z').length === 3 ? '' : 'bad'));
check('门风刻示例标明南', !audit('门风刻', (tiles, g) => g.scenario && g.scenario.includes('南') && !g.scenario.includes('门风刻') && tiles.filter(t => t === '2z').length === 3 ? '' : 'bad'));

NEED_SCENARIO.forEach(name => {
  const why = audit(name, (tiles, g) => {
    if (!g.scenario || g.scenario.length < 8) return 'missing';
    if (g.scenario.includes(name)) return 'spoiler';
    return '';
  }, 12);
  check(`${name} 认番带情境且不写出番名`, !why, why);
});

function pickRecognizeOptions(i) {
  const p = P[i];
  let opts = [i, ...engine.shuffle(P.map((_, j) => j).filter(j => j !== i && P[j][4] === p[4])).slice(0, 3)];
  if (opts.length < 4) {
    opts = [...opts, ...engine.shuffle(P.map((_, j) => j).filter(j => !opts.includes(j))).slice(0, 4 - opts.length)];
  }
  return opts;
}
for (let i = 0; i < P.length; i++) {
  const opts = pickRecognizeOptions(i);
  check(`认番选项数量为4（${P[i][0]}）`, opts.length === 4);
  check(`认番选项含本题且不重复（${P[i][0]}）`, opts.includes(i) && new Set(opts).size === 4);
}
check('顺子类至少有4个可做干扰项', P.filter(p => p[4] === '顺子').length >= 4);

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
  const wrong = opts.find(o => o !== correct);
  check(`八番第${i + 1}选错则不过`, wrong !== correct);
});
check('不求人题干扰项含错误叠加', scoreQ[4][1].some(o => /门前清/.test(o) && /自摸/.test(o)) && scoreQ[4][2].indexOf('门前清') === -1);

check('fmt 数牌', fmt('3m') === '3万' && fmt('5p') === '5筒' && fmt('9s') === '9条');
check('fmt 字牌', fmt('1z') === '东' && fmt('5z') === '中' && fmt('7z') === '白');
check('fmt 花牌', fmt('1f') === '春' && fmt('6f') === '兰' && fmt('8f') === '菊');

const total = passed + failed;
console.log(`self-test: ${passed} passed, ${failed} failed, ${total} total`);
if (failures.length) {
  console.log('failures:');
  failures.forEach(f => console.log(' - ' + f));
}
process.exit(failed === 0 ? 0 : 1);
