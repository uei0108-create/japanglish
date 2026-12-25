// 答えの判定。画面には触らない(test.js から Node でも読む)。
//
// ひな型の書き方(questions.js の t):
//   i have <a,my|-:art> pen
//   <正しい形,正しい形|誤った形,誤った形:誤りの札|別の誤り:別の札>
//   「-」は何も言わないこと。正しい形だけで読めれば「完璧な英語」、
//   一つでも誤った形を通れば「Japanglish」になる。
//   ['ひな型', '札'] と書くと、文全体が誤りの扱いになる。
(function (root) {
  const Words = typeof module !== 'undefined' ? require('./words.js') : root.Words;
  const NUM = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
  const BARE = {
    im: 'i am', ive: 'i have', dont: 'do not', doesnt: 'does not', didnt: 'did not', isnt: 'is not', arent: 'are not',
    wasnt: 'was not', cant: 'can not', cannot: 'can not', wont: 'will not', havent: 'have not', hasnt: 'has not',
    couldnt: 'could not', lets: 'let us', its: 'it is', thats: 'that is', whats: 'what is', theres: 'there is',
    wanna: 'want to', gonna: 'going to', theyre: 'they are', youre: 'you are', hes: 'he is', shes: 'she is', ill: 'i will', id: 'i would',
  };

  function normalize(text) {
    let s = String(text).normalize('NFKC').toLowerCase().replace(/[’‘`´]/g, "'");
    s = s.replace(/\bcan't\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/(\w)n't\b/g, '$1 not')
      .replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'m\b/g, ' am').replace(/'d\b/g, ' would')
      .replace(/\blet's\b/g, 'let us')
      .replace(/\b(he|she|it|that|there|what|where|who|how|here)'s\b/g, '$1 is')
      .replace(/'/g, '');
    s = s.replace(/[^a-z0-9]+/g, ' ').trim();
    s = s.split(' ').map(w => BARE[w] || NUM[w] || w).join(' ');
    return s.replace(/\be mail\b/g, 'email').replace(/\beveryday\b/g, 'every day');
  }
  const words = text => normalize(text).split(' ').filter(Boolean);

  function parse(entry) {
    const [src, whole] = Array.isArray(entry) ? entry : [entry, null];
    const seq = [];
    for (const m of src.matchAll(/<([^>]*)>|([^<>]+)/g)) {
      if (m[1] === undefined) {
        const w = words(m[2]);
        if (w.length) seq.push([{ w, tag: null }]);
        continue;
      }
      const opts = [];
      m[1].split('|').forEach((part, i) => {
        const [list, tag] = part.split(':');
        for (const o of list.split(',')) opts.push({ w: o.trim() === '-' ? [] : words(o), tag: i ? tag : null });
      });
      seq.push(opts);
    }
    return { seq, whole };
  }

  const cache = new Map();
  function templates(q) {
    if (!cache.has(q)) cache.set(q, (q.t || []).map(parse));
    return cache.get(q);
  }

  // 誤りがいちばん少ない読み方を返す。読めなければ null。
  function matchOne(tpl, toks) {
    let best = null;
    (function walk(i, pos, tags) {
      if (best && best.length <= tags.length) return;
      if (i === tpl.seq.length) { if (pos === toks.length) best = tags; return; }
      for (const o of tpl.seq[i]) {
        if (o.w.every((w, k) => toks[pos + k] === w)) walk(i + 1, pos + o.w.length, o.tag ? [...tags, o.tag] : tags);
      }
    })(0, 0, tpl.whole ? [tpl.whole] : []);
    return best;
  }
  function matchAll(q, toks) {
    let best = null;
    for (const t of templates(q)) {
      const r = matchOne(t, toks);
      if (r && (!best || r.length < best.length)) best = r;
    }
    return best && [...new Set(best)];
  }

  const LEAD = ['oh', 'well', 'um', 'uh', 'ah', 'hi', 'hello', 'hey', 'yes', 'yeah', 'yep', 'ok', 'okay', 'sure', 'no', 'nope', 'sorry', 'actually', 'so', 'excuse me', 'thank you', 'thanks'].map(words);
  const TAIL = ['please', 'thank you', 'thanks', 'sir', 'thank you very much'].map(words);
  const starts = (t, f) => f.every((w, i) => t[i] === w);
  const ends = (t, f) => t.length >= f.length && f.every((w, i) => t[t.length - f.length + i] === w);

  function heads(toks) {
    const out = [toks];
    for (let cur = toks; ;) {
      const f = LEAD.find(x => cur.length && starts(cur, x));
      if (!f) return out;
      cur = cur.slice(f.length);
      out.push(cur);
    }
  }
  // あいづちを外しながら照らし合わせる。全部あいづちなら 'filler'。
  function read(q, toks) {
    const raw = matchAll(q, toks);
    if (raw || q.strict) return raw;
    let filler = false;
    for (const h of heads(toks)) {
      let cur = h;
      for (;;) {
        if (!cur.length) { filler = true; break; }
        const r = matchAll(q, cur);
        if (r) return r;
        const f = TAIL.find(x => ends(cur, x));
        if (!f) break;
        cur = cur.slice(0, cur.length - f.length);
      }
    }
    return filler ? 'filler' : null;
  }

  // 主語を落とした答え(Have pen. など)。主語を補って読めたら、主語抜け(subj)の誤りとして通す。
  // ほかが完璧でも、主語がなければ Japanglish になる。Listening to music. のように be動詞ごと落とした形も同じ。
  const WHO = ['i', 'we', 'he', 'she', 'they', 'you', 'it', 'there', 'my sister', 'my family', 'my hobby', 'my wallet', 'my boss', 'my job'].map(words);
  const WHO_BE = ['i am', 'we are', 'he is', 'she is'].map(words);
  function noSubject(q, toks, bare) {
    let best = null;
    toks.forEach((next, i) => {
      const ing = /..ing$/.test(next);
      for (const who of [...(bare ? [] : WHO), ...(ing ? WHO_BE : [])]) {
        // it と there は目的語や副詞にもなるので、文の頭にだけ補う
        if (i && (who[0] === 'it' || who[0] === 'there')) continue;
        const r = read(q, [...toks.slice(0, i), ...who, ...toks.slice(i)]);
        if (Array.isArray(r) && (!best || r.length < best.length)) best = r;
      }
    });
    return best && [...new Set(['subj', ...best])];
  }
  function readAny(q, toks) {
    let r = read(q, toks);
    // ひな型の please が文頭にあっても、文末の please で通す(正誤の札は変わらない)
    if (r === null && toks.length > 1 && toks[toks.length - 1] === 'please') r = read(q, ['please', ...toks.slice(0, -1)]);
    if (r === null) return noSubject(q, toks, false);
    return Array.isArray(r) && !r.length ? noSubject(q, toks, true) || r : r;
  }

  function near(a, b) {
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1)
      || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  function vocab(q) {
    const v = new Set();
    for (const t of templates(q)) for (const s of t.seq) for (const o of s) o.w.forEach(w => v.add(w));
    return v;
  }

  // カタカナ語のローマ字読み(baikingu など)を、ひな型にある英語の綴りに直す
  const fold = w => w.normalize('NFKD').toLowerCase().replace(/[^a-z]/g, '').replace(/l/g, 'r').replace(/v/g, 'b').replace(/c(?!h)/g, 'k')
    .replace(/s[yi](?!h)/g, m => m === 'sy' ? 'sh' : 'shi').replace(/zi/g, 'ji').replace(/hu/g, 'fu').replace(/ou/g, 'o').replace(/ei/g, 'e').replace(/(.)\1+/g, '$1');
  function romaji(q, text) {
    const map = new Map();
    for (const [en, list] of Object.entries(q.romaji)) for (const w of list.split(' ')) map.set(fold(w), en);
    // 「sa-bisu」のように、伸ばす音を - や ー で書いた形も一語として見る
    return text.normalize('NFKC').replace(/[a-zāīūēōâîûêô]+(?:[-ー~]+[a-zāīūēōâîûêô]+)*/gi, w => map.get(fold(w)) || w);
  }

  // kind: empty / talk(黙るべき場面で喋った) / perfect / japanglish / unknown
  //       crude / banned(口にしてはいけない言葉。words.js)
  //       native(和製英語の問題で、文法は崩れているが英語本来の言葉を使った)
  function judge(q, text) {
    let s = String(text).trim();
    if (!s) return { kind: 'empty' };
    const foul = Words.check(s);
    if (foul) return { kind: foul };
    if (q.silent) return { kind: 'talk' };
    if (q.romaji) s = romaji(q, s);
    if (/[\u3040-\u30ff\u3400-\u9fff]/.test(s)) return { kind: 'unknown', why: 'ja' };
    const toks = words(s);
    if (!toks.length) return { kind: 'unknown', why: 'none' };
    const done = tags => q.kana && tags.length && !tags.includes('kana') ? { kind: 'native', tags } : tags.length ? { kind: 'japanglish', tags } : { kind: 'perfect', tags };

    const one = readAny(q, toks);
    if (Array.isArray(one)) return done(one);
    if (one === 'filler') return { kind: 'unknown', why: 'short' };

    // 「Yes, I do. I have pen.」のように文が分かれているとき
    const parts = s.split(/[.!?,;。、！？]+/).map(words).filter(p => p.length);
    if (parts.length > 1) {
      const rs = parts.map(p => readAny(q, p)).filter(r => r !== 'filler');
      if (rs.length && rs.every(Array.isArray)) return done([...new Set(rs.flat())]);
    }

    // 綴り違いは勝手に直さず、聞き返す(直した結果で斬るのは不公平なため)
    const v = vocab(q);
    for (const w of toks) {
      if (v.has(w) || w.length < 4) continue;
      const hit = [...v].find(x => x.length >= 4 && near(w, x) && !x.startsWith(w) && !w.startsWith(x));
      if (hit) return { kind: 'unknown', why: 'typo', word: w, guess: hit };
    }
    return { kind: 'unknown', why: 'none' };
  }

  // テスト用: ひな型から作れる文をすべて並べる
  function expand(q) {
    const out = [];
    for (const t of templates(q)) {
      let acc = [{ w: [], tags: t.whole ? [t.whole] : [] }];
      for (const slot of t.seq) acc = acc.flatMap(a => slot.map(o => ({ w: [...a.w, ...o.w], tags: o.tag ? [...a.tags, o.tag] : a.tags })));
      for (const a of acc) out.push({ text: a.w.join(' '), tags: a.tags });
    }
    return out;
  }

  const api = { normalize, judge, expand };
  if (typeof module !== 'undefined') module.exports = api; else root.Judge = api;
})(typeof window !== 'undefined' ? window : globalThis);
