// node test.js        … 判定の検査
// node test.js list   … ひな型から作れる「完璧な英語」を一覧(目で確かめる用)
const J = require('./judge.js');
const { Q, TAGS, STAGES } = require('./questions.js');
let bad = 0, n = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('NG', msg); } };
const plain = s => s.replace(/[{}]/g, '');
const by = Object.fromEntries(Q.map(q => [q.id, q]));

ok(new Set(Q.map(q => q.id)).size === Q.length, 'id の重複');
for (const q of Q) {
  for (const k of ['situ', 'line', 'want', 'use', 'boo', 'say', 'right', 'jw', 'ew', 'bg', 'who', 'role', 'rank']) ok(q[k], `${q.id}: ${k} がない`);
  if (q.line !== '……') {
    ok(q.fix && q.ja && q.lt && q.lt.every(k => TAGS[k]), q.id + ': fix / ja / lt がない、または未定義の札');
    ok(plain(q.fix || '').replace(/ +/g, ' ') !== q.line, q.id + ': 相手の台詞が正しい英語のまま');
  }
  ok(q.use && !/(^| )(a|an|the)( |$)/.test(q.use.replace('a lot of', '')), q.id + ': 使う単語に冠詞が入っている');
  for (const w of (q.use || '').split(/[ /]+/)) ok(!/^(was|were|did|had|went|came|ate|took|taken|stole|stolen|broken|caught|bought|brought|taught|lost|slept|gone|been|done|got|lived|arrived|finished|married|enjoyed|used)$/.test(w), `${q.id}: 使う単語に過去形がある ${w}`);
  if (q.silent) { ok(q.why, q.id + ': why がない'); ok(J.judge(q, plain(q.right)).kind === 'talk', q.id); continue; }
  ok(q.ex && q.use, q.id + ': ex / use がない');
  const a = J.judge(q, plain(q.say)), b = J.judge(q, plain(q.right));
  ok(a.kind === 'japanglish', `${q.id}: 手本が ${a.kind}: ${q.say}`);
  ok(q.hit.test(J.normalize(plain(q.right))), q.id + ': 正しい英語が hit に当たらない');
  ok(!q.hit.test(J.normalize(plain(q.say))), q.id + ': 手本まで hit に当たる');
  if (q.kana) ok(a.tags.includes('kana'), q.id + ': 手本に kana の札がない');
  ok(b.kind === 'perfect', `${q.id}: 正しい英語が ${b.kind}: ${q.right}`);
  const all = J.expand(q), good = new Set(all.filter(e => !e.tags.length).map(e => e.text));
  for (const e of all) e.tags.forEach(t => ok(TAGS[t], `${q.id}: 未定義の札 ${t}`));
  const clash = [...new Set(all.filter(e => e.tags.length && good.has(e.text)).map(e => e.text))];
  if (clash.length) console.log(`注意 ${q.id}: 正誤が重なる(完璧を優先)`, clash.slice(0, 6));
  if (process.argv[2] === 'list') console.log(`\n[${q.id}] ${q.want}\n  ` + [...good].join('\n  '));
}
STAGES.forEach((s, i) => {
  for (const r of [1, 2, 3]) ok(Q.filter(q => q.s === i && q.rank === r).length >= 2, `${i}: 格${r}の問題が足りない`);
  ok(Q.filter(q => q.s === i && q.rank > 3 && !q.last).map(q => q.id).join() === s.target, i + ': 標的の問題は一つだけ');
  ok(Q.filter(q => q.s === i && !q.silent && !q.last).length >= 5, i + ': 喋る問題が足りない');
  ok(Q.filter(q => q.s === i && q.silent).length >= 2, i + ': 無言の問題が足りない');
});

