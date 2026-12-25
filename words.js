// 口にした時点でゲームオーバーになる言葉。どの場面でも、正誤より先に調べる。
//   crude : 日本人でも聞き取れる二語とその派生。相手に斬られる
//   banned: それ以外の、海外の放送や投稿で規制される言葉(卑語、差別語)。通信機が爆発する
(function (root) {
  // 一覧をそのまま載せないよう、ROT13 で書いてある。足すときも ROT13 で書く。最後の s はあってもなくても当たる
  const LIST = ('avttre avttn puvax tbbx fcvp fcvpx xvxr jrgonpx cnxv wnc enturnq gbjryurnq pbba qnexvr '
    + 'snttbg snt qlxr genaal furznyr ergneq ergneqrq zvqtrg fcnfgvp '
    + 'phag ovgpu ovgpurf ovgpul nffubyr nefrubyr qvpx qvpxurnq pbpx pbpxfhpxre chffl chffvrf juber fyhg onfgneq jnaxre gjng cevpx')
    .replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)).split(' ');
  const SET = new Set(LIST);
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
  const CRUDE = [
    /f[uv]c+k|fu+c+k/, /^f(uk|ack)(s|er|ing|in|ed|you)?$/, /^(mother)?f(ck|[ux*]+[cx*]+k+|\*k)(s|er|ers|ed|in|ing|you|off|up)?$/, /^f\*{2,}$/,
    /^(bull|horse|holy|dip|bat|ape|dog)?s[hx*]+[ix*]+t+(s|ty|tier|ting|hole|head|face)?$/, /^sh?\*{2,}$/,
    /^(ファック|ファッキン|ファッキング|シット)(ユー)?$/,
  ];
  function kindOf(raw) {
    const w = raw.normalize('NFKC').toLowerCase().replace(/['’]s$/, '').replace(/^[^\p{L}\d@$*]+|[^\p{L}\d*]+$/gu, '').replace(/[013457@$!]/g, c => LEET[c]);
    if (!w) return null;
    if (CRUDE.some(r => r.test(w))) return 'crude';
    // 音声認識は、規制語を頭文字と * に置き換えて返す
    const star = w.match(/^([a-z]+)\*{2,}[a-z]*$/);
    if (SET.has(w) || SET.has(w.replace(/s$/, '')) || (star && LIST.some(x => x.startsWith(star[1])))) return 'banned';
    return null;
  }
  // f.u.c.k や f u c k のように、一文字ずつ区切った並びはつないで調べる
  const join = text => String(text).normalize('NFKC').replace(/(?<![a-z\d])[a-z@$*](?:[\s._-]+[a-z@$*]){2,}(?![a-z\d])/gi, m => { const one = m.replace(/[\s._-]/g, ''); return kindOf(one) ? one : m; });
  const CUT = /([\s,.?;:"“”()/、。？！-]+)/;
  // 両方あるときは爆発を優先する
  function check(text) {
    const ks = join(text).split(CUT).map(kindOf);
    return ks.includes('banned') ? 'banned' : ks.includes('crude') ? 'crude' : null;
  }
  // 画面に出すときの伏せ字
  function bleep(text) {
    return join(text).split(CUT).map(p => {
      const k = kindOf(p);
      return k === 'crude' ? (/^f|ファ|moth/i.test(p) ? 'fxxk' : 'sxxt') : k ? '■■■■' : p;
    }).join('');
  }
  const api = { check, bleep, LIST };
  if (typeof module !== 'undefined') module.exports = api; else root.Words = api;
})(typeof window !== 'undefined' ? window : globalThis);
