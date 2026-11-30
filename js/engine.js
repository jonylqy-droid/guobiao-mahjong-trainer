
const S=['m','p','s'], suit={m:'万',p:'筒',s:'条'}, honors=['东','南','西','北','中','发','白'];const seq=(s,n)=>[n+s,(n+1)+s,(n+2)+s], pung=(s,n)=>Array(3).fill(n+s), pair=(s,n)=>Array(2).fill(n+s), z=(n,k=3)=>Array(k).fill(n+'z');const P=[
['三色三同顺',8,'三种花色各一副数字完全相同的顺子。',()=>{let n=r(1,7);return S.map(s=>seq(s,n))},'顺子'],
['花龙',8,'三种不同花色分别组成123、456、789。',()=>shuffle(S).map((s,i)=>seq(s,1+3*i)),'顺子'],
['三色三步高',6,'三种花色各一副顺子，起始数字依次增加1。',()=>{let n=r(1,5);return shuffle(S).map((s,i)=>seq(s,n+i))},'顺子'],
['清龙',16,'同一花色的123、456、789三副顺子。',()=>{let s=pick(S);return [1,4,7].map(n=>seq(s,n))},'顺子'],
['一色三步高',16,'同一花色三副顺子，起点依次递增1或2。',()=>{let s=pick(S),d=r(1,2),n=r(1,7-2*d);return [0,1,2].map(i=>seq(s,n+i*d))},'顺子'],
['一色三同顺',24,'同一种花色三副完全相同的顺子。',()=>{let s=pick(S),n=r(1,7);return [0,1,2].map(()=>seq(s,n))},'顺子'],
['三色三节高',8,'三种不同花色的三副刻子，数字依次增加1。',()=>{let n=r(1,7);return shuffle(S).map((s,i)=>pung(s,n+i))},'刻子'],
['三同刻',16,'三种花色各一副数字相同的刻子。',()=>{let n=r(1,9);return S.map(s=>pung(s,n))},'刻子'],
['碰碰和',6,'完整和牌由四副刻子和一对将组成。',()=>[pung('m',2),pung('p',5),pung('s',7),z(5),pair('m',4)],'整手'],
['混一色',6,'整手仅有一种数牌花色与字牌。',()=>{let s=pick(S);return [seq(s,1),seq(s,4),pung(s,8),z(5),z(1,2)]},'整手'],
['五门齐',6,'整手包含万、筒、条、风牌和箭牌。',()=>[seq('m',1),seq('p',3),seq('s',6),z(5),z(1,2)],'整手'],
['七对',24,'整手由七个对子构成，不需要四副面子。',()=>[pair('m',1),pair('m',4),pair('p',2),pair('p',8),pair('s',6),pair('p',7),z(7,2)],'整手'],
['清一色',24,'整手全部由同一种数牌花色构成。',()=>{let s=pick(S);return [seq(s,1),seq(s,2),seq(s,5),pung(s,9),pair(s,8)]},'整手'],
['三色双龙会',16,'两种花色各有123和789，第三种花色的55作将。',()=>{let [a,b,c]=shuffle(S);return [seq(a,1),seq(a,7),seq(b,1),seq(b,7),pair(c,5)]},'整手'],
['全带五',16,'四副面子和一对将，每一组都必须含有5。',()=>[seq('m',3),seq('p',4),seq('s',5),pung('m',5),pair('p',5)],'整手'],
['一般高',1,'同一种花色，两副相同的顺子。',()=>{let s=pick(S),n=r(1,7);return [seq(s,n),seq(s,n)]},'小番'],
['喜相逢',1,'两种花色，各有一副数字相同的顺子。',()=>{let n=r(1,7);return shuffle(S).slice(0,2).map(s=>seq(s,n))},'小番'],
['连六',1,'同一花色六张相连的数牌组成两副顺子。',()=>{let s=pick(S),n=r(1,4);return [seq(s,n),seq(s,n+3)]},'小番'],
['老少副',1,'同一花色的123和789两副顺子。',()=>{let s=pick(S);return [seq(s,1),seq(s,7)]},'小番'],
['双同刻',2,'两种花色有相同数字的刻子。',()=>{let n=r(1,9);return shuffle(S).slice(0,2).map(s=>pung(s,n))},'小番']];
function r(a,b){return a+Math.floor(Math.random()*(b-a+1))}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=r(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}function pick(a){return a[r(0,a.length-1)]}const fmt=t=>t[1]==='z'?honors[+t[0]-1]:t[0]+suit[t[1]];const scoreQ=[
['已做成三色三步高（6番），整手四副顺子、数牌作将。',['平和 2番','碰碰和 6番','箭刻 2番'],'平和 2番','三色三步高6 + 平和2 = 8番。'],
['已做成混一色（6番），其中有一副红中刻子。',['无字 1番','箭刻 2番','清一色 24番'],'箭刻 2番','混一色6 + 箭刻2 = 8番。'],
['已做成碰碰和（6番），其中有一副白板刻子。',['平和 2番','一般高 1番','箭刻 2番'],'箭刻 2番','碰碰和6 + 箭刻2 = 8番。'],
['已做成五门齐（6番），其中有一副发财刻子。',['箭刻 2番','无字 1番','断幺 2番'],'箭刻 2番','五门齐6 + 箭刻2 = 8番。'],
['门前未吃碰明杠，自摸；整手都是2–8的数牌，四副顺子、数牌作将。',['不求人4 + 平和2 + 断幺2','不求人4 + 门前清2 + 自摸1','碰碰和6 + 断幺2'],'不求人4 + 平和2 + 断幺2','合法组合达到8番。不求人不再另计门前清和自摸。'],
['已经做成花龙（8番），四副顺子、数牌作将。',['仅7番','花龙8 + 平和2','花龙8 + 清龙16'],'花龙8 + 平和2','花龙本身已可起和；此处还可计平和，共10番，可能另有其他番。'],
['某合法和牌的有效番只有7番，另外有两张花牌。是否达到起和条件？',['可以，合计9番','不可以，花牌不计起和','可以，花牌至少算1番'],'不可以，花牌不计起和','必须先有8番有效番，再加花牌分。'],
['整手清一色（24番），是否还能额外计缺一门和无字？',['两项都能加','只加无字','两项都不计'],'两项都不计','清一色已包含缺一门与无字，不重复计。']];
function same(a,b){return [...a].sort().join(',')===[...b].sort().join(',')}
// Validate any legal completion of the visible partial pattern, not just one stored answer.
function valid(q,selected){let groups=q.g.map((a,i)=>i===q.miss?[...selected].sort():a), flat=groups.flat();if(flat.some(t=>flat.filter(x=>x===t).length>4))return false;let sorted=groups.map(a=>[...a].sort()),ss=sorted.map(a=>a[0][1]),ns=sorted.map(a=>+a[0][0]),isSeq=sorted.every(a=>a.length===3&&a[0][1]!=='z'&&same(a,seq(a[0][1],+a[0][0]))),isPung=sorted.every(a=>a.length===3&&a.every(t=>t===a[0]));let nums=[...ns].sort((a,b)=>a-b),suits=new Set(ss).size,inc=d=>nums.every((n,i)=>i===0||n-nums[i-1]===d);switch(q.i){case 0:return isSeq&&suits===3&&inc(0);case 1:return isSeq&&suits===3&&nums.join()==='1,4,7';case 2:return isSeq&&suits===3&&inc(1);case 3:return isSeq&&suits===1&&nums.join()==='1,4,7';case 4:return isSeq&&suits===1&&(inc(1)||inc(2));case 5:return isSeq&&suits===1&&inc(0);case 6:return isPung&&suits===3&&inc(1)&&!ss.includes('z');case 7:return isPung&&suits===3&&inc(0)&&!ss.includes('z');case 15:return isSeq&&suits===1&&inc(0);case 16:return isSeq&&suits===2&&inc(0);case 17:return isSeq&&suits===1&&inc(3);case 18:return isSeq&&suits===1&&nums.join()==='1,7';case 19:return isPung&&suits===2&&inc(0)&&!ss.includes('z');default:return same(selected,q.g[q.miss])}}

// Node (self-test) and browser (classic script) share the same engine object.
var MCREngine = {P:P, scoreQ:scoreQ, S:S, fmt:fmt, r:r, shuffle:shuffle, pick:pick, valid:valid};
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MCREngine;
}
if (typeof window !== 'undefined') {
  window.MCREngine = MCREngine;
}
