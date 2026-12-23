// マイク入力。ブラウザの音声認識(Web Speech API)で英語を文字にする。
// 認識側が文法を直してしまうことがあるので、結果は候補ごと返し、判定には直接回さない。
(function () {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let now = null;
  function stop() {
    const r = now;
    now = null;
    if (r) { r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch { /* すでに止まっている */ } }
  }
  // on: { live(途中の文), done(候補の配列), fail(理由), end() }
  function start(on) {
    stop();
    const r = now = new Rec();
    let got = false;
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    r.onresult = e => {
      const last = e.results[e.results.length - 1];
      if (!last.isFinal) return on.live([...e.results].map(x => x[0].transcript).join(' ').trim());
      got = true;
      const head = [...e.results].slice(0, -1).map(x => x[0].transcript.trim()).join(' ');
      on.done([...new Set([...last].map(a => `${head} ${a.transcript.trim()}`.trim()).filter(Boolean))]);
    };
    r.onerror = e => { if (!got) { got = true; on.fail(e.error); } };
    r.onend = () => { if (now === r) now = null; if (!got) on.fail('no-speech'); on.end(); };
    try { r.start(); } catch { stop(); on.fail('start'); on.end(); }
  }
  window.Voice = { ok: !!Rec, start, stop, on: () => !!now };
})();
