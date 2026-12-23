// 画面と進行。判定は judge.js、問題は questions.js、絵は art.js、音は sound.js。
(function () {
  const { Q, STAGES, TAGS } = window.Data;
  const slotsOf = s => s.slots || [1, 1, 2, 2, 3];   // 標的の前に出す相手の格の並び
  const EYES = 14;           // 待つあいだに開いていく目の数
  const BURN = 45;           // 黙っていると無言とみなすまでの秒数(入力中は止まる)
  const KEY = 'japanglish-v1';
  const app = document.getElementById('app'), cutBox = document.getElementById('cut'), live = document.getElementById('live');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => s.replace(/[{}]/g, '').replace(/ +/g, ' ').replace(/ ([.,?!])/g, '$1').trim();
  const mark = s => esc(s).replace(/\{([^}]*)\}/g, (_, w) => w ? `<mark>${w}</mark>` : '<i role="img" aria-label="ここが空いている"></i>');
  const tone = stage => { const t = stage === null ? '#ffd21f' : STAGES[stage].tone; document.documentElement.style.setProperty('--tone', t); return t; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ───── 記録
  const save = Object.assign({ open: 0, clear: 0, deaths: 0, best: 0, seen: [], missed: [], mute: false }, (() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  })());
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
    stop();
    run = cur = null;
    tone(null);
    const all = save.clear >= STAGES.length;
    app.innerHTML = `<section class="title">
      <div class="poster ready">${Art.title()}<h1>Japanglish</h1></div>
      <div class="menu"><div>
        <div><h2>あなたは、<wbr>日本に潜入した<wbr>外国のスパイ</h2>
          <p class="lead">顔だちのおかげで、日本人として暮らせている。気をつけるのは英語だけだ。この国では、誰もが Japanglish で話しかけてくる。</p>
          <ul class="rules">
            <li>日本人らしい<b>間違った英語</b>で答える。</li>
            <li><b>完璧な英語</b>を話すと、スパイだとバレて斬られる。</li>
            <li>話す必要のない場では<b>無言</b>が正解。口を開くとバレる。</li>
            <li>答えるべき場で黙っていても、バレる。</li>
          </ul></div>
        <div><h3>任務</h3><div class="gates">
          ${STAGES.map((s, i) => `<button data-stage="${i}" style="--t:${s.tone}" class="${i === Math.min(save.open, STAGES.length - 1) && !all ? 'main' : ''}" ${free(i) ? '' : 'disabled'}><i>${i + 1}</i><span>${s.name}</span><small>${i < save.clear ? '完了' : i <= save.open ? '開始' : save.dev ? '開発用' : '指令待ち'}</small></button>`).join('')}
          ${all || save.long || save.dev ? `<button data-all class="${all ? 'main' : ''}" style="--t:#ffd21f"><i>${Q.length}</i><span>長期潜入（全問を続けて）</span><small>最高 ${save.best}問</small></button>` : ''}
        </div></div>
        <div class="stat"><span>バレた回数 ${save.deaths}　／　出会った場面 ${save.seen.length} / ${Q.length}</span><button id="dev" aria-pressed="${!!save.dev}">開発モード：${save.dev ? '入' : '切'}</button><button id="mute">${save.mute ? '音を出す' : '音を消す'}</button></div>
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
      e.target.textContent = save.mute ? '音を出す' : '音を消す';
      Sound.play('next');
    };
  }

  // ───── 任務の指令書
  function intro(stage) {
    const s = STAGES[stage], aim = s && Q.find(q => q.id === s.target);
    tone(stage);
    Sound.play('next');
    app.innerHTML = `<section class="intro"><div class="edict">
      <div class="id"><div>${aim ? Art.badge(aim.who, `標的の${aim.role}`) : Art.badge()}</div><dl><dt>${aim ? '標的' : '潜入するのは'}</dt><dd>${aim ? aim.role : 'あなた'}</dd><dt>バレた回数</dt><dd>${save.deaths}回</dd></dl></div>
      <div class="order"><p>${s ? `本部からの指令 ${stage + 1}` : '本部からの最後の指令'}</p><h2>${s ? s.name : '長期潜入'}</h2>
      <p class="big">${s ? s.edict : '一度もバレずに、全ての場面を切り抜けろ。'}</p>
      <p>${s ? 'はじめは、身近な人との会話から。進むほど、相手が偉くなる。' : '六つの任務の場面が、身近な相手から偉い相手へと順に出る。'}</p>
      <ul class="rules">
        ${s && s.rule ? `<li>${s.rule}</li>` : ''}
        <li>${s ? slotsOf(s).length + Q.filter(q => q.s === stage && q.rank > 3).length : Q.length}の場面を切り抜ければ完了。一度でもバレたら、最初から。</li>
        <li>黙っていると、まわりの目が開いていく。開ききると、無言とみなす。${s && s.burn ? 'この任務では、いつもより早い。' : ''}入力しているあいだは止まる。</li>
        <li>相手が聞き取れない英語では、バレない。言い直せる。</li>
        ${Voice.ok ? '<li>マイクでも答えられる。声は、ブラウザの音声認識サービスが文字にする。</li>' : ''}
      </ul>
      <div class="row"><button class="main" id="go">潜入する</button><button id="back">表紙へ戻る</button></div></div>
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
    const cells = s ? `<ol aria-label="${run.list.length}問中 ${run.i + 1}問目">${run.list.map((_, i) => `<li class="${i < run.i ? 'done' : i === run.i ? 'now' : ''}"></li>`).join('')}</ol>` : `<ol><span>${run.i + 1} / ${run.list.length}</span></ol>`;
    app.innerHTML = `<section class="play" id="play">
      <header class="bar"><strong>${s ? s.name : '長期潜入'}</strong>${cells}<button id="mute">${save.mute ? '音を出す' : '音を消す'}</button><button id="quit">やめる</button></header>
      <div class="scene" id="scene"><div class="say" id="say"><p lang="en">${esc(q.line)}</p>${q.ja ? `<small>${esc(q.ja)}</small>` : ''}</div>${Art.scene(q, tone(run.stage))}</div>
      <div class="panel">
        <div class="eyes" id="eyes" role="img" aria-label="黙っていると開いていく、まわりの目">${'<i></i>'.repeat(EYES)}</div>
        <p class="situ">${esc(q.situ)}</p>
        <p class="want"><small>頭に浮かんだこと</small>「${esc(q.want)}」</p>
        <p class="use"><small>使う単語</small>${q.use.split(' / ').map(u => `<button type="button" lang="en">${esc(u)}</button>`).join('')}</p>
        <form id="form" autocomplete="off">
          <input id="answer" lang="en" type="text" maxlength="120" placeholder="英語で言うなら……" aria-label="英語で答える" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send">
          ${Voice.ok ? '<button type="button" id="mic" aria-label="マイクで答える" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2" width="7" height="12.5" rx="3.5" fill="currentColor"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22M8 22h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' : ''}
          <button class="main" id="speak">口に出す</button><button type="button" id="hush">無言を貫く</button>
        </form>
        <p class="hear" id="hear"></p>
      </div></section>`;
    const burn = (s && s.burn) || BURN;
    cur = { q, left: burn, tries: 0, over: false };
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
    if (mic) mic.onclick = () => { if (!cur.over) listen(mic, put); };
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
  const DEAF = {
    'not-allowed': 'マイクが許可されていません。ブラウザの設定で許可すると使えます。',
    'service-not-allowed': 'このブラウザでは音声認識が使えません。Chrome か Edge で試してください。',
    'audio-capture': 'マイクが見つかりません。',
    'network': '音声認識につながりません。Chrome か Edge で、ネットにつないで試してください。',
    'no-speech': '声が聞こえませんでした。もう一度マイクを押してください。',
  };
  function listen(mic, put) {
    const idle = () => { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); };
    if (Voice.on()) { Voice.stop(); idle(); return hear(''); }
    put('');
    mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true');
    hear('聞いています。英語でどうぞ。', true);
    Voice.start({
      live: put,
      done: list => {
        put(list[0]);
        hear('こう聞こえました。違っていたら直して、「口に出す」を押してください。', true);
        const more = list.slice(1, 4);
        if (!more.length) return;
        const box = document.createElement('span');
        box.className = 'alt'; box.append('ほかの候補');
        more.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.lang = 'en'; b.textContent = t; b.onclick = () => { if (!cur.over) put(t); }; box.append(b); });
        document.getElementById('hear').append(box);
      },
      fail: why => { put(''); hear(DEAF[why] || '音声認識を始められませんでした。文字で答えてください。'); },
      end: idle,
    });
  }
  // 手本の頭文字だけを見せる
  const veil = q => plain(q.say).replace(/[A-Za-z']+/g, w => w[0] + '＿'.repeat(Math.min(w.length - 1, 5)));

  function speak(text) {
    Voice.stop();
    const mic = document.getElementById('mic');
    if (mic) { mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); }
    const q = cur.q, r = Judge.judge(q, text);
    if (r.kind === 'empty') return hear('口に出す言葉を入力するか、「無言を貫く」を選んでください。');
    if (r.kind === 'japanglish') return pass(text.trim(), r.tags);
    if (['perfect', 'talk', 'native', 'crude', 'banned'].includes(r.kind)) return die(r.kind, text.trim(), r.tags);
    cur.tries++;
    Sound.play('huh');
    const why = {
      ja: '相手は首をかしげた。英語で答えること。',
      short: '相手は続きを待っている。文にして答えること。',
      typo: `相手「${r.word}？ ${r.guess} のこと？」`,
      none: '相手「Pardon?」　通じていない。別の言い方で答えること。',
    }[r.why];
    const tip = cur.tries >= 2 ? `　手がかり: ${veil(q)}` : '';
    hear(why + tip);
    const input = document.getElementById('answer');
    input.focus(); input.select();
  }
  function quiet() {
    if (cur.over) return;
    if (cur.q.silent) pass('', []); else die('mute', '');
  }

  const PRAISE = ['相手は、少しも疑っていない。', '本部「見事だ。どこから見ても日本人だ」', '相手は笑顔でうなずいた。', '本部「いいぞ。文法が泣いている」', '相手は、あなたの英語に安心したようだ。'];
  const HUSHED = ['何も言わないあなたを、誰も怪しまなかった。', '本部「よく黙った」', '相手の意識は、もうあなたから離れている。'];
  function pass(text, tags) {
    cur.over = true; stop();
    const q = cur.q;
    run.log.push({ q, text, tags, kind: 'pass' });
    save.missed = save.missed.filter(id => id !== q.id); store();
    lock();
    const scene = document.getElementById('scene');
    scene.classList.remove('ready'); scene.classList.add('ok');
    scene.insertAdjacentHTML('beforeend', '<div class="stamp" aria-hidden="true">セーフ</div>');
    const set = q.silent ? HUSHED : PRAISE;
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
  const HQ = 'その言葉は、どこの国でも許されない。通信機はこちらで爆破した。おまえの任務は終わりだ。頭を冷やして出直せ！';
  function explode(text, mine) {
    document.getElementById('scene').classList.add('booming');
    document.getElementById('say').innerHTML = '<small>司令からの通信</small><p>今、何と言った！</p>';
    live.textContent = `通信機が爆発した。GAME OVER。司令「${HQ}」`;
    Sound.play('boom');
    setTimeout(() => { if (run === mine) gameOver(text, mine, HQ); }, 2200);
  }
  function gameOver(text, mine, hq) {
    cutBox.innerHTML = `<p class="over" lang="en">GAME OVER</p><p class="last">最後の一言　<b lang="en">${text ? esc(Words.bleep(text)) : '……'}</b></p>${hq ? `<p class="hq"><small>司令からの通信</small>「${hq}」</p>` : ''}`;
    cutBox.setAttribute('aria-hidden', 'true');
    cutBox.hidden = false;
    Sound.play('over');
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      cutBox.hidden = true; cutBox.innerHTML = ''; cutBox.onclick = null;
      if (run === mine) review(false);
    };
    setTimeout(end, hq ? 6500 : 2600);
    setTimeout(() => { if (!done) cutBox.onclick = end; }, 500);
  }

  // ───── 解説
  // 一枚目は忍者が Japanglish を、二枚目は先生が正しい英語を教える
  // 斬られたときの忍者の一言。実際にやった失敗だけに突っ込む
  function scold({ q, kind, text }) {
    if (kind === 'mute') return 'たわけ！ 答えるべき所で黙るやつがあるか。間違った英語でよいから、堂々と口に出せ。';
    if (kind === 'crude') return '「fxxk」「sxxt」ぐらい日本人でも聞き取れるわ！';
    if (kind === 'banned') return '拙者が斬る前に、耳から火を噴きおった……。その言葉は、日本でも異国でも口にしてはならぬ。司令が怒るのも当然じゃ。';
    if (kind === 'talk' || kind === 'native' || q.hit.test(Judge.normalize(text))) return q.boo;
    return 'たわけ！ 一つも間違えずに答えおって。そんな英語をすらすら話す日本人がおるか。';
  }
  const said = e => e.text ? `<b lang="en">${esc(Words.bleep(e.text))}</b>` : '<b>（無言）</b>';
  const scene = q => `<p class="where">${esc(q.situ)}</p><p class="q">${q.line === '……' ? '' : `<span lang="en">${esc(q.line)}</span>　→　`}「${esc(q.want)}」</p>`;
  function ninjaCard(e) {
    const { q } = e;
    const note = e.kind === 'perfect' ? '完璧な英語' : e.kind === 'crude' ? '下品な言葉' : e.kind === 'banned' ? '規制される言葉' : e.kind === 'native' ? '英語本来の言葉を使った' : e.kind === 'talk' ? '口を開いた' : e.kind === 'mute' ? '答えなかった' : q.silent ? 'よくぞ黙った' : `技「${e.tags.map(t => TAGS[t][0]).join('」「')}」`;
    return `<article class="card">${scene(q)}
      <p class="you"><span>おぬしの答え</span>${said(e)}<span>${note}</span></p>
      ${q.silent ? `<div class="talk"><h4>正解は、無言</h4><p>${esc(q.why)}</p></div>` : ''}
      <div class="talk"><h4>${q.silent ? 'どうしても口にするなら' : 'これが正解じゃ'}</h4><p class="en" lang="en">${mark(q.say)}</p><p>${esc(q.jw)}</p></div></article>`;
  }
  function senseiCard(e) {
    const { q } = e;
    const tags = e.tags.length ? `<ul class="tags">${e.tags.map(t => `<li><b>${TAGS[t][0]}</b>　${TAGS[t][1]}</li>`).join('')}</ul>` : '';
    return `<article class="card">${scene(q)}
      <p class="you"><span>あなたの答え</span>${said(e)}${e.kind === 'perfect' ? '<span>英語としては、満点です</span>' : ''}</p>${tags}
      <div class="talk"><h4>${q.silent ? '英語で言うなら' : '正しい英語'}</h4><p class="en" lang="en">${mark(q.right)}</p><p>${esc(q.ew)}</p>
        ${q.ex ? `<p class="ex">例　<b lang="en">${esc(q.ex[0])}</b><br>${esc(q.ex[1])}</p>` : ''}</div>
      ${q.fix ? `<div class="fix"><h4>相手の英語も、直してみましょう</h4><p class="en" lang="en">${mark(q.fix)}</p><p>${q.lt.map(t => `<b>${TAGS[t][0]}</b>　${TAGS[t][1]}`).join('<br>')}</p></div>` : ''}</article>`;
  }
  function review(won, page = 'ninja') {
    const { stage, log } = run, s = STAGES[stage], last = log[log.length - 1];
    const passed = log.filter(e => e.kind === 'pass'), ninja = page === 'ninja', card = ninja ? ninjaCard : senseiCard;
    const final = won && (stage === null || stage === STAGES.length - 1);
    const secret = s ? `教えておいてやる。この任務の極意は、<b>${s.theme}</b>じゃ。` : '';
    let head, speech;
    if (!ninja) {
      head = '正しい英文法の時間です';
      speech = won ? 'おつかれさまでした。忍者さんのお話は、この国の外では忘れてくださいね。ここからは、どこでも通じる英語を一緒に見ていきましょう。'
        : last.kind === 'perfect' ? 'こわかったですね。でも、あなたの英語は正しかったんですよ。なぜ正しいのかを、一緒に確かめましょう。'
        : last.kind === 'crude' ? 'その言葉は、英語圏でも人前では避けられています。相手を怒らせてしまうこともありますよ。ここでは、安心して使える英語を見ていきましょう。'
        : last.kind === 'banned' ? 'その言葉は、人を深く傷つけたり、放送で禁じられたりしているものです。知らずに使わないよう、気をつけてくださいね。では、ふつうの英語に戻りましょう。'
        : last.kind === 'native' ? 'こわかったですね。言葉の選び方は、英語として合っていましたよ。残りは文法です。一緒に見ていきましょう。'
        : 'こわかったですね。もう大丈夫ですよ。日本の外でも通じる英語を、一緒に見ていきましょう。';
    } else if (!won) { head = last.kind === 'banned' ? '通信機が爆発した' : '<span lang="en">You are spy!</span>'; speech = scold(last); }
    else if (stage === null) { head = `${Q.length}の場面を、全て切り抜けた`; speech = '……認めよう。おぬしは、もうどこから見ても日本人じゃ。拙者が教えることは、何もない。'; }
    else { head = `任務${stage + 1}「${s.name}」完了`; speech = `ふん、少しは見どころがある。まあ、拙者の教えがよいのじゃな。${secret}`; }
    const story = !ninja || !won ? '' : stage === null ? '<p class="story">本部から通信が入った。「長いあいだ、ご苦労だった。もう帰ってこい」<br>あなたは答えた。"I am Japanese people." 本部は、それきり黙った。</p>'
      : final ? `<p class="story">あなたは本部に報告を送った。"Mission is finish. I go to home."<br>返事はすぐに来た。「誰だ、お前は。本物の工作員を出せ」<br>ここまでにバレた回数は${save.deaths}回。「長期潜入」が選べるようになりました。</p>`
      : stage === STAGES.length - 2 ? '<p class="story">帰国の船に足をかけたとき、将軍が笑って手招きした。"You are true samurai. Come to my castle!"<br>本部からも通信が入った。「帰国は取り消しだ。城へ行け」</p>' : '';
    const rest = passed.map(card).join('');
    app.innerHTML = `<section class="review ${page} ${won ? '' : 'dead'}">
      <header class="top" tabindex="-1"><div class="who">${ninja ? Art.ninja() : Art.sensei()}</div><div><h2>${head}</h2><p class="speech">${speech}</p>${story}</div></header>
      <div class="list">
        ${won ? '' : `<h3>${ninja ? last.kind === 'banned' ? 'おぬしが爆発した場面' : 'おぬしが斬られた場面' : last.kind === 'banned' ? '爆発してしまった場面' : '斬られてしまった場面'}</h3>${card(last)}`}
        ${!passed.length ? '' : passed.length > 8 ? `<details><summary>切り抜けた場面（${passed.length}）</summary>${rest}</details>` : `<h3>切り抜けた場面</h3>${rest}`}
      </div>
      <footer class="foot row">
        ${won && stage !== null && stage < STAGES.length - 1 ? `<button class="main" id="next">任務${stage + 2}へ進む</button>` : `<button class="main" id="again">${won ? 'もう一度潜入する' : '最初からやり直す'}</button>`}
        <button class="turn" id="turn">${ninja ? '正しい英文法の解説へ' : '忍者の解説へ戻る'}</button>
        <button id="home">表紙へ</button></footer></section>`;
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
