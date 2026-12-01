const S = ['m', 'p', 's'];
const suit = { m: '万', p: '筒', s: '条' };
const honors = ['东', '南', '西', '北', '中', '发', '白'];
const flowers = ['春', '夏', '秋', '冬', '梅', '兰', '竹', '菊'];
const seq = (s, n) => [n + s, (n + 1) + s, (n + 2) + s];
const pung = (s, n) => Array(3).fill(n + s);
const kong = (s, n) => Array(4).fill(n + s);
const pair = (s, n) => Array(2).fill(n + s);
const z = (n, k = 3) => Array(k).fill(n + 'z');
const zkong = n => Array(4).fill(n + 'z');

function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = r(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pick(a) { return a[r(0, a.length - 1)]; }
function oneOf(list) { return list[r(0, list.length - 1)](); }
function show(groups, scenario) {
  if (scenario) groups.scenario = scenario;
  return groups;
}

const fmt = t => t[1] === 'z' ? honors[+t[0] - 1] : t[1] === 'f' ? flowers[+t[0] - 1] : t[0] + suit[t[1]];

function plainA() { return [seq('m', 2), seq('p', 4), pung('s', 8), seq('m', 6), pair('p', 3)]; }
function plainB() { return [seq('s', 1), pung('m', 4), seq('p', 6), seq('s', 5), pair('m', 8)]; }
function plainC() { return [pung('p', 2), seq('m', 5), seq('s', 2), pung('m', 9), pair('s', 7)]; }
function sceneHand(text, hands) {
  const pool = hands || [plainA, plainB, plainC];
  return () => show(oneOf(pool), text);
}

function jiuLian() {
  const s = pick(S);
  const extra = r(1, 9);
  return show([
    [1, 1, 1, 2].map(n => n + s),
    [3, 4, 5, 6].map(n => n + s),
    [7, 8, 9, 9].map(n => n + s),
    [9, extra].map(n => n + s)
  ], '门前没有吃碰明杠。同一花色是 1112345678999，再和进同花色 ' + extra + suit[s] + '。这是九面听。');
}

function lianQiDui() {
  const s = pick(S);
  const n = r(1, 3);
  return [0, 1, 2, 3, 4, 5, 6].map(i => pair(s, n + i));
}

function shiSanYao() {
  const base = ['1m', '9m', '1p', '9p', '1s', '9s', '1z', '2z', '3z', '4z', '5z', '6z', '7z'];
  const tiles = base.concat([pick(base)]);
  return [tiles.slice(0, 4), tiles.slice(4, 8), tiles.slice(8, 12), tiles.slice(12)];
}

function qiXing() {
  const series = shuffle([[1, 4, 7], [2, 5, 8], [3, 6, 9]]);
  const suits = shuffle(S);
  const nums = [];
  for (let i = 0; i < 3; i++) series[i].forEach(n => nums.push(n + suits[i]));
  const dropped = new Set(shuffle(nums).slice(0, 2));
  const keep = nums.filter(t => !dropped.has(t));
  const wind = ['1z', '2z', '3z', '4z', '5z', '6z', '7z'];
  return [keep.slice(0, 4), keep.slice(4), wind.slice(0, 4), wind.slice(4)];
}

function quanBuKao() {
  const series = shuffle([[1, 4, 7], [2, 5, 8], [3, 6, 9]]);
  const suits = shuffle(S);
  const nums = [];
  for (let i = 0; i < 3; i++) series[i].forEach(n => nums.push(n + suits[i]));
  const hs = shuffle(['1z', '2z', '3z', '4z', '5z', '6z', '7z']).slice(0, 5);
  return [nums.slice(0, 3), nums.slice(3, 6), nums.slice(6), hs.slice(0, 3), hs.slice(3)];
}

function zuHeLong() {
  const knitted = [['1m', '4m', '7m'], ['2p', '5p', '8p'], ['3s', '6s', '9s']];
  const extra = pick([
    [pung('m', 9), pair('p', 3)],
    [pung('p', 4), ['7z', '7z']],
    [z(5), pair('m', 8)],
    [pung('s', 5), pair('m', 2)]
  ]);
  return [knitted[0], knitted[1], knitted[2], extra[0], extra[1]];
}

function siAnKe() {
  const specs = shuffle([
    ['m', 2], ['m', 5], ['m', 8],
    ['p', 3], ['p', 6], ['p', 9],
    ['s', 1], ['s', 4], ['s', 7]
  ]).slice(0, 4);
  const pairSpec = pick([
    ['m', 1], ['m', 4], ['m', 9],
    ['p', 2], ['p', 5], ['p', 8],
    ['s', 3], ['s', 6], ['s', 9]
  ]);
  return show(
    specs.map(([s, n]) => pung(s, n)).concat([pair(pairSpec[0], pairSpec[1])]),
    '四副刻子都没有鸣出，加一对将，并且是自己摸进和牌。'
  );
}

function xiaoSiXi() {
  const winds = shuffle([1, 2, 3, 4]);
  return [z(winds[0]), z(winds[1]), z(winds[2]), pung(pick(S), r(1, 9)), z(winds[3], 2)];
}

function xiaoSanYuan() {
  const dragons = shuffle([5, 6, 7]);
  return [z(dragons[0]), z(dragons[1]), seq(pick(S), 1), seq(pick(S), 5), z(dragons[2], 2)];
}

function yiSeSiBuGao() {
  const s = pick(S);
  if (r(0, 1) === 0) {
    const n = r(1, 4);
    return [0, 1, 2, 3].map(i => seq(s, n + i));
  }
  return [1, 3, 5, 7].map(n => seq(s, n));
}

function yaoJiu() {
  if (r(0, 1) === 0) {
    const s = pick(S);
    const n = pick([1, 9]);
    return show(
      [pung(s, n), seq('m', 4), seq('p', 3), seq('s', 6), pair('p', 8)],
      '假定圈风东、门风南。牌面上有一副' + n + suit[s] + '刻子。'
    );
  }
  const w = pick([3, 4]);
  return show(
    [z(w), seq('m', 2), seq('p', 4), pung('s', 7), pair('m', 5)],
    '假定圈风东、门风南。牌面上有一副' + honors[w - 1] + '风刻，它既不是圈风也不是门风。'
  );
}

function bianZhang() {
  if (r(0, 1) === 0) {
    return show(
      [seq('m', 1), seq('p', 3), pung('s', 6), seq('m', 6), pair('p', 2)],
      '和牌前是 1万2万，只听 3万这一张。'
    );
  }
  return show(
    [seq('p', 7), seq('m', 2), pung('s', 4), seq('s', 6), pair('m', 5)],
    '和牌前是 8筒9筒，只听 7筒这一张。'
  );
}

function kanZhang() {
  if (r(0, 1) === 0) {
    return show(
      [seq('s', 4), seq('m', 1), pung('p', 7), seq('m', 7), pair('p', 3)],
      '和牌前是 4条6条，只听中间的 5条。'
    );
  }
  return show(
    [seq('m', 2), seq('p', 6), pung('s', 5), seq('s', 7), pair('p', 2)],
    '和牌前是 2万4万，只听中间的 3万。'
  );
}

function danDiao() {
  if (r(0, 1) === 0) {
    return show(
      [seq('m', 2), pung('p', 6), seq('s', 4), pung('m', 8), pair('s', 9)],
      '和牌前将牌只差一张 9条，和的就是这张。'
    );
  }
  return show(
    [seq('p', 1), seq('s', 5), pung('m', 3), seq('p', 7), pair('m', 6)],
    '和牌前将牌只差一张 6万，和的就是这张。'
  );
}

// 条目：[名称, 番数, 定义, 示例生成器, 类别, 可拼牌?]
// 第 6 项省略时，顺子 / 刻子 / 小番可以拼牌，整手 / 和法只进认番。
// 显式 false：归在刻子里供筛选，但是单面子或要看圈风门风，只进认番。
// 生成器只提供教学牌例，不扫描这手牌还能计哪些番。
const P = [
  ['大四喜', 88, '东南西北各一副刻子或杠。', () => shuffle([1, 2, 3, 4]).map(n => z(n)), '刻子'],
  ['大三元', 88, '中、发、白各一副刻子或杠。', () => shuffle([5, 6, 7]).map(n => z(n)), '刻子'],
  ['绿一色', 88, '全手只用二、三、四、六、八条和发财，组成合法牌型。', () => oneOf([
    () => [seq('s', 2), pung('s', 6), pung('s', 8), z(6), pair('s', 4)],
    () => [pung('s', 2), pung('s', 3), pung('s', 4), pung('s', 8), z(6, 2)],
    () => [seq('s', 2), seq('s', 2), pung('s', 8), z(6), pair('s', 6)]
  ]), '整手'],
  ['九莲宝灯', 88, '门清同一花色 1112345678999，再加该花色任意一张（九面听）。', jiuLian, '整手'],
  ['四杠', 88, '四副杠，加一对将。俗称十八罗汉，正式番名是四杠。', () => show([
    kong('m', 2), kong('p', 5), kong('s', 7), zkong(5), pair('m', 9)
  ], '四副都已经开杠，再加一对将。明着或暗着都可以。'), '整手'],
  ['连七对', 88, '同一花色、数字连续的七个对子。', lianQiDui, '整手'],
  ['十三幺', 88, '十三种一九字牌各一张，再重复其中一种。', shiSanYao, '整手'],

  ['清幺九', 64, '全手只用数牌一、九的刻子（或杠）与将，也可是符合定义的七对。', () => oneOf([
    () => [pung('m', 1), pung('p', 9), pung('s', 1), pung('m', 9), pair('p', 1)],
    () => [pung('s', 9), pung('m', 1), pung('p', 1), pung('s', 1), pair('m', 9)]
  ]), '整手'],
  ['小四喜', 64, '三种风牌刻子或杠，第四种风作将。', xiaoSiXi, '整手'],
  ['小三元', 64, '两种箭牌刻子或杠，第三种箭牌作将。', xiaoSanYuan, '整手'],
  ['字一色', 64, '全手只用东南西北中发白。', () => oneOf([
    () => [z(1), z(2), z(5), z(6), z(7, 2)],
    () => [z(1), z(3), z(4), z(5), z(2, 2)]
  ]), '整手'],
  ['四暗刻', 64, '四副暗刻或暗杠，加一对将。', siAnKe, '和法'],
  ['一色双龙会', 64, '同一花色两副 123、两副 789，5 作将。', () => {
    const s = pick(S);
    return [seq(s, 1), seq(s, 1), seq(s, 7), seq(s, 7), pair(s, 5)];
  }, '整手'],

  ['一色四同顺', 48, '同一花色四副完全相同的顺子。', () => {
    const s = pick(S);
    const n = r(1, 7);
    return [0, 1, 2, 3].map(() => seq(s, n));
  }, '顺子'],
  ['一色四节高', 48, '同一花色四副刻子或杠，数字依次增加 1。', () => {
    const s = pick(S);
    const n = r(1, 6);
    return [0, 1, 2, 3].map(i => pung(s, n + i));
  }, '刻子'],

  ['一色四步高', 32, '同一花色四副顺子，起点按 1 或按 2 等距递增。', yiSeSiBuGao, '顺子'],
  ['三杠', 32, '三副杠（明暗均可）。', () => show([
    kong('m', 3), kong('p', 6), kong('s', 8), seq('m', 5), pair('p', 2)
  ], '已经开出三副杠，明着或暗着都可以。'), '和法'],
  ['混幺九', 32, '全手只有一、九和字牌。', () => oneOf([
    () => [pung('m', 1), pung('s', 9), z(1), z(5), z(7, 2)],
    () => [pung('p', 9), z(2), z(3), z(6), pair('m', 1)]
  ]), '整手'],

  ['七对', 24, '整手由七个对子构成，不需要四副面子。', () => [pair('m', 1), pair('m', 4), pair('p', 2), pair('p', 8), pair('s', 6), pair('p', 7), z(7, 2)], '整手'],
  ['七星不靠', 24, '七种字牌齐全，加七张按 147、258、369 分属三门且不重复的数牌。', qiXing, '整手'],
  ['全双刻', 24, '全手只用 2、4、6、8，四副刻子或杠加一对将。', () => oneOf([
    () => [pung('m', 2), pung('p', 4), pung('s', 6), pung('m', 8), pair('p', 2)],
    () => [pung('s', 2), pung('m', 4), pung('p', 6), pung('s', 8), pair('m', 6)]
  ]), '整手'],
  ['清一色', 24, '整手全部由同一种数牌花色构成。', () => { const s = pick(S); return [seq(s, 1), seq(s, 2), seq(s, 5), pung(s, 9), pair(s, 8)]; }, '整手'],
  ['一色三同顺', 24, '同一种花色三副完全相同的顺子。', () => { const s = pick(S); const n = r(1, 7); return [0, 1, 2].map(() => seq(s, n)); }, '顺子'],
  ['一色三节高', 24, '同一花色三副刻子或杠，数字依次增加 1。', () => { const s = pick(S); const n = r(1, 7); return [0, 1, 2].map(i => pung(s, n + i)); }, '刻子'],
  ['全大', 24, '整手只用 7、8、9 数牌。', () => oneOf([
    () => [seq('m', 7), pung('p', 8), pung('s', 9), pung('p', 7), pair('s', 8)],
    () => [seq('p', 7), pung('m', 7), pung('s', 8), seq('m', 7), pair('p', 9)]
  ]), '整手'],
  ['全中', 24, '整手只用 4、5、6 数牌。', () => oneOf([
    () => [seq('m', 4), seq('p', 4), pung('s', 5), pung('s', 4), pair('m', 5)],
    () => [pung('m', 4), seq('p', 4), pung('s', 6), seq('m', 4), pair('p', 6)]
  ]), '整手'],
  ['全小', 24, '整手只用 1、2、3 数牌。', () => oneOf([
    () => [seq('m', 1), seq('p', 1), pung('s', 2), pung('s', 3), pair('m', 2)],
    () => [pung('m', 1), seq('p', 1), seq('s', 1), pung('m', 3), pair('p', 3)]
  ]), '整手'],

  ['清龙', 16, '同一花色的123、456、789三副顺子。', () => { const s = pick(S); return [1, 4, 7].map(n => seq(s, n)); }, '顺子'],
  ['三色双龙会', 16, '两种花色各有123和789，第三种花色的55作将。', () => { const [a, b, c] = shuffle(S); return [seq(a, 1), seq(a, 7), seq(b, 1), seq(b, 7), pair(c, 5)]; }, '整手'],
  ['一色三步高', 16, '同一花色三副顺子，起点依次递增1或2。', () => { const s = pick(S); const d = r(1, 2); const n = r(1, 7 - 2 * d); return [0, 1, 2].map(i => seq(s, n + i * d)); }, '顺子'],
  ['全带五', 16, '四副面子和一对将，每一组都必须含有5。', () => [seq('m', 3), seq('p', 4), seq('s', 5), pung('m', 5), pair('p', 5)], '整手'],
  ['三同刻', 16, '三种花色各一副数字相同的刻子。', () => { const n = r(1, 9); return S.map(s => pung(s, n)); }, '刻子'],
  ['三暗刻', 16, '三副暗刻或暗杠。', () => show(
    [pung('m', 2), pung('p', 5), pung('s', 8), seq('m', 6), pair('p', 3)],
    '其中 2万、5筒、8条 三副是暗刻或暗杠，没有鸣出。'
  ), '和法'],

  ['全不靠', 12, '十四张互不组合的牌：按三门 147、258、369 分配的数牌，加不重复的字牌。', quanBuKao, '整手'],
  ['组合龙', 12, '三种花色分别取 147、258、369，再加一副面子和一对将。', zuHeLong, '整手'],
  ['大于五', 12, '整手只用 6 至 9 的数牌。', () => oneOf([
    () => [seq('m', 6), pung('p', 9), pung('s', 8), seq('p', 6), pair('m', 6)],
    () => [pung('s', 6), seq('m', 7), pung('p', 6), seq('s', 7), pair('m', 9)]
  ]), '整手'],
  ['小于五', 12, '整手只用 1 至 4 的数牌。', () => oneOf([
    () => [seq('m', 1), pung('p', 4), seq('s', 2), pung('m', 4), pair('p', 2)],
    () => [seq('p', 1), pung('m', 4), seq('s', 2), pung('m', 1), pair('p', 4)]
  ]), '整手'],
  ['三风刻', 12, '三种不同风牌的刻子或杠。', () => shuffle([1, 2, 3, 4]).slice(0, 3).map(n => z(n)), '刻子'],

  ['花龙', 8, '三种不同花色分别组成123、456、789。', () => shuffle(S).map((s, i) => seq(s, 1 + 3 * i)), '顺子'],
  ['推不倒', 8, '只用对称牌：筒 1234589、条 245689 和白板。', () => oneOf([
    () => [seq('p', 1), seq('p', 3), seq('s', 4), pung('p', 8), ['7z', '7z']],
    () => [seq('p', 2), pung('s', 8), pung('p', 5), pung('s', 4), ['7z', '7z']],
    () => [seq('s', 4), seq('p', 1), pung('p', 9), z(7), pair('s', 5)]
  ]), '整手'],
  ['三色三同顺', 8, '三种花色各一副数字完全相同的顺子。', () => { const n = r(1, 7); return S.map(s => seq(s, n)); }, '顺子'],
  ['三色三节高', 8, '三种不同花色的三副刻子，数字依次增加1。', () => { const n = r(1, 7); return shuffle(S).map((s, i) => pung(s, n + i)); }, '刻子'],
  ['无番和', 8, '已经和牌，但除花牌外没有其他可计番种。', () => show(
    [seq('m', 2), seq('p', 5), pung('s', 4), seq('m', 6), ['3z', '3z']],
    '已经和牌。有吃有碰，但不是四副面子都来自别人。和的是别人打出的牌，不是自己摸到的。假定圈风东、门风南。万、筒、条都有，将是西。和张不是只听一边、只听中间或只钓一张将。除花以外没有其他可计番。'
  ), '和法'],
  ['妙手回春', 8, '摸牌墙最后一张牌自摸和牌。', sceneHand('牌墙只剩下最后一张，你摸到这张并因此和牌。'), '和法'],
  ['海底捞月', 8, '和牌墙摸完后的最后一张弃牌（点和）。', sceneHand('牌墙已经摸完，你和了别人打出的最后一张弃牌。'), '和法'],
  ['杠上开花', 8, '开杠后补进的牌正好自摸和牌（补花不算）。', () => show([
    kong('p', 5), seq('m', 1), seq('s', 4), pung('m', 8), pair('s', 2)
  ], '你开杠之后补摸起来的那张牌，正好让你和牌。补进来的花不算。'), '和法'],
  ['抢杠和', 8, '和他人补杠的那张牌。', () => show([
    seq('m', 3), seq('p', 6), pung('s', 2), seq('s', 5), pair('m', 9)
  ], '别人把碰好的刻子补成杠时，你和了那张补上去的牌，组成 3万4万5万。'), '和法'],

  ['碰碰和', 6, '完整和牌由四副刻子和一对将组成。', () => [pung('m', 2), pung('p', 5), pung('s', 7), z(5), pair('m', 4)], '整手'],
  ['混一色', 6, '整手仅有一种数牌花色与字牌。', () => { const s = pick(S); return [seq(s, 1), seq(s, 4), pung(s, 8), z(5), z(1, 2)]; }, '整手'],
  ['三色三步高', 6, '三种花色各一副顺子，起始数字依次增加1。', () => { const n = r(1, 5); return shuffle(S).map((s, i) => seq(s, n + i)); }, '顺子'],
  ['五门齐', 6, '整手包含万、筒、条、风牌和箭牌。', () => [seq('m', 1), seq('p', 3), seq('s', 6), z(5), z(1, 2)], '整手'],
  ['全求人', 6, '四副面子全部吃、碰或明杠，最后用他人打出的牌单钓将和牌。', sceneHand('四副面子都是吃、碰或明杠来的，最后只剩一张将，和的是别人打出的那张将。'), '和法'],
  ['双暗杠', 6, '两副已经宣告的暗杠。', () => show([
    kong('m', 9), zkong(6), seq('p', 1), seq('s', 4), pair('p', 8)
  ], '有两副已经宣告的杠，四张都没有亮成明杠。'), '和法'],
  ['双箭刻', 6, '两种箭牌的刻子或杠。', () => shuffle([5, 6, 7]).slice(0, 2).map(n => z(n)), '刻子'],

  ['全带幺', 4, '四副面子和一对将，每一组都必须含有 1、9 或字牌。', () => oneOf([
    () => [seq('m', 1), seq('p', 7), pung('s', 1), z(4), pair('m', 9)],
    () => [seq('s', 1), pung('m', 9), z(5), seq('p', 7), z(3, 2)]
  ]), '整手'],
  ['不求人', 4, '没有吃、碰、明杠，并且自摸和牌。不再另计门前清和自摸。', sceneHand('没有吃、碰或明杠，并且是自己摸进和牌张。'), '和法'],
  ['双明杠', 4, '两副明杠（补杠也算明杠）。', () => show([
    kong('p', 4), zkong(1), seq('m', 2), pung('s', 7), pair('m', 9)
  ], '有两副明着的杠：别人打出后直接杠出，或碰过后再补成杠，都算。'), '和法'],
  ['和绝张', 4, '和牌张是其余三张均已明见后的最后一张。', () => show([
    seq('m', 4), seq('p', 1), pung('s', 8), seq('s', 2), pair('p', 6)
  ], '你和的是 5万。另外三张 5万 都已经出现在别人的吃碰杠或弃牌里。'), '和法'],

  ['箭刻', 2, '一副箭牌（中、发、白）刻子或杠。', () => {
    const d = r(5, 7);
    return [z(d), seq('m', 1), seq('p', 3), seq('s', 6), pair('m', 9)];
  }, '刻子', false],
  ['圈风刻', 2, '一副圈风刻子或杠。本图鉴与练习假定圈风为东。', () => show(
    [z(1), seq('m', 2), seq('p', 5), pung('s', 8), pair('p', 4)],
    '假定圈风为东。牌面上有一副东风刻。'
  ), '刻子', false],
  ['门风刻', 2, '一副门风刻子或杠。本图鉴与练习假定门风为南。', () => show(
    [z(2), seq('m', 1), seq('p', 3), pung('s', 6), pair('m', 9)],
    '假定门风为南。牌面上有一副南风刻。'
  ), '刻子', false],
  ['门前清', 2, '没有吃、碰、明杠，用他人打出的牌点和。', sceneHand('没有吃、碰或明杠。和的是别人打出的牌，不是自己摸到的。'), '和法'],
  ['平和', 2, '四副顺子，将是数牌，允许副露。', () => show(oneOf([
    () => [seq('m', 1), seq('p', 2), seq('s', 5), seq('m', 7), pair('p', 4)],
    () => [seq('m', 3), seq('p', 6), seq('s', 2), seq('p', 1), pair('s', 8)]
  ]), '四副都是顺子，将是数牌。允许吃碰，不要求门清。'), '整手'],
  ['四归一', 2, '某种牌的四张都用在手中组合里，但没有开杠。', () => show(
    [pung('p', 6), seq('p', 4), seq('m', 2), pung('s', 8), pair('m', 5)],
    '6筒有四张，三张在刻子里、一张在顺子里，没有开成杠。'
  ), '整手'],
  ['双同刻', 2, '两种花色有相同数字的刻子。', () => { const n = r(1, 9); return shuffle(S).slice(0, 2).map(s => pung(s, n)); }, '小番'],
  ['双暗刻', 2, '两副暗刻或暗杠。', () => show(
    [pung('m', 3), pung('p', 8), seq('s', 1), seq('m', 6), pair('p', 4)],
    '其中 3万 和 8筒 两副是暗刻或暗杠。'
  ), '和法'],
  ['暗杠', 2, '一副暗杠。', () => show([
    kong('s', 3), seq('m', 4), seq('p', 6), pung('m', 2), pair('p', 5)
  ], '这一副四张已经暗暗开杠，没有亮在明处。'), '和法'],
  ['断幺', 2, '全手只用 2 至 8 的数牌，没有一九，也没有字牌。', () => oneOf([
    () => [seq('m', 2), seq('p', 5), pung('s', 7), seq('m', 6), pair('p', 8)],
    () => [pung('m', 4), seq('p', 3), seq('s', 2), pung('p', 6), pair('s', 8)]
  ]), '整手'],

  ['一般高', 1, '同一种花色，两副相同的顺子。', () => { const s = pick(S); const n = r(1, 7); return [seq(s, n), seq(s, n)]; }, '小番'],
  ['喜相逢', 1, '两种花色，各有一副数字相同的顺子。', () => { const n = r(1, 7); return shuffle(S).slice(0, 2).map(s => seq(s, n)); }, '小番'],
  ['连六', 1, '同一花色六张相连的数牌组成两副顺子。', () => { const s = pick(S); const n = r(1, 4); return [seq(s, n), seq(s, n + 3)]; }, '小番'],
  ['老少副', 1, '同一花色的123和789两副顺子。', () => { const s = pick(S); return [seq(s, 1), seq(s, 7)]; }, '小番'],
  ['幺九刻', 1, '一、九数牌的刻子或杠；或既非圈风也非门风的风牌刻子或杠。本图鉴假定圈风为东、门风为南。', yaoJiu, '刻子', false],
  ['明杠', 1, '一副明杠（含补杠）。', () => show([
    kong('p', 8), seq('m', 1), seq('s', 3), pung('m', 9), pair('s', 6)
  ], '这一副四张已经杠出，并且是明着的，包括直杠和补杠。'), '和法'],
  ['缺一门', 1, '数牌只用万、筒、条中的两种。', () => oneOf([
    () => [seq('m', 1), seq('m', 5), pung('p', 8), z(4), pair('p', 2)],
    () => [seq('s', 2), pung('m', 6), seq('s', 6), z(5), pair('m', 1)]
  ]), '整手'],
  ['无字', 1, '全手没有字牌。', () => oneOf([
    () => [seq('m', 1), seq('p', 2), pung('s', 9), seq('m', 6), pair('p', 5)],
    () => [seq('s', 1), pung('m', 5), seq('p', 7), seq('s', 4), pair('m', 2)]
  ]), '整手'],
  ['边张', 1, '独听：12 等 3，或 89 等 7。', bianZhang, '和法'],
  ['坎张', 1, '独听中间一张以成顺，例如 46 等 5。', kanZhang, '和法'],
  ['单钓将', 1, '独听一张以成将。', danDiao, '和法'],
  ['自摸', 1, '自己摸进和牌张。', sceneHand('和牌张是自己摸到的。这手前已经碰过牌。'), '和法'],
  ['花牌', 1, '每张花牌 1 番，且不计入 8 番起和。', () => show([
    seq('m', 2), pung('p', 6), seq('s', 5), pung('m', 9), pair('s', 3), ['1f', '6f']
  ], '和牌时另有春、兰两张花。每张计 1 番，不计入 8 番起和。'), '和法']
];

function same(a, b) {
  return [...a].sort().join(',') === [...b].sort().join(',');
}

function assemblable(entry) {
  if (!entry || entry[5] === false) return false;
  const cat = entry[4];
  return cat === '顺子' || cat === '刻子' || cat === '小番';
}

// Validate any legal completion of the visible partial pattern, not just one stored answer.
function valid(q, selected) {
  const groups = q.g.map((a, i) => i === q.miss ? [...selected].sort() : a);
  const flat = groups.flat();
  if (flat.some(t => flat.filter(x => x === t).length > 4)) return false;
  const sorted = groups.map(a => [...a].sort());
  if (sorted.some(a => !a.length || !a[0])) return false;
  const ss = sorted.map(a => a[0][1]);
  const ns = sorted.map(a => +a[0][0]);
  const isSeq = sorted.every(a => a.length === 3 && a[0][1] !== 'z' && same(a, seq(a[0][1], +a[0][0])));
  const isPung = sorted.every(a => a.length === 3 && a.every(t => t === a[0]));
  const nums = [...ns].sort((a, b) => a - b);
  const suits = new Set(ss).size;
  const inc = d => nums.every((n, i) => i === 0 || n - nums[i - 1] === d);
  const name = (q.p && q.p[0]) || (P[q.i] && P[q.i][0]);
  const winds = sorted.every(a => a.length === 3 && a.every(t => t === a[0]) && a[0][1] === 'z' && +a[0][0] >= 1 && +a[0][0] <= 4);
  const dragons = sorted.every(a => a.length === 3 && a.every(t => t === a[0]) && a[0][1] === 'z' && +a[0][0] >= 5 && +a[0][0] <= 7);
  switch (name) {
    case '三色三同顺': return isSeq && suits === 3 && inc(0);
    case '花龙': return isSeq && suits === 3 && nums.join() === '1,4,7';
    case '三色三步高': return isSeq && suits === 3 && inc(1);
    case '清龙': return isSeq && suits === 1 && nums.join() === '1,4,7';
    case '一色三步高': return isSeq && suits === 1 && (inc(1) || inc(2));
    case '一色三同顺': return isSeq && suits === 1 && inc(0);
    case '三色三节高': return isPung && suits === 3 && inc(1) && !ss.includes('z');
    case '三同刻': return isPung && suits === 3 && inc(0) && !ss.includes('z');
    case '一般高': return isSeq && suits === 1 && inc(0);
    case '喜相逢': return isSeq && suits === 2 && inc(0);
    case '连六': return isSeq && suits === 1 && inc(3);
    case '老少副': return isSeq && suits === 1 && nums.join() === '1,7';
    case '双同刻': return isPung && suits === 2 && inc(0) && !ss.includes('z');
    case '大四喜': return sorted.length === 4 && winds && new Set(ns).size === 4;
    case '大三元': return sorted.length === 3 && dragons && new Set(ns).size === 3;
    case '一色四同顺': return sorted.length === 4 && isSeq && suits === 1 && inc(0);
    case '一色四节高': return sorted.length === 4 && isPung && suits === 1 && inc(1) && !ss.includes('z');
    case '一色四步高': return sorted.length === 4 && isSeq && suits === 1 && (inc(1) || inc(2));
    case '一色三节高': return sorted.length === 3 && isPung && suits === 1 && inc(1) && !ss.includes('z');
    case '三风刻': return sorted.length === 3 && winds && new Set(ns).size === 3;
    case '双箭刻': return sorted.length === 2 && dragons && new Set(ns).size === 2;
    default: return same(selected, q.g[q.miss]);
  }
}

const scoreQ = [
  ['已做成三色三步高（6番），整手四副顺子、数牌作将。', ['平和 2番', '碰碰和 6番', '箭刻 2番'], '平和 2番', '三色三步高6 + 平和2 = 8番。'],
  ['已做成混一色（6番），其中有一副红中刻子。', ['无字 1番', '箭刻 2番', '清一色 24番'], '箭刻 2番', '混一色6 + 箭刻2 = 8番。'],
  ['已做成碰碰和（6番），其中有一副白板刻子。', ['平和 2番', '一般高 1番', '箭刻 2番'], '箭刻 2番', '碰碰和6 + 箭刻2 = 8番。'],
  ['已做成五门齐（6番），其中有一副发财刻子。', ['箭刻 2番', '无字 1番', '断幺 2番'], '箭刻 2番', '五门齐6 + 箭刻2 = 8番。'],
  ['门前未吃碰明杠，自摸；整手都是2–8的数牌，四副顺子、数牌作将。', ['不求人4 + 平和2 + 断幺2', '不求人4 + 门前清2 + 自摸1', '碰碰和6 + 断幺2'], '不求人4 + 平和2 + 断幺2', '合法组合达到8番。不求人不再另计门前清和自摸。'],
  ['已经做成花龙（8番），四副顺子、数牌作将。', ['仅7番', '花龙8 + 平和2', '花龙8 + 清龙16'], '花龙8 + 平和2', '花龙本身已可起和；此处还可计平和，共10番，可能另有其他番。'],
  ['某合法和牌的有效番只有7番，另外有两张花牌。是否达到起和条件？', ['可以，合计9番', '不可以，花牌不计起和', '可以，花牌至少算1番'], '不可以，花牌不计起和', '必须先有8番有效番，再加花牌分。'],
  ['整手清一色（24番），是否还能额外计缺一门和无字？', ['两项都能加', '只加无字', '两项都不计'], '两项都不计', '清一色已包含缺一门与无字，不重复计。']
];

var MCREngine = {
  P: P,
  scoreQ: scoreQ,
  S: S,
  fmt: fmt,
  r: r,
  shuffle: shuffle,
  pick: pick,
  valid: valid,
  assemblable: assemblable,
  honors: honors,
  flowers: flowers
};
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MCREngine;
}
if (typeof window !== 'undefined') {
  window.MCREngine = MCREngine;
}