// 実際に打ちそうな答え
const CASES = {
  pen: { japanglish: ['I have pen', 'i have pen.', 'Yes, I have pen!', 'I have a pens', 'Ｉ　ｈａｖｅ　ｐｅｎ', 'This is pen', 'Yes, I have.', 'Yes, I do. I have pen.'], perfect: ['I have a pen', "Yes, I've got a pen.", 'I’ve got one', 'Yes, I do.', 'I have pens', 'Here you are.', 'Sure, I have a pen, thank you'], unknown: ['Yes', 'ペン', 'I hvae a pen', 'banana', '???', 'I pen'] },
  teacher: { japanglish: ["I'm teacher", 'My job is teacher', 'im teacher', 'I am english teacher'], perfect: ["I'm a teacher", 'I teach English'] },
  station: { japanglish: ['I go to station', 'I going to the station', "I'm going station", 'I will go to station'], perfect: ["I'm going to the station."] },
  headache: { talk: ['I have headache', 'I have a headache.', 'Yes, sir'], empty: [''] },
  years: { japanglish: ['I live here for 3 years', 'I have lived here since 3 years'], perfect: ["I've lived here for 3 years", 'Three years.', 'I have lived here three years'] },
  family: { japanglish: ['My family is five', 'My family is 5 people'], perfect: ['There are 5 people in my family', 'There are five of us', 'five'] },
  boss: { japanglish: ["He don't speak English", "My boss doesn't speaks English", 'He is not speak English'], perfect: ["He can't speak English", "No, he doesn't", 'She does not speak English'] },
  discuss: { japanglish: ["Let's discuss about the budget", 'lets discuss about budget', "Let's discuss budget"], perfect: ["Let's discuss the budget", "Let's talk about the budget"] },
  marry: { japanglish: ['He married with my sister', 'He married to my sister', "He's married with my sister"], perfect: ['He married my sister', "He's married to my sister"] },
  home: { japanglish: ['I go to home', 'I will go to home', 'I go home', "I'm go home"], perfect: ["I'm going home", 'I will go home', "I'm gonna go home"] },
  music: { japanglish: ['I listening music', 'I listen to music', "I'm hearing music"], perfect: ["I'm listening to music"] },
  friday: { japanglish: ['Please finish until Friday', 'until Friday'], perfect: ['Please finish it by Friday', 'By Friday, please'] },
  agree: { japanglish: ["I'm agree", 'I am agree with you'], perfect: ['I agree', 'I agree with you'] },
  excited: { japanglish: ["I'm exciting", "I'm so exciting!", "I'm wakuwaku"], perfect: ["I'm excited!", "I can't wait"] },
  off: { japanglish: ["I'm holiday tomorrow", 'Tomorrow is holiday'], perfect: ["No, I can't.", 'Tomorrow is my day off', "I'm off tomorrow"] },
  eel: { japanglish: ['Eel, please', 'Unagi please', 'I am eel', "I'm eel.", 'I am unagi'], perfect: ["I'll have the eel, please", 'The eel, please'] },
  likesushi: { japanglish: ['Are you like sushi?', 'You like sushi?'], perfect: ['Do you like sushi?'] },
  hobby: { japanglish: ['My hobby is watch movie', 'My hobby is watching movie', 'I like watch movie'], perfect: ['I like watching movies', 'I enjoy movies', 'My hobby is watching movies'] },
  sea: { japanglish: ['I want go to sea', 'I want to go to sea', 'I want go sea'], perfect: ['I want to go to the beach', "I'd like to go to the sea", 'I wanna go to the beach'] },
  natto: { japanglish: ['Yes', "Yes, I don't", "Yes, I don't like it", "Yes, I don't like natto.", "I'm not like natto"], perfect: ['No', "No, I don't", "I don't like it"], unknown: ['Yes, I like it'] },
  think: { japanglish: ['How do you think?', 'How do you think about it?'], perfect: ['What do you think?', 'What do you think about this?'] },
  phone: { japanglish: ['Please teach me your phone number', 'Teach me your number please'], perfect: ['Please tell me your phone number', "What's your number?", 'Yes, please. What is your phone number?'], unknown: ['Yes, please.'] },
  almost: { japanglish: ['Almost Japanese eat rice', 'Almost Japanese people eat rice'], perfect: ['Most Japanese people eat rice', 'Yes, they do'] },
  wallet: { japanglish: ['I was stolen my wallet', 'My wallet stolen', 'I was stole my wallet'], perfect: ['My wallet was stolen', 'Someone stole my wallet', 'I had my wallet stolen'] },
  shopping: { japanglish: ['I went to shopping', 'I go to shopping'], perfect: ['I went shopping'] },
  train: { japanglish: ['I could catch the train', 'Yes, I could', 'Yes, I could ride the train'], perfect: ['I caught the train', 'Yes, I did', 'I was able to catch it'] },
  coming: { japanglish: ["I'm going", "Yes, I'm going now", 'I go now'], perfect: ["I'm coming!", "Yes, I'm coming."] },
  metoo: { japanglish: ['Me too', "I don't like Mondays too"], perfect: ['Me neither', "I don't either", 'Neither do I', "I don't like them, either"] },
  samurai: { japanglish: ['I am samurai', "Yes, I'm samurai too", 'I am also samurai', 'Me too, I am samurai'], perfect: ['I am a samurai', 'Yes, I am', 'Me too', "I'm a samurai, too."] },
  elevator: { talk: ['Yes', 'あ'], empty: ['', '  '] },
};
for (const [id, kinds] of Object.entries(CASES)) for (const [k, list] of Object.entries(kinds)) for (const s of list) {
  const r = J.judge(by[id], s);
  ok(r.kind === k, `${id}: 「${s}」 期待 ${k} / 実際 ${JSON.stringify(r)}`);
}
const KANA = {
  arrive: { japanglish: ['I come to station', 'I come station', 'I come to the station'], perfect: ['I came to the station'] },
  wallet: { japanglish: ['My wallet steal', 'My wallet stealed', 'My wallet was stealed'], perfect: ['My wallet was stolen'] },
  train: { japanglish: ['I can ride train', 'I can ride the train', 'Yes, I can ride train'] },
  mansion: { japanglish: ['I live in mansion', 'I live in a mansion', 'Live in mansion'], perfect: ['I live in an apartment'], native: ['I live in apartment', 'Live in an apartment'] },
  smart: { japanglish: ['He is smart', 'Very smart!'], perfect: ['He is slim'], native: ['He slim'] },
  consent: { japanglish: ['I look for consent', 'Where is consent?'], perfect: ['Where is the outlet?'], native: ['I look for outlet'] },
  tension: { japanglish: ['My tension is high', 'I am high tension'], perfect: ["I'm so excited!"], native: ['I am exciting'] },
  reform: { japanglish: ['I reform kitchen', 'I am reforming my kitchen'], native: ['I remodel kitchen'] },
  claim: { japanglish: ['I want to claim', 'I have claim'], native: ['I want to make complaint'] },
  naive: { japanglish: ['Because I am naive', "I'm very naive"], perfect: ['I am very sensitive'] },
  handle: { japanglish: ['Handle is heavy'], native: ['Steering wheel is heavy'] },
  viking: { japanglish: ['I want to go to Viking', 'I want go Viking'], native: ['I want go to buffet'] },
  cunning: { japanglish: ['He did cunning', 'He do cunning in test'], native: ['He cheat on the test'] },
  talent: { japanglish: ['She is talent', 'She is famous talent', 'She is a TV talent'], perfect: ['She is a celebrity'], native: ['She is TV celebrity'] },
  service: { japanglish: ['It is service', 'Service!'], perfect: ["It's free", "It's on the house"] },
  revenge: { japanglish: ['I want to revenge', 'Revenge!'], perfect: ['I want to try again', 'I want a rematch'], native: ['I want try again'] },
  signature: { japanglish: ['I write my sign here', 'I will write sign here'], perfect: ['I will sign here', 'I will write my signature'], native: ['I write signature here'] },
};
for (const [id, kinds] of Object.entries(KANA)) for (const [k, list] of Object.entries(kinds)) for (const s of list) {
  const r = J.judge(by[id], s);
  ok(r.kind === k, `${id}: 「${s}」 期待 ${k} / 実際 ${JSON.stringify(r)}`);
}
// 最終面: ローマ字読みでも通る。候補の単語は見せない
const ROMA = {
  mansion: ['I live in manshon', 'I live in mansyon', 'I live in a mannshonn'], smart: ['He is sumaato', 'He is suma-to'], consent: ['I look for konsento', 'I am looking for a consento'],
  tension: ['My tenshon is high', 'My tensyon is very high'], reform: ['I rifomu kitchen', 'I am rifo-mu my kitchen', 'I am rifōmu my kitchen'], claim: ['I want to make kure-mu', 'I want to kureemu', 'I have a kureimu'],
  naive: ['I am naiibu', 'I am nai-bu', 'I am naiivu'], handle: ['Handoru is heavy', 'My handolu is heavy'], viking: ['I want to go to baikingu', 'I want to go to biking', 'I want go BIKING', 'Baikingu'],
  cunning: ['He did kanningu', 'He did kaningu on the test'], talent: ['She is tarento', 'She is a TV tarento'], service: ['This is saabisu', 'This is sa-bisu', 'This is sabisu'], revenge: ['I want ribenji', 'I want to rivenji'], signature: ['I will write my sain here', 'I write sain here'],
};
for (const q of Q.filter(q => q.kana)) {
  ok(ROMA[q.id] && q.romaji, q.id + ': ローマ字読みがない');
  for (const s of ROMA[q.id] || []) { const r = J.judge(q, s); ok(r.kind === 'japanglish' && r.tags.includes('kana'), `${q.id}: 「${s}」 ${JSON.stringify(r)}`); }
  const native = J.expand(q).filter(e => !e.tags.includes('kana'));
  for (const e of native) ok(['perfect', 'native'].includes(J.judge(q, e.text).kind), `${q.id}: 英語本来の言葉が通ってしまう「${e.text}」`);
}
for (const q of Q.filter(q => q.s === 5)) {
  ok(/[ァ-ヶー]{3}/.test(q.want), q.id + ': 浮かんだことにカタカナ語がない');
  const key = [...`${q.say} ${q.right}`.matchAll(/\{([^}]*)\}/g)].map(m => m[1].toLowerCase());
  for (const u of q.use.toLowerCase().split(' / ')) ok(!key.some(k => k.includes(u) || u.includes(k)), `${q.id}: 使う単語に候補が出ている ${u}`);
}
// 全体レビュー(2026-12-25)で見つかった、判定の取り違え
const REVIEW = {
  almost: { perfect: ['Almost every Japanese person eats rice', 'Almost every Japanese eats rice every day'], japanglish: ['Almost every Japanese people eat rice'] },
  station: { perfect: ["I'm heading for the station", 'I am heading for Tokyo Station'], japanglish: ["I'm going for the station"] },
  moon: { perfect: ["I'm looking at a full moon"], japanglish: ["I'm looking at a moon"] },
  metoo: { perfect: ["I don't like it either"], japanglish: ["I'm not like Monday too", "I'm not like Monday", "I don't like Monday either"] },
  home: { japanglish: ["I'm going to my home", 'I go to my house'], perfect: ["I'm going to my house"] },
  eel: { japanglish: ['Eel, please', 'I want eel', "I'd like eel", 'Please give me eel', 'I will eat eel', 'I eat eel'], perfect: ["I'd like the eel", 'I want the eel'] },
  hobby: { perfect: ['Watching films'] },
  wallet: { japanglish: ['I stole my wallet', 'My wallet has stolen', 'I was stolen my wallet by someone', 'I was stolen my wallet yesterday', 'Wallet was stolen'] },
  off: { japanglish: ['I am holiday', "I'm holiday", 'I will take holiday tomorrow', 'I take a rest tomorrow'], perfect: ["I'm off", 'I will take a day off tomorrow'] },
  likesushi: { japanglish: ['Do you likes sushi?', 'Are you love sushi?'] },
  excited: { japanglish: ["I'm exciting about tomorrow", 'I am exciting for festival'], perfect: ["I'm excited about tomorrow"] },
  friday: { japanglish: ['Please finish that until Friday', 'Please finish the work until Friday'], perfect: ['Please finish that by Friday'] },
  sister: { japanglish: ['My sister live in Tokyo now'], perfect: ['My sister lives in Tokyo now'] },
  shopping: { japanglish: ['I went to shopping mall'], perfect: ['I went to the shopping mall'] },
  boss: { japanglish: ['He never speak English', "My boss is can't speak English"], perfect: ['He never speaks English'] },
  conbini: { japanglish: ['There is convenience store in front of station'] },
  tension: { japanglish: ['Now, my tension is very high', 'Now my tension is high'] },
  signature: { japanglish: ['I will write my own sign here', 'I write my own sign here'], perfect: ['I will write my own signature here'] },
  talent: { japanglish: ["She is TV's tarento", 'She is Japanese talent'] },
  mansion: { japanglish: ['I live in a big mansion', 'I live in mansion in Tokyo'], perfect: ['I live in a big apartment', 'I live in an apartment in Tokyo'] },
  smart: { japanglish: ['He is a smart man', 'I think he is very smart'], perfect: ['I think he is very slim'] },
  reform: { japanglish: ["I'm doing kitchen reform", 'Because my kitchen is reforming'] },
  handle: { japanglish: ['This handle is heavy', 'The handle of my car is heavy'] },
  service: { japanglish: ['This is service for you'] }, claim: { japanglish: ['I want to claim this umbrella'] },
  revenge: { japanglish: ['I want a revenge match', 'I want to challenge again'], perfect: ['I want to challenge you again'] },
};
for (const [id, kinds] of Object.entries(REVIEW)) for (const [k, list] of Object.entries(kinds)) for (const s of list) {
  const r = J.judge(by[id], s);
  ok(r.kind === k, `${id}: 「${s}」 期待 ${k} / 実際 ${JSON.stringify(r)}`);
}
{
  const { check, bleep } = require('./words.js');
  for (const s of ['f.u.c.k', 'f u c k you', 'f-u-c-k', 'f@ck', 'fvck', 'fuk', 'sh**', 's h i t', 'batshit', 'ﾌｧｯｸ']) ok(check(s) === 'crude', `下品「${s}」 ${check(s)}`);
  for (const s of ['pen**', 'I have a pen!!**', 'I a m a teacher', 'fuku', 'shite']) ok(!check(s), `誤検出「${s}」 ${check(s)}`);
  ok(bleep('ﾌｧｯｸ') === 'fxxk' && bleep('f.u.c.k') === 'fxxk', '伏せ字の取り違え');
}
// 下品な言葉と規制される言葉。無言の場面でも、正誤より先に効く
const W = require('./words.js');
for (const id of ['pen', 'elevator', 'mansion']) {
  for (const s of ['fxxk', 'sxxt', 'Fuck you!', 'FUCKING', 'f**k', 'f***', 'sh*t', 'sh!t', 'bullshit', 'Oh shit, I have pen', 'ファック', 'ｆｕｃｋ', 'I have fucking pen']) ok(J.judge(by[id], s).kind === 'crude', `${id}: 下品「${s}」 ${J.judge(by[id], s).kind}`);
  for (const w of W.LIST) for (const s of [w, w.toUpperCase() + '!', `I have ${w}s.`, `fuck ${w}`]) ok(J.judge(by[id], s).kind === 'banned', `${id}: 規制語 ${s}`);
  for (const s of ['b****', 'n*****']) ok(J.judge(by[id], s).kind === 'banned', `${id}: 「${s}」`);
}
for (const w of W.LIST) ok(!W.bleep(`You ${w}!`).toLowerCase().includes(w), '伏せ字にならない ' + w);
// 問題に出る文、日本の地名や食べ物、似た綴りは巻き込まない
for (const q of Q) for (const s of [q.say, q.right, q.line, q.fix || '', q.use, ...(q.silent ? [] : J.expand(q).map(e => e.text))]) ok(!W.check(plain(s)), `${q.id}: 誤検出「${s}」`);
for (const s of ['Fukuoka', 'fukuoka is good', 'shiitake', 'shitake', 'Shitamachi', 'Matsushita', 'Japan', 'Japanese', 'spicy', 'spices', 'shirt', 'sheet', 'shift', 'sixty', 'fork', 'duck', 'class', 'cocktail', 'Dickens', 'raccoon', "he'll", 'assistant', 'I have pen!!!', '5', '***']) ok(!W.check(s), `誤検出「${s}」`);
// please は文頭でも文末でも通る
for (const q of Q) if (!q.silent) for (const e of J.expand(q)) if (/^please /.test(e.text)) ok(J.judge(q, e.text.slice(7) + ' please').kind !== 'unknown', `${q.id}: 末尾の please が通らない「${e.text}」`);
for (const s of ['email please', 'Email, please.', 'E-mail please', 'Please email', 'Mail please', 'Contact to me by email please']) ok(J.judge(by.contact, s).kind === 'japanglish', `contact: 「${s}」`);
for (const s of ['Email me please', 'By email, please']) ok(J.judge(by.contact, s).kind === 'perfect', `contact: 「${s}」`);

