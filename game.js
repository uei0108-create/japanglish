// 画面と進行。判定は judge.js、問題は questions.js、絵は art.js、音は sound.js。
(function () {
  const { Q, STAGES, TAGS } = window.Data, T = window.T;
  const slotsOf = s => s.slots || [1, 1, 2, 2, 3];   // 標的の前に出す相手の格の並び
  const EYES = 14;           // 待つあいだに開いていく目の数
  const BURN = 45;           // 黙っていると無言とみなすまでの秒数(入力中は止まる)
  const KEY = T.key;
  const app = document.getElementById('app'), cutBox = document.getElementById('cut'), live = document.getElementById('live');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => s.replace(/[{}]/g, '').replace(/ +/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  const mark = s => esc(s).replace(/\{([^}]*)\}/g, (_, w) => w ? `<mark>${w}</mark>` : `<i role="img" aria-label="${T.blank}"></i>`);
  // 解説の文では、*引用する英語* を強調できる
  const rich = s => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const tone = stage => { const t = stage === null ? '#ffd21f' : STAGES[stage].tone; document.documentElement.style.setProperty('--tone', t); return t; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ───── 記録
  const save = Object.assign({ open: 0, clear: 0, deaths: 0, best: 0, seen: [], missed: [], mute: false }, (() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  })());
  // 記録が壊れていても、表紙は必ず開く
  for (const k of ['open', 'clear', 'deaths', 'best']) save[k] = Math.max(0, Math.floor(Number(save[k])) || 0);
  // 差し替えで消えた問題は、記録の数に入れない
  for (const k of ['seen', 'missed']) save[k] = (Array.isArray(save[k]) ? save[k] : []).filter(id => Q.some(q => q.id === id));
  // 任務6を足す前に五つを終えていた記録では、開いていた長期潜入をそのまま残す
  if (!save.v) { if (save.clear >= 5) save.long = true; save.v = 2; }
  save.open = Math.min(Math.max(save.open, save.clear), STAGES.length - 1);
  // 開発モード。全任務と長期潜入を選べる。先の任務を遊んでも、本来の進み具合は変えない
  const free = i => save.dev || i <= save.open;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 保存できない環境でも遊べる */ } };
  Sound.setMute(save.mute);

  let run = null;            // { stage, list, i, log }  stage が null なら長期潜入
  let cur = null;            // 出題中の状態
  let clock = 0;

  // ───── 表紙
  function title() {
    stop(); app.inert = false; cutBox.hidden = true;
    run = cur = null;
    tone(null);
    const all = save.clear >= STAGES.length;
    app.innerHTML = `<section class="title">
      <div class="poster ready">${Art.title()}<h1>Japanglish</h1></div>
      <div class="menu"><div>
        <div><h2>${T.headline}</h2>
          <p class="lead">${T.lead}</p>
          <ul class="rules">${T.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
        <div><h3>${T.missions}</h3><div class="gates">
          ${STAGES.map((s, i) => `<button data-stage="${i}" style="--t:${s.tone}" class="${i === Math.min(save.open, STAGES.length - 1) && !all ? 'main' : ''}" ${free(i) ? '' : 'disabled'}><i>${i + 1}</i><span>${s.name}</span><small>${i < save.clear ? T.done : i <= save.open ? T.open : save.dev ? T.devOpen : T.locked}</small></button>`).join('')}
          ${all || save.long || save.dev ? `<button data-all class="${all ? 'main' : ''}" style="--t:#ffd21f"><i>${Q.length}</i><span>${T.endlessGate}</span><small>${T.best(save.best)}</small></button>` : ''}
        </div></div>
        <div class="stat"><span>${T.stat(save.deaths, save.seen.length, Q.length)}</span><a href="${T.other.href}" lang="${T.other.lang}" hreflang="${T.other.lang}">${T.other.label}</a><button id="dev" aria-pressed="${!!save.dev}">${T.dev(save.dev)}</button><button id="mute">${T.mute(save.mute)}</button></div>
      </div></div></section>`;
    document.getElementById('dev').onclick = () => { save.dev = !save.dev; store(); Sound.play('next'); const y = scrollY; title(); scrollTo(0, y); document.getElementById('dev').focus({ preventScroll: true }); };
    app.querySelectorAll('[data-stage]').forEach(b => b.onclick = () => intro(+b.dataset.stage));
    const a = app.querySelector('[data-all]');
    if (a) a.onclick = () => intro(null);
    bindMute();
    scrollTo(0, 0);
  }
  function bindMute() {
    document.getElementById('mute').onclick = e => {
      save.mute = !save.mute; store(); Sound.setMute(save.mute);
      e.target.textContent = T.mute(save.mute);
      Sound.play('next');
    };
  }

  // ───── 任務の指令書
  function intro(stage) {
    const s = STAGES[stage], aim = s && Q.find(q => q.id === s.target);
    tone(stage);
    Sound.play('next');
    app.innerHTML = `<section class="intro"><div class="edict">
      <div class="id"><div>${aim ? Art.badge(aim.who, T.targetPhoto(aim.role)) : Art.badge()}</div><dl><dt>${aim ? T.target : T.whoGoes}</dt><dd>${aim ? cap(aim.role) : T.you}</dd><dt>${T.deaths}</dt><dd>${T.times(save.deaths)}</dd></dl></div>
      <div class="order"><p>${s ? T.order(stage + 1) : T.lastOrder}</p><h2>${s ? s.name : T.endless}</h2>
      <p class="big">${s ? s.edict : T.endlessEdict}</p>
      <p>${s ? T.climb : T.endlessClimb}</p>
      <ul class="rules">
        ${s && s.rule ? `<li>${s.rule}</li>` : ''}
        <li>${T.need(s ? slotsOf(s).length + Q.filter(q => q.s === stage && q.rank > 3).length : Q.length)}</li>
        <li>${T.eyesRule(s && s.burn)}</li>
        <li>${T.retryRule}</li>
        ${Voice.ok ? `<li>${T.micRule}</li>` : ''}
      </ul>
      <div class="row"><button class="main" id="go">${T.go}</button><button id="back">${T.back}</button></div></div>
    </div></section>`;
    document.getElementById('go').onclick = () => begin(stage);
    document.getElementById('back').onclick = title;
    document.getElementById('go').focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  // まだ見ていない問いと、前にバレた問いを先に選ぶ
  function pick(pool, n) {
    const w = q => save.missed.includes(q.id) ? 0 : save.seen.includes(q.id) ? 2 : 1;
    return shuffle(pool).sort((a, b) => w(a) - w(b)).slice(0, n);
  }
  function begin(stage) {
    let list;
    if (stage === null) {
      list = shuffle(Q).sort((a, b) => a.rank - b.rank);
    } else {
      const pool = Q.filter(q => q.s === stage), slots = slotsOf(STAGES[stage]);
      const opener = pool.find(q => q.first && !save.seen.includes(q.id));
      // 無言の問題は一つか二つ。標的の場面が無言なら、それも数に入れる。どの格に入れるかを先に決める
      const quietEnd = pool.some(q => q.silent && q.rank > 3);
      const open = slots.map((_, i) => i).slice(opener ? 1 : 0);
      const silentAt = pick(pool.filter(q => q.silent && q.rank < 4), 3).map(q => ({ q, i: open.find(i => slots[i] === q.rank) })).filter(x => x.i !== undefined).slice(0, quietEnd ? 1 : 1 + Math.floor(Math.random() * 2));
      list = slots.map((_, i) => (silentAt.find(x => x.i === i) || {}).q || null);
      if (opener) list[0] = opener;
      for (const r of [1, 2, 3]) {
        const at = slots.map((v, i) => i).filter(i => slots[i] === r && !list[i]);
        pick(pool.filter(q => q.rank === r && !q.silent && !list.includes(q)), at.length).forEach((q, k) => { list[at[k]] = q; });
      }
      // 同じ格の中では、無言の問題がいつも先に来ないように混ぜる
      if (!opener && Math.random() < .5) [list[0], list[1]] = [list[1], list[0]];
      if (Math.random() < .5) [list[2], list[3]] = [list[3], list[2]];
      list.push(...pool.filter(q => q.rank > 3).sort((a, b) => a.rank - b.rank));
    }
    run = { stage, list, i: 0, log: [] };
    ask();
  }

  // ───── 出題
  function ask() {
    const q = run.list[run.i], s = STAGES[run.stage];
    if (!save.seen.includes(q.id)) { save.seen.push(q.id); store(); }
    const cells = s ? `<ol aria-label="${T.progress(run.list.length, run.i + 1)}">${run.list.map((_, i) => `<li class="${i < run.i ? 'done' : i === run.i ? 'now' : ''}"></li>`).join('')}</ol>` : `<ol><span>${run.i + 1} / ${run.list.length}</span></ol>`;
    app.innerHTML = `<section class="play" id="play">
      <header class="bar"><strong>${s ? s.name : T.endless}</strong>${cells}<button id="mute">${T.mute(save.mute)}</button><button id="quit">${T.quit}</button></header>
      <div class="scene" id="scene"><div class="say" id="say"><p lang="en">${esc(q.line)}</p>${T.meaning(q) ? `<small>${esc(T.meaning(q))}</small>` : ''}</div>${Art.scene(q, tone(run.stage))}</div>
      <div class="panel">
        <div class="eyes" id="eyes" role="img" aria-label="${T.eyes}">${'<i></i>'.repeat(EYES)}</div>
        <p class="situ" id="situ">${esc(q.situ)}</p>
        <p class="want" id="want"><small>${T.wantLabel}</small>${T.quote(esc(T.want(q)))}</p>
        ${T.gloss(q) ? `<p class="gloss"><small>${T.glossLabel}</small><i lang="ja-Latn">${esc(q.jp)}</i> <span>${T.glossWord} <b>${esc(q.lit)}</b></span></p>` : ''}
        ${T.words ? `<p class="use"><small>${T.words}</small>${q.use.split(' / ').map(u => `<button type="button" lang="en">${esc(u)}</button>`).join('')}</p>` : ''}
        <form id="form" autocomplete="off">
          <input id="answer" lang="en" type="text" maxlength="120" placeholder="${T.placeholder}" aria-label="${T.answer}" aria-describedby="say situ want" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
          ${Voice.ok ? `<button type="button" id="mic" aria-label="${T.mic}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12.5" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8 22h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>` : ''}
          <button class="main" id="speak">${T.speak}</button><button type="button" id="hush">${T.hush}</button>
        </form>
        <p class="hear" id="hear"></p>
      </div></section>`;
    const burn = (s && s.burn) || BURN;
    cur = { q, left: burn, tries: 0, over: false, warned: false };
    const input = document.getElementById('answer'), scene = document.getElementById('scene');
    document.getElementById('form').onsubmit = e => { e.preventDefault(); if (!cur.over) speak(input.value); };
    document.getElementById('hush').onclick = () => { if (!cur.over) quiet(); };
    document.getElementById('quit').onclick = title;
    bindMute();
    input.oninput = () => {
      const on = !!input.value.trim();
      scene.classList.toggle('ready', on);
    };
    const put = text => { input.value = text; input.oninput(); };
    app.querySelectorAll('.use button').forEach(b => {
      b.onclick = () => { if (cur.over) return; put(`${input.value.trim()} ${b.textContent}`.trim()); if (matchMedia('(pointer: fine)').matches) input.focus(); };
    });
    const mic = document.getElementById('mic');
    if (mic) mic.onclick = () => { if (!cur.over) listen(mic, put, input); };
    if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
    scrollTo(0, 0);
    live.textContent = '';
    stop();
    let last = performance.now();
    clock = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const hold = !!input.value.trim() || document.hidden || Voice.on();
      const eyes = document.getElementById('eyes');
      eyes.classList.toggle('hold', hold);
      if (hold) return;
      cur.left -= dt;
      const open = Math.floor((1 - cur.left / burn) * (EYES + 1));
      [...eyes.children].forEach((e, i) => e.classList.toggle('on', i < open));
      eyes.classList.toggle('near', cur.left < 10);
      if (cur.left < 10 && !cur.warned) { cur.warned = true; live.textContent = T.hurry; }
      if (cur.left <= 0) quiet();
    }, 100);
  }
  const stop = () => { clearInterval(clock); clock = 0; Voice.stop(); };

  function hear(text, good) {
    const el = document.getElementById('hear');
    el.textContent = text; el.className = good ? 'hear good' : 'hear';
    live.textContent = text;
  }
  // マイク。聞き取った文は欄に入れるだけで、口に出すかどうかはプレイヤーが決める
  function listen(mic, put, input) {
    const idle = () => { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); };
    // 取り消したときや聞き取れなかったときは、打ってあった文に戻す
    const undo = () => { if (cur.over) return; put(cur.typed || ''); };
    if (Voice.on()) { Voice.stop(); idle(); undo(); return hear(''); }
    cur.typed = input.value;
    put('');
    mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true');
    hear(T.listening, true);
    Voice.start({
      live: put,
      done: list => {
        put(list[0]);
        hear(T.heard, true);
        const more = list.slice(1, 4);
        if (!more.length) return;
        const box = document.createElement('span');
        box.className = 'alt'; box.append(T.alts);
        more.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.lang = 'en'; b.textContent = t; b.onclick = () => { if (!cur.over) put(t); }; box.append(b); });
        document.getElementById('hear').append(box);
      },
      fail: why => { undo(); hear(T.deaf[why] || T.deafOther); },
      end: idle,
    });
  }
  // 手本の頭文字だけを見せる
  const veil = q => plain(q.say).replace(/[A-Za-z']+/g, w => w[0] + T.gap.repeat(Math.min(w.length - 1, 5)));

  function speak(text) {
    Voice.stop();
    const mic = document.getElementById('mic');
    if (mic) { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); }
    const q = cur.q, r = Judge.judge(q, text);
    if (r.kind === 'empty') return hear(T.empty);
    if (r.kind === 'japanglish') return pass(text.trim(), r.tags);
    if (['perfect', 'talk', 'native', 'crude', 'banned'].includes(r.kind)) return die(r.kind, text.trim(), r.tags);
    cur.tries++;
    Sound.play('huh');
    const why = T.huh(r);
    const tip = cur.tries >= 2 ? T.tip(veil(q)) : '';
    hear(why + tip);
    const input = document.getElementById('answer');
    input.focus(); input.select();
  }
  function quiet() {
    if (cur.over) return;
    if (cur.q.silent) pass('', []); else die('mute', '');
  }

  function pass(text, tags) {
    cur.over = true; stop();
    const q = cur.q;
    run.log.push({ q, text, tags, kind: 'pass' });
    save.missed = save.missed.filter(id => id !== q.id); store();
    lock();
    const scene = document.getElementById('scene');
    scene.classList.remove('ready'); scene.classList.add('ok');
    scene.insertAdjacentHTML('beforeend', `<div class="stamp" aria-hidden="true">${T.safe}</div>`);
    const set = q.silent ? T.hushed : T.praise;
    hear(set[Math.floor(Math.random() * set.length)], true);
    Sound.play('ok');
    const mine = run;
    setTimeout(() => {
      if (run !== mine) return;
      run.i++;
      if (run.i < run.list.length) { Sound.play('next'); ask(); } else cleared();
    }, 1700);
  }
  const lock = () => app.querySelectorAll('#form input, #form button, .use button, .alt button').forEach(e => { e.disabled = true; });

  // ───── バレて斬られる
  function die(kind, text, tags = []) {
    cur.over = true; stop();
    const q = cur.q, mine = run;
    run.log.push({ q, text, tags, kind });
    save.deaths++;
    if (!save.missed.includes(q.id)) save.missed.push(q.id);
    if (run.stage === null) save.best = Math.max(save.best, run.i);
    store();
    lock();
    document.getElementById('scene').classList.remove('ready');
    document.getElementById('answer').value = Words.bleep(text);
    if (kind === 'banned') return explode(text, mine);
    document.getElementById('scene').classList.add('cutting');
    // 笑顔のまま、いきなり刀がめり込む。そのまま GAME OVER を重ね、解説へ進む
    document.getElementById('say').innerHTML = '<p lang="en">You are spy!</p>';
    live.textContent = 'You are spy! GAME OVER';
    Sound.play('cut');
    setTimeout(() => { if (run === mine) gameOver(text, mine); }, 1600);
  }
  // 規制される言葉。耳の通信機が爆発し、司令に怒られる
  function explode(text, mine) {
    document.getElementById('scene').classList.add('booming');
    document.getElementById('say').innerHTML = `<small>${T.hqLabel}</small><p>${T.hqShout}</p>`;
    live.textContent = T.boomLive(T.hq);
    Sound.play('boom');
    setTimeout(() => { if (run === mine) gameOver(text, mine, T.hq); }, 2200);
  }
  function gameOver(text, mine, hq) {
    cutBox.innerHTML = `<p class="over" lang="en">GAME OVER</p><p class="last">${T.lastWords}<b lang="en">${text ? esc(Words.bleep(text)) : T.dots}</b></p>${hq ? `<p class="hq"><small>${T.hqLabel}</small>${T.quote(hq)}</p>` : ''}`;
    cutBox.setAttribute('aria-hidden', 'true');
    cutBox.hidden = false; app.inert = true;
    Sound.play('over');
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      cutBox.hidden = true; cutBox.innerHTML = ''; cutBox.onclick = null; app.inert = false;
      document.removeEventListener('keydown', key);
      if (run === mine) review(false);
    };
    setTimeout(end, hq ? 6500 : 2600);
    const key = e => { if (['Enter', ' ', 'Escape'].includes(e.key) && !e.repeat) { e.preventDefault(); end(); } };
    setTimeout(() => { if (!done) { cutBox.onclick = end; document.addEventListener('keydown', key); } }, 500);
  }

  // ───── 解説
  // 一枚目は忍者が Japanglish を、二枚目は先生が正しい英語を教える
  // 斬られたときの忍者の一言。実際にやった失敗だけに突っ込む
  function scold({ q, kind, text }) {
    if (kind === 'talk' || (['perfect', 'native'].includes(kind) && q.hit.test(Judge.normalize(text)))) return rich(q.boo);
    return kind === 'perfect' && q.kana ? T.scold.native : T.scold[kind];
  }
  const said = e => e.text ? `<b lang="en">${esc(Words.bleep(e.text))}</b>` : `<b>${T.silent}</b>`;
  const scene = q => `<p class="where">${esc(q.situ)}</p><p class="q">${q.line === '……' ? '' : `<span lang="en">${esc(q.line)}</span>　→　`}${T.quote(esc(T.want(q)))}</p>`;
  function ninjaCard(e) {
    const { q } = e;
    const note = T.note[e.kind] || (q.silent ? T.note.hush : T.skills(e.tags.map(t => TAGS[t][0])));
    return `<article class="card">${scene(q)}
      <p class="you"><span>${T.ninja.you}</span>${said(e)}<span>${note}</span></p>
      ${q.silent ? `<div class="talk"><h4>${T.ninja.hush}</h4><p>${rich(q.why)}</p></div>` : ''}
      ${q.manner ? `<div class="talk manner"><div aria-hidden="true">${Art.badge('sensei', '')}</div><div><h4>${T.manners}</h4><p class="en">${esc(q.manner[0])}</p><p>${rich(q.manner[1])}</p></div></div></article>` : `<div class="talk"><h4>${q.silent ? T.ninja.ifSpeak : T.ninja.right}</h4><p class="en" lang="en">${mark(q.say)}</p><p>${rich(q.jw)}</p></div></article>`}`;
  }
  function senseiCard(e) {
    const { q } = e;
    const tags = e.tags.length ? `<ul class="tags">${e.tags.map(t => `<li><b>${TAGS[t][0]}</b>　${rich(TAGS[t][1])}</li>`).join('')}</ul>` : '';
    return `<article class="card">${scene(q)}
      <p class="you"><span>${T.sensei.you}</span>${said(e)}${e.kind === 'perfect' ? `<span>${T.sensei.full}</span>` : ''}</p>${tags}
      <div class="talk"><h4>${q.silent ? T.sensei.ifSpeak : T.sensei.right}</h4><p class="en" lang="en">${mark(q.right)}</p><p>${rich(q.ew)}</p>
        ${q.ex ? `<p class="ex">${T.sensei.ex}　<b lang="en">${esc(q.ex[0])}</b>${T.gloss(q) ? '' : `<br>${esc(q.ex[1])}`}</p>` : ''}</div>
      ${q.fix ? `<div class="fix"><h4>${T.sensei.fix}</h4><p class="en" lang="en">${mark(q.fix)}</p><p>${q.lt.map(t => `<b>${TAGS[t][0]}</b>　${rich(TAGS[t][1])}`).join('<br>')}</p></div>` : ''}</article>`;
  }
  function review(won, page = 'ninja') {
    const { stage, log } = run, s = STAGES[stage], last = log[log.length - 1];
    const passed = log.filter(e => e.kind === 'pass'), ninja = page === 'ninja', card = ninja ? ninjaCard : senseiCard;
    const final = won && (stage === null || stage === STAGES.length - 1);
    let head, speech;
    if (!ninja) {
      head = T.sensei.head;
      speech = won ? T.lesson.won : T.lesson[last.kind] || T.lesson.other;
    } else if (!won) { head = last.kind === 'banned' ? T.boomHead : '<span lang="en">You are spy!</span>'; speech = scold(last); }
    else if (stage === null) { head = T.allHead(Q.length); speech = T.allSpeech; }
    else { head = T.wonHead(stage + 1, s.name); speech = T.wonSpeech(s.theme); }
    const tale = !ninja || !won ? '' : stage === null ? T.storyAll : final ? T.storyEnd(save.deaths) : stage === STAGES.length - 2 ? T.storyShogun : '';
    const story = tale && `<p class="story">${tale}</p>`;
    const rest = passed.map(card).join('');
    app.innerHTML = `<section class="review ${page} ${won ? '' : 'dead'}">
      <header class="top" tabindex="-1"><div class="who">${ninja ? Art.ninja() : Art.sensei()}</div><div><h2>${head}</h2><p class="speech">${speech}</p>${story}</div></header>
      <div class="list">
        ${won ? '' : `<h3>${(ninja ? T.ninja : T.sensei)[last.kind === 'banned' ? 'boom' : 'dead']}</h3>${card(last)}`}
        ${!passed.length ? '' : passed.length > 8 ? `<details><summary>${T.passedMany(passed.length)}</summary>${rest}</details>` : `<h3>${T.passed}</h3>${rest}`}
      </div>
      <footer class="foot row">
        ${won && stage !== null && stage < STAGES.length - 1 ? `<button class="main" id="next">${T.next(stage + 2)}</button>` : `<button class="main" id="again">${won ? T.again : T.retry}</button>`}
        ${T.sensei ? `<button class="turn" id="turn">${ninja ? T.toSensei : T.toNinja}</button>` : ''}
        <button id="home">${T.home}</button></footer></section>`;
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = fn; };
    on('next', () => intro(stage + 1));
    on('again', () => { Sound.play('next'); begin(stage); });
    on('turn', () => { Sound.play('next'); review(won, ninja ? 'sensei' : 'ninja'); });
    on('home', title);
    live.textContent = '';
    scrollTo(0, 0);
    app.querySelector('.top').focus({ preventScroll: true });
  }
  function cleared() {
    if (run.stage === null) save.best = Q.length;
    else if (run.stage <= save.open) {
      save.clear = Math.max(save.clear, run.stage + 1);
      save.open = Math.max(save.open, Math.min(run.stage + 1, STAGES.length - 1));
    }
    store();
    Sound.play('clear');
    review(true);
  }

  title();
})();