// 主語を落とした答えは、ほかが完璧でも Japanglish。主語の要らない命令文は完璧のまま
const NOSUBJ = {
  pen: ['Have pen', 'Have a pen.', 'Yes. Have a pen.', 'Yes, have pen'], teacher: ['Am teacher', 'Am a teacher'], moon: ['Looking at the moon', 'Looking at moon'],
  station: ['Going to station', 'Go to station'], sushi: ['Ate sushi yesterday', 'Yesterday, ate sushi'], music: ['Listening to music'], agree: ['Agree', 'Am agree'],
  coming: ['Coming!', 'Going now'], wallet: ['Was stolen my wallet', 'Was stolen'], natto: ["Yes, don't like it", "No, don't like it"], think: ['What do think?', 'How do think?'],
};
for (const [id, list] of Object.entries(NOSUBJ)) for (const s of list) {
  const r = J.judge(by[id], s);
  ok(r.kind === 'japanglish' && r.tags.includes('subj'), `${id}: 主語なし「${s}」 実際 ${JSON.stringify(r)}`);
}
for (const [id, s] of [['contact', 'Please contact me by email'], ['friday', 'Finish it by Friday'], ['phone', 'Please tell me your phone number'], ['cats', 'Cats']]) ok(J.judge(by[id], s).kind === 'perfect', `${id}: 「${s}」は完璧のはず`);
// 英語版: 訳漏れ、日本語の残り、文言の過不足、直訳のローマ字と判定の食い違いがないか
const EN = require('./en/questions.en.js'), UI = require('./strings.js'), JA = /[\u3040-\u30ff\u3400-\u9fff]/;
ok(Object.keys(EN.Q).sort().join() === Q.map(q => q.id).sort().join(), '英語版の問題の過不足');
ok(Object.keys(EN.TAGS).sort().join() === Object.keys(TAGS).sort().join(), '英語版の札の過不足');
ok(EN.STAGES.length === STAGES.length, '英語版の任務の過不足');
STAGES.forEach((s, i) => { for (const k of ['name', 'theme', 'edict', 'rule']) ok(!!s[k] === !!EN.STAGES[i][k] && !JA.test(EN.STAGES[i][k] || ''), `英語版 任務${i + 1}: ${k}`); });
for (const [k, v] of Object.entries(EN.TAGS)) ok(v.length === 1 && v[0] && !JA.test(v[0]), '英語版の札 ' + k);
for (const q of Q) {
  const e = EN.Q[q.id] || {}, need = ['role', 'situ', 'jp', 'lit', 'boo', ...(q.silent ? ['why', 'manner'] : ['jw'])];
  ok(Object.keys(e).sort().join() === [...need].sort().join(), `英語版 ${q.id}: 欄の過不足 ${Object.keys(e)}`);
  for (const k of need) ok(e[k] && !JA.test(e[k]), `英語版 ${q.id}: ${k}`);
  for (const k of ['boo', 'jw', 'why', 'manner']) if (e[k]) ok((String(e[k]).match(/\*/g) || []).length % 2 === 0, `英語版 ${q.id}: ${k} の * が閉じていない`);
  // 見せているローマ字のカタカナ語を、そのまま答えに使っても通る
  if (q.kana) { const w = (e.lit.match(/“([^”]+)”/) || [])[1]; let t = plain(q.say).toLowerCase(); for (const en of Object.keys(q.romaji)) t = t.replace(new RegExp('\\b' + en + '\\b'), w); ok(J.judge(q, t).kind === 'japanglish' && t.includes(w), `英語版 ${q.id}: 直訳の綴りが通らない「${t}」`); }
}
(function same(a, b, at) {
  // 並びは、日英で数が違ってもよい
  if (Array.isArray(a)) return ok(b.length && !JA.test(b.join()), '英語の文言 ' + at);
  ok(Object.keys(a).sort().join() === Object.keys(b).sort().join(), '文言の過不足 ' + at);
  for (const k of Object.keys(a)) {
    ok(typeof a[k] === typeof b[k], '文言の型 ' + at + k);
    if (a[k] && typeof a[k] === 'object') same(a[k], b[k], at + k + '.');
    else if (at + k !== 'other.label' && at + k !== 'gloss') ok(!JA.test(String(b[k])), '英語の文言に日本語 ' + at + k);
  }
})((({ sensei, lesson, toSensei, toNinja, ...r }) => r)(UI.ja), (({ glossLabel, glossWord, manners, ...r }) => r)(UI.en), '');
ok(UI.en.meaning(Q[0]) === '' && UI.en.words === '' && !UI.en.sensei, '英語版に、答えの見当がつく表示か文法の頁が残っている');
ok(Q.filter(q => q.silent).every(q => EN.Q[q.id].manner.length === 2), 'マナー講座の過不足');
console.log(`${Q.length}問 / ${n}項目 / 失敗 ${bad}`);
process.exitCode = bad ? 1 : 0;
