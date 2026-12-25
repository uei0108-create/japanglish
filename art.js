// 絵はすべて SVG。場面(背景) + 相手 + 自分(スパイ)の後ろ姿 を重ねて一枚にする。
// 背景は任務の色と墨の二色に落とし、人物だけを色つきで見せる。
(function () {
  const C = { ai: '#174a86', kon: '#0d2748', mizu: '#a7d0e6', shiro: '#ffffff', shu: '#dc3b24', shuD: '#a92614', ki: '#f0b93e', matsu: '#2f6f57', cha: '#7b4a32', chaD: '#55301f', hai: '#c9d6df', haiD: '#8ea3b3', sumi: '#151a24' };
  const rect = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
  const poly = (p, f) => `<polygon points="${p}" fill="${f}"/>`;
  const path = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const line = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const circ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const grad = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  const sky = (id, a, b, c) => `<defs>${grad(id, a, b, c)}</defs>${rect(0, 0, 800, 450, `url(#${id})`)}`;
  const wall = (c, f = C.cha, y = 350) => rect(0, 0, 800, y, c) + rect(0, y, 800, 450 - y, f) + rect(0, y - 8, 800, 8, 'rgba(0,0,0,.18)');
  const win = (x, y, w, h, c = C.mizu) => rect(x - 7, y - 7, w + 14, h + 14, '#fff') + rect(x, y, w, h, c) + poly(`${x},${y + h} ${x + w * .55},${y} ${x + w * .8},${y} ${x + w * .25},${y + h}`, 'rgba(255,255,255,.35)') + rect(x + w / 2 - 3, y, 6, h, '#fff');
  const tree = (x, y, s = 1, c = C.matsu) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-7, 0, 14, 90, C.chaD)}${path('M-70 20 q10 -50 45 -45 q10 -45 50 -25 q50 0 45 50 q-20 28 -70 22 q-50 8 -70 -2z', c)}${path('M-60 22 q30 12 60 4 q45 6 66 -10 q-6 14 -26 16 q-60 12 -100 -10z', 'rgba(0,0,0,.2)')}</g>`;
  const shoji = (x, y, w, h) => rect(x, y, w, h, C.chaD) + rep(3, i => rep(4, j => rect(x + 6 + i * (w - 6) / 3, y + 6 + j * (h - 6) / 4, (w - 6) / 3 - 6, (h - 6) / 4 - 6, '#fdfdf6')));
  const lantern = (x, y, t = '') => rect(x - 1, y - 40, 2, 20, C.sumi) + rect(x - 14, y - 22, 28, 6, C.sumi) + `<ellipse cx="${x}" cy="${y + 8}" rx="24" ry="28" fill="${C.shu}"/><ellipse cx="${x + 6}" cy="${y + 8}" rx="14" ry="28" fill="rgba(255,255,255,.14)"/>` + rect(x - 12, y + 34, 24, 6, C.sumi) + (t ? `<text x="${x}" y="${y + 16}" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">${t}</text>` : '');
  const town = () => rep(6, i => { const x = i * 145 - 30, h = [150, 200, 130, 220, 170, 140][i]; return rect(x, 340 - h, 130, h, ['#d8e6ee', '#b9d0df', '#eef4f7', '#a9c5d6', '#dbe7ee', '#bcd2df'][i]) + rep(3, a => rep(Math.floor(h / 45), b => rect(x + 16 + a * 36, 356 - h + b * 42, 20, 24, i % 2 ? '#e9f3f8' : '#8fb2c8'))); });
  const board = (x, y, w, h, t, f = C.ai) => rect(x, y, w, h, f, 4) + `<text x="${x + w / 2}" y="${y + h * .7}" text-anchor="middle" font-size="${h * .55}" font-weight="800" fill="#fff">${t}</text>`;

  const BG = {
    street: () => sky('s1', '#2f7ab8', '#a7d4ea', '#eaf6fb') + town() + rect(0, 338, 800, 112, '#9fb0bc') + rect(0, 338, 800, 8, '#e8eef2') + rep(5, i => rect(40 + i * 170, 408, 90, 9, '#fff')) + board(26, 210, 104, 46, 'STORE', C.matsu),
    rain: () => sky('s2', '#3c5872', '#7f9bb0', '#b5c6d2') + town() + rect(0, 338, 800, 112, '#637a8c') + rect(0, 0, 800, 74, C.kon) + rep(20, i => poly(`${i * 42 - 10},74 ${i * 42 + 32},74 ${i * 42 + 11},88`, C.kon)) + rep(46, i => { const x = (i * 97) % 820, y = 90 + (i * 53) % 330; return line(`M${x} ${y} l-7 26`, 'rgba(255,255,255,.55)', 2.4); }),
    airport: () => wall('#dbeaf2', '#b7c7d2') + win(40, 90, 320, 190, '#8cc4e4') + path('M80 218 l150 -22 q30 -4 40 8 q-6 12 -36 14 l-146 14z', '#fff') + poly('150,212 190,212 150,250 134,250', C.shu) + poly('82,216 72,180 92,180 108,212', C.shu) + board(480, 60, 250, 44, 'ARRIVALS') + rep(3, i => rect(480, 114 + i * 26, 250, 20, C.kon) + rect(490, 121 + i * 26, 90 + i * 20, 6, C.ki)) + rect(0, 390, 800, 60, C.ai),
    room: () => wall('#f2ead9', '#c99d5f') + win(40, 80, 130, 130) + rect(360, 70, 110, 80, C.chaD) + rect(368, 78, 94, 64, C.mizu) + poly('368,142 410,96 440,142', C.ai) + rect(660, 150, 110, 200, C.cha) + rep(4, i => rect(668, 160 + i * 46, 94, 38, C.chaD) + rep(5, j => rect(674 + j * 16, 168 + i * 46, 11, 30, [C.shu, C.ki, C.mizu, C.matsu, '#fff'][(i + j) % 5]))) + rect(0, 396, 800, 54, C.cha),
    party: () => wall('#7a2230', '#4b1620') + rep(9, i => circ(50 + i * 90, 46 + (i % 2) * 14, 10, C.ki)) + line('M0 30 Q400 90 800 30', C.ki, 2) + rep(3, i => rect(30 + i * 300, 100, 130, 180, '#93303f') + rect(42 + i * 300, 112, 106, 156, '#a43c4c')) + `<ellipse cx="400" cy="420" rx="400" ry="42" fill="#fff"/>` + rep(5, i => rect(70 + i * 165, 372, 20, 26, C.ki) + rect(78 + i * 165, 398, 4, 18, C.hai)),
    engawa: () => sky('s3', '#071a36', '#174a86', '#5f95bf') + circ(420, 104, 54, '#fdf6d0') + circ(404, 92, 9, '#eadfae') + circ(436, 118, 13, '#eadfae') + rep(18, i => circ((i * 71) % 800, 20 + (i * 37) % 170, 1.8, '#fff')) + tree(90, 240, 1.3, '#143d3a') + tree(730, 230, 1.5, '#143d3a') + rect(0, 350, 800, 100, C.cha) + rep(5, i => rect(0, 368 + i * 20, 800, 3, C.chaD)) + rect(0, 0, 26, 450, C.chaD) + rect(774, 0, 26, 450, C.chaD),
    office: () => wall('#e6eef3', '#5b7185') + rep(3, i => win(50 + i * 250, 60, 180, 130, '#86bede')) + rep(3, i => poly(`${60 + i * 250},190 ${60 + i * 250},130 ${100 + i * 250},130 ${100 + i * 250},100 ${140 + i * 250},100 ${140 + i * 250},190`, '#5d93b6')) + rect(0, 380, 800, 70, '#f8fafb') + rect(0, 380, 800, 7, C.haiD) + rect(400, 340, 70, 42, C.sumi, 4) + rect(406, 346, 58, 30, C.mizu),
    clinic: () => wall('#eaf5f4', '#a5cdc7') + rect(40, 70, 120, 150, '#fff') + rep(4, i => `<text x="100" y="${108 + i * 30}" text-anchor="middle" font-size="${32 - i * 6}" font-weight="700" fill="${C.sumi}">${['C', 'O C', 'C O C', 'O C O C'][i]}</text>`) + win(360, 80, 110, 120) + rect(680, 110, 90, 240, '#fff') + rect(712, 140, 26, 70, C.shu) + rect(690, 162, 70, 26, C.shu) + rect(0, 392, 800, 58, '#fff') + rect(0, 392, 800, 6, C.haiD),
    station: () => sky('s4', '#7fb6d6', '#dcedf5') + rect(0, 0, 800, 58, C.kon) + rect(0, 150, 800, 190, '#eef3f6') + rect(0, 232, 800, 24, C.matsu) + rep(6, i => rect(24 + i * 135, 170, 96, 56, '#4a7391', 5)) + rect(395, 160, 4, 180, C.haiD) + rect(0, 340, 800, 110, '#a9b6bf') + rect(0, 352, 800, 12, C.ki) + board(330, 66, 150, 40, '駅 STATION'),
    counter: () => wall('#f6f1e2', '#8b6a4a') + board(40, 40, 330, 50, '?  INFORMATION', C.matsu) + rep(6, i => rect(50 + i * 54, 116, 42, 60, [C.mizu, C.shu, C.ki, C.ai, '#fff', C.matsu][i]) + rect(56 + i * 54, 124, 30, 8, 'rgba(255,255,255,.7)')) + win(420, 90, 80, 110) + rect(0, 380, 800, 70, C.cha) + rect(0, 380, 800, 10, C.ki),
    park: () => sky('s5', '#3f92c9', '#bfe2f1', '#f2fafc') + circ(120, 90, 34, '#fff') + circ(160, 84, 44, '#fff') + circ(206, 96, 30, '#fff') + path('M0 300 Q200 240 420 290 T800 270 V450 H0z', '#7fb77a') + path('M0 350 Q300 320 800 350 V450 H0z', '#5f9e66') + tree(70, 210, 1.5) + tree(420, 220, 1.1) + tree(745, 190, 1.7),
    cafe: () => wall('#3f6e63', '#6a4630') + win(40, 80, 110, 150, '#cfe6ee') + rect(350, 90, 130, 100, '#22392f') + rep(4, i => rect(364, 106 + i * 20, 100 - (i % 2) * 34, 5, '#dfe9df')) + rep(3, i => rect(120 + i * 270, 0, 4, 40, C.sumi) + poly(`${92 + i * 270},66 ${152 + i * 270},66 ${134 + i * 270},36 ${110 + i * 270},36`, C.ki)) + `<ellipse cx="400" cy="424" rx="380" ry="40" fill="${C.chaD}"/><ellipse cx="400" cy="416" rx="380" ry="40" fill="${C.cha}"/>` + rect(396, 384, 40, 28, '#fff', 6) + `<ellipse cx="416" cy="385" rx="20" ry="5" fill="${C.chaD}"/>`,
    restaurant: () => wall('#f3e3c3', '#6a4630') + rect(0, 52, 800, 12, C.chaD) + rep(5, i => rect(20 + i * 156, 64, 140, 74, C.ai) + `<text x="${90 + i * 156}" y="116" text-anchor="middle" font-size="42" font-weight="800" fill="#fff">${'うなぎ寿司'[i]}</text>`) + rep(4, i => rect(350 + i * 32, 170, 24, 90, '#fffdf4') + rect(359 + i * 32, 180, 6, 66, C.sumi)) + rect(0, 386, 800, 64, C.cha) + rect(0, 386, 800, 8, C.ki),
    library: () => wall('#e8dfcf', '#6d4a33') + rep(4, i => rect(20 + i * 200, 40, 170, 310, C.cha) + rep(4, r => rect(30 + i * 200, 52 + r * 74, 150, 62, C.chaD) + rep(9, b => rect(33 + i * 200 + b * 16, 60 + r * 74 + (b * r) % 3 * 5, 13, 54 - (b * r) % 3 * 5, [C.ai, C.shu, C.ki, C.matsu, C.mizu, '#eee'][(b * 5 + r + i) % 6])))) + rect(0, 392, 800, 58, C.chaD),
    festival: () => sky('s6', '#0b1d3d', '#3c3f78', '#d66a4d') + poly('0,340 120,240 240,340', '#1b2850') + poly('180,340 400,190 640,340', '#14203f') + rect(0, 338, 800, 112, '#2a2233') + line('M0 40 Q200 96 400 50 T800 44', C.sumi, 3) + rep(8, i => lantern(50 + i * 100, 92 + (i % 2) * 14, '祭')),
    beach: () => sky('s7', '#2c8ccc', '#a9dcf0') + circ(110, 90, 40, '#fff6c8') + rect(0, 230, 800, 120, C.ai) + rep(9, i => path(`M${i * 100 - 40} 262 q25 -22 50 0 q25 22 50 0 l0 8 q-25 20 -50 0 q-25 -20 -50 0z`, '#d9eef7')) + path('M0 340 Q200 310 420 338 T800 326 V450 H0z', '#f3dfae') + line('M430 400 L460 210', '#fff', 7) + path('M370 240 Q450 150 545 222z', C.shu) + path('M416 216 Q450 172 482 214z', '#fff'),
    market: () => sky('s8', '#4a9bd0', '#d4ebf5') + rep(3, i => rect(i * 280 - 10, 150, 250, 220, '#f4e4c6') + rep(5, j => path(`M${i * 280 - 20 + j * 54} 100 h54 v52 q-27 26 -54 0z`, j % 2 ? '#fff' : C.shu))) + rect(0, 366, 800, 84, C.cha) + rep(7, i => path(`M${20 + i * 116} 366 q44 -54 88 0z`, '#fffef8') + rect(12 + i * 116, 364, 104, 30, C.chaD, 4)) + board(330, 40, 130, 46, '米 RICE', C.matsu),
    police: () => wall('#cfdbe4', '#56697a') + board(40, 40, 170, 46, 'POLICE', C.kon) + rect(330, 60, 160, 130, '#fff') + rep(3, i => rect(342 + i * 48, 74, 40, 48, C.haiD) + rect(342 + i * 48, 128, 40, 5, C.sumi)) + rect(346, 148, 128, 6, C.shu) + rect(346, 164, 90, 6, C.haiD) + rect(0, 388, 800, 62, '#8397a6') + rect(0, 388, 800, 7, '#fff'),
    elevator: () => rect(0, 0, 800, 450, '#8ea3b3') + rect(60, 60, 680, 390, '#c9d6df') + rect(396, 60, 8, 390, '#7d92a2') + poly('60,60 330,60 110,450 60,450', 'rgba(255,255,255,.3)') + rect(330, 8, 140, 42, C.sumi, 5) + `<text x="400" y="40" text-anchor="middle" font-size="30" font-weight="800" fill="${C.shu}">▲ 7</text>` + rect(0, 250, 60, 12, C.ki) + rect(740, 250, 60, 12, C.ki),
    cinema: () => rect(0, 0, 800, 450, '#0a1020') + rect(130, 24, 540, 230, '#dfeaf2') + rect(130, 24, 540, 30, '#0d1424') + rect(130, 224, 540, 30, '#0d1424') + circ(400, 140, 60, '#273244') + path('M330 224 q10 -66 70 -66 q60 0 70 66z', '#121a29') + rect(372, 130, 56, 10, C.shu) + poly('130,254 670,254 800,450 0,450', 'rgba(190,215,235,.12)') + rep(8, i => rect(i * 104 - 10, 350 + (i % 2) * 6, 88, 110, '#7a1f22', 18)),
    nursery: () => wall('#dff0f3', '#e9c79a') + rep(24, i => circ(30 + (i % 8) * 106, 40 + Math.floor(i / 8) * 90, 6, '#fff')) + rect(384, 0, 3, 60, C.haiD) + line('M340 70 Q385 50 430 70', C.haiD, 4) + circ(340, 92, 12, C.shu) + circ(385, 84, 12, C.ki) + circ(430, 92, 12, C.ai) + rect(330, 270, 150, 100, '#fff', 8) + rep(6, i => rect(344 + i * 23, 282, 6, 76, C.hai)) + circ(376, 264, 20, '#f5cfae') + path('M392 276 q50 -28 84 4 v12 h-90z', C.mizu) + `<text x="420" y="220" font-size="26" font-weight="800" fill="${C.ai}">z z</text>`,
    golf: () => sky('s9', '#4aa0d6', '#d9eff8') + path('M0 270 Q240 210 480 262 T800 240 V450 H0z', '#4f9a62') + path('M0 330 Q300 300 800 334 V450 H0z', '#79be78') + `<ellipse cx="430" cy="372" rx="17" ry="6" fill="${C.sumi}"/>` + rect(428, 190, 4, 182, '#fff') + poly('432,190 492,208 432,228', C.shu) + circ(376, 392, 8, '#fff') + tree(60, 190, 1.2) + tree(740, 180, 1.3),
    closet: () => rect(0, 0, 800, 450, '#0e0b10') + poly('90,0 480,0 480,450 90,450', '#f2ead9') + rect(90, 340, 390, 110, '#c99d5f') + rect(400, 90, 70, 110, C.mizu) + rect(480, 0, 320, 450, '#2a1c17') + rep(3, i => rect(500, 120 + i * 100, 300, 62, ['#7c96ab', '#b9c6cf', '#93525a'][i], 24)) + rect(0, 0, 90, 450, '#1c1311') + rect(82, 0, 8, 450, C.cha) + rect(480, 0, 8, 450, C.cha),
    alley: () => wall('#2a3550', '#1a2136') + circ(660, 70, 34, '#f6e7b0') + rep(3, i => rect(20 + i * 270, 130, 240, 220, '#6f7f92') + rep(8, j => rect(20 + i * 270, 152 + j * 25, 240, 4, '#566477')) + rep(5, j => path(`M${14 + i * 270 + j * 51} 96 h51 v36 q-25 20 -51 0z`, j % 2 ? '#e8e4da' : [C.matsu, C.shu, C.ai][i]))) + '<text x="410" y="290" text-anchor="middle" transform="rotate(-6 410 290)" font-size="62" font-weight="900" fill="#f0b93e">夜露死苦</text>' + rect(0, 350, 800, 100, '#3a4258') + rep(5, i => rect(40 + i * 170, 408, 90, 9, '#d8dce4')) + rect(268, 60, 8, 296, C.sumi) + rect(244, 52, 56, 14, C.sumi, 5) + poly('248,66 296,66 340,350 204,350', 'rgba(255,236,170,.16)'),
    temple: () => wall('#d9c9a8', '#9a7a4d') + shoji(30, 60, 150, 290) + shoji(330, 60, 150, 290) + rect(0, 0, 800, 44, C.chaD) + rect(660, 90, 100, 180, '#fffdf4') + circ(710, 176, 34, 'none') + line('M738 160 A32 32 0 1 0 742 184', C.sumi, 9) + rep(8, i => rect(i * 110 - 20, 380, 100, 70, '#b9b36d') + rect(i * 110 - 20, 380, 5, 70, C.matsu)),
    hall: () => rect(0, 0, 800, 450, '#2a1220') + poly('120,0 680,0 760,330 40,330', '#b9824a') + rep(7, i => rect(150 + i * 74, 0, 8, 330, '#94632f')) + rect(0, 330, 800, 120, '#5b3520') + rep(6, i => circ(400 + (i - 1) * 62, 300, 15, '#f0cba6') + path(`M${374 + (i - 1) * 62} 352 q0 -36 26 -36 q26 0 26 36z`, C.sumi)) + rect(0, 0, 60, 450, C.shuD) + rect(740, 0, 60, 450, C.shuD),
    attic: () => rect(0, 0, 800, 450, '#140f12') + poly('0,0 800,0 800,60 400,20 0,60', '#2d201b') + rep(6, i => rect(0, 90 + i * 64, 800, 56, i % 2 ? '#2b1e19' : '#33241d')) + rect(120, 130, 280, 300, '#f4d58c') + rect(120, 130, 280, 12, C.ki) + rect(110, 120, 300, 12, C.chaD) + rect(110, 120, 12, 320, C.chaD) + rect(398, 120, 12, 320, C.chaD),
    bar: () => wall('#24202e', '#3c2a26') + rect(40, 60, 440, 130, '#3a3346') + rep(14, i => rect(54 + i * 30, 92, 15, 62, [C.matsu, C.ki, C.shu, C.mizu][i % 4], 4) + rect(58 + i * 30, 76, 7, 18, C.hai)) + rect(40, 156, 440, 7, C.cha) + rect(0, 392, 800, 58, C.chaD) + rect(0, 386, 800, 9, C.cha) + rep(3, i => circ(150 + i * 250, 28, 13, '#ffe7a6')),
    shacho: () => sky('s11', '#141a2c', '#2c3a5c', '#6b7ea6') + rep(8, i => { const x = i * 104 - 14, h = [120, 180, 90, 210, 150, 110, 190, 130][i]; return rect(x, 350 - h, 92, h, '#0f1420') + rep(Math.floor(h / 30), a => rep(3, b => (a * 3 + b * 5 + i) % 4 ? rect(x + 12 + b * 26, 360 - h + a * 28, 16, 14, '#f6e7a8') : '')); }) + rep(5, i => rect(i * 200 - 6, 0, 12, 350, '#e8e2d6')) + rect(0, 0, 800, 16, '#e8e2d6') + rect(0, 346, 800, 104, '#4a2c22') + rect(0, 346, 800, 10, C.ki) + rect(384, 50, 74, 218, '#fffdf4') + rep(4, i => `<text x="421" y="${98 + i * 50}" text-anchor="middle" font-size="42" font-weight="900" fill="${C.sumi}">${'不眠不休'[i]}</text>`),
    kantei: () => wall('#e9ddc6', '#7a3a34') + rep(9, i => path(`M${i * 100 - 20} 0 h70 q14 180 0 350 h-70 q14 -170 0 -350z`, i % 2 ? '#a8493f' : '#96392f')) + rect(396, 60, 5, 290, C.ki) + circ(398, 56, 10, C.ki) + path('M401 70 q40 14 92 0 v96 q-50 16 -92 0z', '#fff') + circ(447, 122, 25, C.shu) + rect(0, 384, 800, 66, C.chaD) + rect(0, 384, 800, 8, C.ki) + rep(3, i => line(`M${40 + i * 26} 384 L${64 + i * 26} 336`, C.sumi, 6) + circ(66 + i * 26, 332, 9, C.sumi)),
    diet: () => rect(0, 0, 800, 450, '#6b4427') + rect(0, 0, 800, 120, '#8c5c36') + rect(300, 14, 200, 170, '#4a2c1a') + rect(316, 28, 168, 156, '#a23a34') + circ(400, 74, 22, C.ki) + rect(270, 150, 260, 56, '#5a371f') + rect(270, 150, 260, 8, C.ki) + rep(4, r => rep(11 - r, i => { const w = 58 + r * 16, x = 400 + (i - (10 - r) / 2) * (w + 16), y = 222 + r * 54; return circ(x, y - 8, 11 + r * 2, '#e9c39c') + path(`M${x - 24 - r * 4} ${y + 30} q2 -32 ${24 + r * 4} -32 q${22 + r * 4} 0 ${24 + r * 4} 32z`, r % 2 ? '#2b3040' : '#3b4254') + rect(x - w / 2, y + 20, w, 34, '#9a6a40') + rect(x - w / 2, y + 20, w, 6, '#c99a62'); })),
    castle: () => wall('#d9b45a', '#8f7a3c') + rep(6, i => rect(i * 134, 40, 130, 306, i % 2 ? '#e3c36c' : '#edd184') + rect(i * 134 + 130, 40, 4, 306, C.chaD)) + rect(0, 0, 800, 40, C.chaD) + line('M-10 300 Q120 250 210 190 T470 120', C.chaD, 20) + line('M210 190 Q250 130 330 110', C.chaD, 12) + rep(7, i => `<ellipse cx="${40 + i * 74}" cy="${226 - i * 22 + (i % 2) * 26}" rx="58" ry="22" fill="${C.matsu}"/>`) + circ(560, 110, 44, C.shu) + rep(5, i => rect(i * 170 - 20, 354, 164, 96, '#b9b36d') + rect(i * 170 - 20, 354, 6, 96, C.matsu)) + rect(330, 392, 150, 40, '#fffdf4') + rep(5, i => rect(350 + i * 24, 398, 5, 28, C.sumi)),
    duel: () => sky('s10', '#c7311c', '#f08a4b', '#ffe2a8') + circ(300, 190, 118, '#fff3d4') + path('M0 330 Q120 250 260 318 T560 300 T800 320 V450 H0z', '#3a1720') + rep(40, i => line(`M${i * 21} 450 q${(i % 5) * 4 - 8} -50 ${(i % 7) * 5 - 6} -${70 + (i * 13) % 46}`, i % 3 ? '#1d0d13' : '#5a2320', 5)),
  };

  // 相手。中心 x=0、頭の中心 y=-95
  const P = {
    spy: { skin: '#f1c8a2', hair: '#1b1719', style: 'side', top: '#3b4252', prop: 'tie' },
    stranger: { skin: '#edc39c', hair: '#2a2526', style: 'side', top: '#6b7280', prop: 'tie' },
    host: { skin: '#efc6a0', hair: '#4a4346', style: 'bun', top: '#b0567a', prop: 'apron' },
    neighbor: { skin: '#e9bc93', hair: '#8b8a8d', style: 'short', top: '#7a8b5a', prop: 'glasses' },
    friend: { skin: '#f4cfae', hair: '#33231f', style: 'wave', top: '#2f8f8a' },
    student: { skin: '#f0c7a1', hair: '#171518', style: 'short', top: '#20222c', prop: 'gakuran' },
    coworker: { skin: '#f3ccaa', hair: '#1f1a1c', style: 'bob', top: '#5b7fa3', prop: 'collar' },
    doctor: { skin: '#eabf98', hair: '#262124', style: 'side', top: '#fff', prop: 'steth' },
    dentist: { skin: '#f0c7a1', hair: '#3b3638', style: 'short', top: '#cfe9ea', prop: 'mask' },
    caller: { skin: '#f4d0b0', hair: '#5a3423', style: 'wave', top: '#e0567f', prop: 'phone' },
    clerk: { skin: '#f3cba6', hair: '#1d191b', style: 'bun', top: '#2b4c8c', prop: 'collar' },
    kid: { skin: '#f5cda8', hair: '#1f1a1a', style: 'short', top: '#e9742b', scale: .84, prop: 'cap' },
    client: { skin: '#ecc29b', hair: '#1c191c', style: 'side', top: '#39424f', prop: 'tie2' },
    boss: { skin: '#e8ba90', hair: '#8e9297', style: 'bald', top: '#2d3a55', prop: 'tie' },
    angry: { skin: '#ee9a80', hair: '#8e9297', style: 'bald', top: '#2d3a55', prop: 'tie', angry: true },
    teacher: { skin: '#ecc39d', hair: '#c9cccf', style: 'bun', top: '#6b4a7a', prop: 'glasses pearls' },
    mother: { skin: '#f3cba8', hair: '#2a1f1e', style: 'bob', top: '#f0a08c', prop: 'hush' },
    golfer: { skin: '#e2b086', hair: '#8f9095', style: 'short', top: '#fff', prop: 'visor' },
    police: { skin: '#edc29a', hair: '#1c1919', style: 'short', top: '#24406b', prop: 'police' },
    yankee: { skin: '#ebbd94', hair: '#1d1613', style: 'quiff', scale: .9, top: '#f1ede2', prop: 'tokko', angry: true },
    waiter: { skin: '#eec19b', hair: '#1f1a1a', style: 'short', top: '#22548f', prop: 'hachimaki' },
    monk: { skin: '#e6b388', hair: null, style: 'none', top: '#c98a2e', prop: 'stick' },
    conductor: { skin: '#f0c8a5', hair: '#dedee2', style: 'wave', top: C.sumi, prop: 'baton' },
    guard: { skin: '#e6b88f', hair: '#1b1716', style: 'short', top: '#4a5a44', prop: 'hood' },
    manager: { skin: '#e9bd94', hair: '#3a3536', style: 'side', top: '#55607a', prop: 'glasses tie2' },
    president: { skin: '#dba274', hair: '#141214', style: 'back', top: '#54203a', prop: 'goldtie mustache cigar' },
    mayor: { skin: '#ecc19a', hair: '#77777c', style: 'side', top: '#3c4a3f', prop: 'tie2 rosette' },
    politician: { skin: '#e3b187', hair: '#e4e4e6', style: 'back', top: '#30303a', prop: 'goldtie pin' },
    chairman: { skin: '#e8b78e', hair: '#eceaea', style: 'bald', top: '#4b4152', prop: 'kimono beard' },
    minister: { skin: '#f3cba8', hair: '#2b2325', style: 'bob', top: '#c23a55', prop: 'collar pin pearls' },
    finance: { skin: '#e6b68c', hair: '#a7a8ad', style: 'back', top: '#27344c', prop: 'glasses goldtie pin' },
    speaker: { skin: '#e2ae84', hair: '#d9d9dc', style: 'bald', top: '#1f1f27', prop: 'tie mustache pin gavel' },
    pm: { skin: '#ecc096', hair: '#3f3c40', style: 'back', top: '#1d2f57', prop: 'tie3 pin' },
    sensei: { skin: '#f6d2b1', hair: '#4a2f26', style: 'wave', top: '#3f78b5', prop: 'collar book' },
    couple: { skin: '#f0c6a2', hair: '#2b2020', style: 'side', top: '#2b3550', prop: 'ring' },
  };
  // 背中に隠した刀。表紙でだけ見せる
  const wrap = n => rep(n, i => poly(`${10 + i * 14},0 ${17 + i * 14},-7 ${24 + i * 14},0 ${17 + i * 14},7`, '#fff'));
  const HILT = `<g class="a-hilt"><g transform="translate(-52 -14) rotate(-122)">${rect(-40, -8, 40, 16, '#1b2233')}${rect(-2, -19, 8, 38, C.ki, 3)}${rect(6, -8, 92, 16, C.sumi, 5)}${wrap(6)}</g></g>`;
  function person(key, x = 225, y = 300, k = 1) {
    const p = P[key];
    if (!p) return '';
    const h = p.hair, s = p.skin;
    const back = {
      wave: () => path('M-60 -100 q-10 -76 60 -78 q70 2 60 78 q14 34 -2 74 q-20 10 -30 -6 h-56 q-10 16 -30 6 q-16 -40 -2 -74z', h),
      bob: () => path('M-60 -92 q-6 -84 60 -86 q66 2 60 86 l4 48 h-128z', h),
      bun: () => circ(0, -176, 26, h) + path('M-54 -90 q-6 -78 54 -80 q60 2 54 80z', h),
      afro: () => circ(0, -122, 72, h) + circ(-50, -98, 32, h) + circ(50, -98, 32, h),
      quiff: () => path('M-55 -84 q-8 -90 55 -90 q63 0 55 90z', h),
      short: () => path('M-54 -96 q-8 -76 54 -78 q62 2 54 78z', h), back: () => path('M-55 -96 q-10 -84 55 -84 q65 0 55 84z', h), side: () => path('M-54 -96 q-8 -78 56 -78 q60 2 52 78z', h), bald: () => path('M-55 -80 q-6 -26 2 -44 h106 q8 18 2 44z', h), none: () => '',
    }[p.style]();
    const front = {
      wave: () => path('M-50 -110 q4 -52 50 -52 q46 0 50 52 q-20 -30 -46 -34 q-16 26 -54 34z', h),
      bob: () => path('M-50 -104 q0 -58 50 -58 q50 0 50 58 q-14 -20 -26 -22 h-48 q-14 4 -26 22z', h),
      bun: () => path('M-50 -106 q2 -54 50 -54 q48 0 50 54 q-26 -32 -50 -34 q-24 2 -50 34z', h),
      afro: () => path('M-48 -112 q4 -44 48 -44 q44 0 48 44 q-48 -26 -96 0z', h),
      quiff: () => path('M-50 -112 q-26 -20 -24 -46 q4 -44 70 -46 q74 0 78 40 q2 34 -36 42 q-46 6 -88 10z', h) + line('M-56 -160 q26 -26 70 -24 M-40 -138 q40 -22 88 -20', 'rgba(255,255,255,.25)', 4),
      short: () => path('M-50 -108 q0 -54 50 -54 q50 0 50 54 l-10 -18 q-40 4 -62 -10 q-14 10 -28 28z', h), back: () => path('M-50 -112 q0 -60 50 -60 q50 0 50 60 q-10 -26 -50 -28 q-40 2 -50 28z', h) + line('M-26 -146 q10 -20 24 -24 M4 -146 q8 -18 16 -22 M26 -140 q6 -10 6 -20', 'rgba(255,255,255,.22)', 3), side: () => path('M-50 -106 q-4 -56 52 -58 q50 2 48 58 q-6 -22 -16 -30 q-34 6 -54 -8 q-20 12 -30 38z', h), bald: () => '', none: () => '',
    }[p.style]();
    const props = {
      goldtie: () => poly('-28,-28 0,24 28,-28', '#fff') + poly('-9,-14 9,-14 6,4 14,72 0,90 -14,72 -6,4', C.ki) + poly('-8,30 9,18 10,28 -10,42', '#a8761b'),
      tie3: () => poly('-28,-28 0,24 28,-28', '#fff') + poly('-9,-14 9,-14 6,4 14,72 0,90 -14,72 -6,4', '#3f86d6') + poly('-8,30 9,18 10,28 -10,42', '#fff'),
      mustache: () => path('M0 -72 q-16 -8 -28 6 q16 4 28 0 q12 4 28 0 q-12 -14 -28 -6z', p.hair),
      cigar: () => line('M12 -58 L44 -46', '#6b3f22', 9) + circ(46, -45, 5, C.shu) + line('M50 -58 q10 -10 2 -20 q-8 -12 4 -22', 'rgba(255,255,255,.7)', 4),
      rosette: () => poly('-58,44 -48,44 -52,80 -62,74', '#fff') + poly('-46,44 -36,44 -34,74 -44,80', '#fff') + circ(-47, 36, 17, C.shu) + circ(-47, 36, 9, '#fff'),
      pin: () => circ(-46, 14, 8, C.ki) + circ(-46, 14, 3.5, '#8a1f2c'),
      pearls: () => rep(9, i => circ(-28 + i * 7, -20 + Math.sin(i / 8 * Math.PI) * 22, 5, '#fff')),
      kimono: () => poly('-34,-34 -14,-40 24,60 4,78', '#efe9dc') + poly('34,-34 14,-40 -26,64 -6,82', '#fff') + path('M-112 240 q-4 -150 26 -214 l40 214z M112 240 q4 -150 -26 -214 l-40 214z', 'rgba(0,0,0,.22)') + circ(-62, 60, 10, '#fff') + circ(62, 60, 10, '#fff'),
      beard: () => path('M-34 -66 q34 -22 68 0 q-4 62 -34 84 q-30 -22 -34 -84z', '#f4f2f0') + line('M-10 -54 q10 6 20 0', '#7d2f25', 4),
      gavel: () => `<g transform="translate(78 96) rotate(-28)">${rect(-4, -10, 8, 84, C.cha, 3)}${rect(-28, -30, 56, 26, C.chaD, 5)}</g>`,
      book: () => poly('-46,70 0,82 46,70 46,150 0,162 -46,150', '#fff') + line('M0 82 V162', C.haiD, 3) + `<text x="-23" y="126" text-anchor="middle" font-size="32" font-weight="900" fill="${C.shu}">a</text><text x="23" y="126" text-anchor="middle" font-size="22" font-weight="900" fill="#3f78b5">the</text>` + circ(-48, 116, 14, s) + circ(48, 116, 14, s),
      camera: () => line('M-44 -20 L0 72 L44 -20', C.sumi, 5) + rect(-32, 58, 64, 44, C.sumi, 7) + circ(0, 80, 16, C.haiD) + circ(0, 80, 9, C.ai),
      apron: () => path('M-44 30 h88 v200 h-88z', '#fff') + line('M-44 30 L-28 -22 M44 30 L28 -22', '#fff', 8),
      collar: () => poly('-28,-28 0,12 -34,22', '#fff') + poly('28,-28 0,12 34,22', '#fff'),
      tie: () => poly('-28,-28 0,24 28,-28', '#fff') + poly('-9,-14 9,-14 6,4 14,72 0,90 -14,72 -6,4', C.shu),
      tie2: () => poly('-28,-28 0,24 28,-28', '#fff') + poly('-9,-14 9,-14 6,4 14,72 0,90 -14,72 -6,4', '#2b6cb0'),
      gakuran: () => rect(-26, -36, 52, 20, '#2c2f3c', 5) + rect(-24, -20, 48, 5, '#fff') + rep(4, i => circ(0, 14 + i * 44, 7, C.ki)),
      steth: () => poly('-26,-28 0,20 26,-28', '#8fc1d6') + line('M-30 -24 Q-34 60 0 66 Q34 60 30 -24', C.sumi, 5) + circ(0, 72, 11, C.haiD),
      mask: () => path('M-42 -88 h84 v20 q-10 30 -42 32 q-32 -2 -42 -32z', '#fff') + rect(-52, -146, 104, 12, C.haiD) + circ(0, -146, 17, '#fff') + circ(0, -146, 9, C.mizu),
      phone: () => rect(-52, -96, 9, 20, '#fff', 4) + circ(-47, -98, 7, C.mizu) + line('M96 150 Q128 90 84 20', p.top, 40) + rect(62, -20, 32, 56, C.sumi, 6) + rect(66, -14, 24, 42, C.mizu) + circ(84, 30, 15, s),
      cap: () => path('M-54 -116 q4 -58 54 -58 q50 0 54 58z', C.ai) + rect(-66, -122, 84, 12, C.kon, 6),
      visor: () => rect(-54, -134, 108, 17, C.shu, 6) + path('M-72 -116 q40 -14 100 -4 v8z', C.shuD) + line('M70 60 L96 240', C.haiD, 6),
      police: () => path('M-60 -128 q-8 -48 60 -50 q68 2 60 50z', C.kon) + rect(-54, -134, 108, 15, C.sumi) + circ(0, -152, 11, C.ki) + poly('-46,40 -22,40 -24,64 -34,72 -44,64', C.ki),
      tokko: () => poly('-30,-34 30,-34 34,240 -34,240', '#20222c') + poly('-30,-34 -46,-22 -56,240 -26,240 -16,60', C.shu) + poly('30,-34 46,-22 56,240 26,240 16,60', C.shu) + path('M-22 -30 Q0 6 22 -30', 'none', `stroke="${C.ki}" stroke-width="5"`) + line('M10 -52 L40 -40', '#e8d3a0', 4),
      hachimaki: () => rect(-54, -136, 108, 17, '#fff') + circ(0, -128, 7, C.shu) + poly('-28,-28 0,30 28,-28', '#fff'),
      glasses: () => `<g fill="none" stroke="${C.sumi}" stroke-width="4"><circle cx="-21" cy="-94" r="16"/><circle cx="21" cy="-94" r="16"/><path d="M-5 -94h10"/></g>`,
      hush: () => line('M92 170 Q112 80 34 6', '#d9836f', 42) + rect(-6, -80, 15, 66, '#b9805a', 8) + rect(-4, -78, 11, 62, s, 6) + circ(14, -8, 23, '#b9805a') + circ(14, -8, 20, s) + line('M8 -16 h20 M8 -5 h20', '#b9805a', 3),
      stick: () => path('M-30 -28 L36 120 L60 100 L30 -28z', C.kon) + line('M92 220 L118 -170', C.cha, 13),
      baton: () => poly('-26,-28 0,26 26,-28', '#fff') + poly('-16,-14 0,-6 16,-14 16,4 0,-4 -16,4', '#fff') + line('M86 100 Q130 30 104 -60', p.top, 36) + circ(104, -76, 16, s) + line('M104 -84 L62 -156', '#fff', 5) + line('M-86 100 Q-130 30 -104 -60', p.top, 36) + circ(-104, -76, 16, s),
      hood: () => path('M-56 -112 q0 -66 56 -66 q56 0 56 66 l-10 -8 h-92z', C.sumi) + rect(-54, -124, 108, 13, C.shu) + line('M-96 220 L-92 -170', C.cha, 9) + poly('-92,-206 -82,-168 -102,-168', C.hai),
      ring: () => poly('-28,-28 0,24 28,-28', '#fff') + poly('-14,-12 0,-4 14,-12 14,6 0,-2 -14,6', C.shu) + line('M92 150 Q116 90 70 64', p.top, 38) + circ(66, 60, 16, s) + rect(46, 22, 40, 28, C.shuD, 5) + `<circle cx="66" cy="20" r="11" fill="none" stroke="${C.ki}" stroke-width="5"/>` + poly('66,-6 74,4 66,14 58,4', '#fff'),
    };
    const prop = p.prop && (() => p.prop.split(' ').map(n => props[n]()).join(''));
    const calm = key === 'spy' || p.angry;   // 自分と、怒っている相手だけは笑わない
    const eyes = calm ? `<g class="p-eyes">${circ(-21, -94, 5.5, C.sumi)}${circ(21, -94, 5.5, C.sumi)}</g>` : line('M-31 -90 q10 -13 20 0 M11 -90 q10 -13 20 0', C.sumi, 5);
    const brow = p.angry ? line('M-36 -120 L-10 -108 M36 -120 L10 -108', C.sumi, 7) : `<g class="p-brow">${line('M-32 -113 q10 -7 20 -2 M32 -113 q-10 -7 -20 -2', h && h !== '#e8e8ea' ? h : C.sumi, 5)}</g>`;
    const mouth = ['mask'].includes(p.prop) ? '' : p.angry ? path('M-22 -58 q22 -18 44 0 l-4 14 h-36z', '#5a1512') :
      calm || key === 'mother' ? line('M-12 -61 q12 7 24 0', '#7d2f25', 4) : path('M-20 -67 h40 q-4 26 -20 26 q-16 0 -20 -26z', '#7d2f25') + path('M-16 -67 h32 l-3 8 h-26z', '#fff');
    return `<g transform="translate(${x} ${y}) scale(${(p.scale || 1) * k})${p.scale ? ' translate(0 34)' : ''}"><g class="person">${HILT}${back}
      ${path('M-112 240 q-6 -204 46 -240 q30 -20 66 -22 q36 2 66 22 q52 36 46 240z', p.top)}${path('M66 0 q52 36 46 240 h-50 q14 -180 -36 -254 q22 4 40 14z', 'rgba(0,0,0,.14)')}
      ${rect(-19, -50, 38, 46, s, 12)}${path('M-19 -34 q19 18 38 0 v12 q-19 18 -38 0z', 'rgba(0,0,0,.16)')}
      ${circ(-49, -90, 10, s)}${circ(49, -90, 10, s)}${path('M-48 -108 q2 -52 48 -52 q46 0 48 52 q2 54 -22 70 q-26 14 -52 0 q-24 -16 -22 -70z', s)}${path('M30 -154 q18 14 18 46 q2 54 -22 70 q-10 6 -20 7 q34 -30 24 -123z', 'rgba(0,0,0,.09)')}
      ${front}${eyes}${brow}${line('M0 -90 q6 12 -3 15', 'rgba(90,30,10,.45)', 3.5)}${mouth}${prop ? prop() : ''}
</g></g>`;
  }

  // 自分の後ろ姿。右耳に通信機、入力中は冷や汗をかく
  function spyBack(q) {
    const p = P.spy, h = p.hair, s = p.skin;
    const hair = path('M-54 -100 q-8 -82 54 -82 q62 0 54 82 q0 22 -14 34 q-14 10 -40 10 q-26 0 -40 -10 q-14 -12 -14 -34z', h);
    const foe = q.who === 'samurai' ? { top: '#2e3952', skin: '#eebd8f' } : P[q.who], at = 'translate(0 -146) rotate(9)';
    // バレた瞬間だけ見せる。刀を頭の前に描き、その下半分を髪でもう一度おおって、めり込ませる
    const stuck = `<g class="a-cut"><defs><clipPath id="sunk"><rect x="-200" y="0" width="400" height="300" transform="${at}"/></clipPath></defs>
      <g class="swing"><g transform="${at}">${line('M-196 250 Q-176 110 -196 6', foe.top, 36)}
        ${path('M-112 -15 L72 -15 Q104 -12 124 9 L-112 9z', '#fff')}${path('M-112 1 L112 1 L124 9 L-112 9z', C.haiD)}${line('M-112 -15 L72 -15 Q104 -12 124 9 L-112 9z', C.sumi, 2.5)}
        ${rect(-120, -23, 9, 42, C.ki, 3)}${rect(-212, -10, 92, 19, C.sumi, 5)}<g transform="translate(-220 -1)">${wrap(6)}</g>${circ(-186, 0, 18, foe.skin)}${circ(-150, 0, 16, foe.skin)}</g></g>
      <g clip-path="url(#sunk)">${hair}</g></g>
      <g class="stars">${rep(3, i => `<g transform="translate(${[84, 122, 104][i]} ${[-182, -160, -80][i]}) rotate(${i * 17}) scale(.85)">${path('M0 -15 L4 -5 L15 -4 L7 4 L9 15 L0 9 L-9 15 L-7 4 L-15 -4 L-4 -5z', C.ki, 'stroke="' + C.sumi + '" stroke-width="3"')}</g>`)}</g>`;
    // 規制語を口にしたときだけ見せる。右耳の通信機が爆発し、髪が焦げて丸くふくらむ
    const spikes = (r1, r2, n) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n, r = i % 2 ? r1 : r2 * (i % 4 ? 1 : .82); return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    const boom = `<g class="a-boom"><g class="singed">${circ(0, -118, 74, C.sumi)}${rep(9, i => circ(Math.cos(Math.PI + i * Math.PI / 8) * 68, -112 + Math.sin(Math.PI + i * Math.PI / 8) * 68, 24, C.sumi))}${path('M-34 -150 q12 -14 24 0 M4 -168 q12 -14 24 0 M-8 -112 q12 -14 24 0 M-52 -112 q10 -12 20 0', 'none', 'stroke="rgba(255,255,255,.2)" stroke-width="4"')}</g>
      <g transform="translate(62 -92)"><g class="burst">${poly(spikes(52, 104, 11), C.shu)}${poly(spikes(34, 74, 11), C.ki)}${poly(spikes(16, 40, 9), '#fff')}</g></g>
      <g class="smoke">${circ(48, -196, 20, C.haiD)}${circ(74, -218, 26, C.hai)}${circ(40, -232, 18, C.hai)}</g></g>`;
    return `<g transform="translate(612 336) scale(1.36)"><g class="me">
      ${path('M-136 240 q-4 -214 60 -250 q34 -18 76 -20 q42 2 76 20 q64 36 60 250z', p.top)}${path('M-136 240 q-4 -214 60 -250 q10 -6 22 -10 q-46 70 -44 260z', 'rgba(255,255,255,.08)')}${path('M76 -10 q64 36 60 250 h-46 q10 -170 -34 -260z', 'rgba(0,0,0,.22)')}
      ${line('M0 -6 V240', 'rgba(0,0,0,.3)', 3)}${path('M-46 -26 Q0 -6 46 -26 L36 -44 H-36z', '#fff')}${path('M-60 -18 Q0 22 60 -18 L46 -30 Q0 2 -46 -30z', '#2b3140')}
      <g class="head">${rect(-26, -72, 52, 44, s, 12)}${path('M-26 -58 q26 18 52 0 v14 q-26 14 -52 0z', 'rgba(0,0,0,.16)')}
      ${circ(-54, -98, 12, s)}${circ(54, -98, 12, s)}
      ${hair}${path('M-14 -176 q-26 40 -20 104 M8 -178 q22 44 16 108', 'none', 'stroke="rgba(255,255,255,.12)" stroke-width="4"')}
      ${circ(58, -94, 7, '#f7f3e8')}${line('M60 -88 q14 8 2 16 q-14 8 0 16 q14 8 0 16 q-10 6 -4 18', '#f7f3e8', 3.5)}
      ${stuck}${boom}</g>
      <g class="sweat">${path('M-76 -134 q-12 18 0 24 q12 -6 0 -24z', '#fff')}${path('M-84 -92 q-9 14 0 19 q9 -5 0 -19z', '#fff')}${path('M82 -142 q-10 16 0 21 q10 -5 0 -21z', '#fff')}</g></g></g>`;
  }

  // 侍(最後の相手)。
  function samurai(x = 585, y = 312, s = 1) {
    const skin = '#eebd8f', shade = '#d49a68', K = C.sumi;
    const mon = (cx, cy) => circ(cx, cy, 15, '#fff') + path(`M${cx} ${cy - 10} l8 14 h-16z`, C.shu) + rect(cx - 9, cy + 5, 18, 3, C.shu);
    const hilt = `<g transform="translate(18 128) rotate(-24)">${rect(-190, -9, 176, 18, '#1b2233', 8)}${rect(-26, -20, 9, 40, C.ki, 3)}${rect(-18, -9, 92, 18, K, 5)}${rep(6, i => poly(`${-8 + i * 14},0 ${-1 + i * 14},-8 ${6 + i * 14},0 ${-1 + i * 14},8`, '#fff'))}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sam">
      ${path('M-86 240 L-70 70 H70 L86 240z', '#232c40')}${rep(4, i => line(`M${-48 + i * 32} 118 L${-56 + i * 37} 240`, '#111726', 4))}
      ${path('M-78 120 Q-90 20 -52 -30 L0 -46 L52 -30 Q90 20 78 120z', '#222a3c')}
      ${poly('-30,-44 30,-44 0,58', '#fff')}${poly('-18,-46 18,-46 0,24', skin)}${poly('-30,-44 -18,-46 8,44 0,58', '#e3e9ee')}
      ${path('M-30 -46 L-54 -34 L-158 -8 Q-150 30 -112 44 L-62 34 L-34 128 L0 128 L0 60z', C.shu)}${path('M30 -46 L54 -34 L158 -8 Q150 30 112 44 L62 34 L34 128 L0 128 L0 60z', C.shu)}
      ${path('M54 -34 L158 -8 Q150 30 112 44 L62 34 L34 128 H16 Q46 40 30 -46z', C.shuD)}${rep(3, i => line(`M${-62 - i * 24} ${-28 + i * 6} L${-60 - i * 18} ${28 + i * 4}`, C.shuD, 3))}
      ${mon(-58, 4)}${mon(58, 4)}${rect(-70, 112, 140, 22, K)}${rect(-70, 118, 140, 4, C.ki)}
      ${hilt}
      <g class="a-fold">${path('M-100 34 Q-128 84 -92 104 L60 100 L56 64 L-60 58z', '#2e3952')}${path('M100 34 Q130 86 92 108 L-58 92 L-50 58 L62 56z', '#222a3c')}${circ(-56, 74, 15, skin)}${circ(60, 82, 15, skin)}</g>
      <g class="s-head">
        ${path('M-20 -190 q-10 -30 6 -40 q32 -10 40 12 q-10 12 -20 12 l2 20z', K)}${rect(-13, -196, 24, 9, '#fff', 3)}
        ${path('M-58 -104 q-12 -92 58 -92 q70 0 58 92 l-10 26 h-96z', K)}
        ${path('M-32 -186 q32 -14 64 0 q8 20 4 44 h-72 q-4 -24 4 -44z', '#c9b9a4')}
        ${circ(-54, -100, 11, skin)}${circ(54, -100, 11, shade)}
        ${path('M-48 -120 q4 -34 48 -34 q44 0 48 34 q2 38 -8 62 q-14 26 -40 28 q-26 -2 -40 -28 q-10 -24 -8 -62z', skin)}${path('M34 -148 q14 10 14 28 q2 38 -8 62 q-14 26 -38 28 q30 -34 32 -118z', shade, 'opacity=".55"')}
        <g class="s-face">${poly('-46,-136 -8,-116 -9,-104 -44,-120', K)}${poly('46,-136 8,-116 9,-104 44,-120', K)}
        ${path('M-38 -102 q14 -12 28 2 q-14 8 -28 -2z', '#fff')}${path('M38 -102 q-14 -12 -28 2 q14 8 28 -2z', '#fff')}<g class="s-eye">${circ(-23, -101, 4.6, K)}${circ(23, -101, 4.6, K)}</g></g>
        ${line('M-4 -98 q-10 20 0 25 q8 2 12 -2', shade, 4)}${line('M-20 -60 q20 18 40 0', '#6d2a1c', 5)}${line('M-30 -72 q-4 10 0 18 M30 -72 q4 10 0 18', shade, 3)}${line('M-6 -40 h12', shade, 3)}
      </g></g></g>`;
  }

  // 背景の色を、明るさだけ残して墨と任務の色に置き換える
  const hex = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const duo = (svg, tone) => {
    const ink = [27, 24, 22], t = hex(tone), pale = mix(t, [255, 255, 255], .78);
    return svg.replace(/(["(])(#[0-9a-f]{6}|#[0-9a-f]{3})(?=[")])/gi, (_, q, c) => {
      const [r, g, b] = hex(c), l = (r * .3 + g * .59 + b * .11) / 255;
      return q + 'rgb(' + (l < .62 ? mix(ink, t, l / .62) : mix(t, pale, (l - .62) / .38)).join(' ') + ')';
    });
  };
  // 背景は画面いっぱいに切り抜き、人物は切れないように別の層で全体を収める
  const back = inner => `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
  const front = (box, inner, label) => `<svg viewBox="${box}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">${inner}</svg>`;
  const plate = (t, x = 225) => { t = t[0].toUpperCase() + t.slice(1); const w = [...t].reduce((n, c) => n + (c < '\u0100' ? 14.6 : 25), 32); return `<g>${rect(Math.max(74, x - w / 2), 408, w, 40, C.sumi)}<text x="${Math.max(74, x - w / 2) + w / 2}" y="437" text-anchor="middle" font-size="25" font-weight="800" fill="#fff">${t}</text></g>`; };
  // 解説役の忍者
  function ninja() {
    const k = '#23243a', d = '#17172a', skin = '#efc49b';
    return `<g transform="translate(0 0)">${rect(-150, -40, 300, 18, C.sumi, 6).replace('<rect', '<rect transform="rotate(-38 0 -30)"')}
      ${path('M-122 240 q-8 -210 54 -246 q34 -16 68 -16 q34 0 68 16 q62 36 54 246z', k)}${path('M-30 -22 L22 90 L44 74 L0 -26z', d)}${path('M30 -22 L-22 90 L-44 74 L0 -26z', '#34365a')}
      ${path('M52 -160 q46 -10 78 16 q-24 4 -30 16 q22 8 24 30 q-44 -8 -70 -34z', C.shu)}
      ${path('M-62 -90 q-8 -92 62 -92 q70 0 62 92 q0 62 -62 70 q-62 -8 -62 -70z', k)}${path('M-46 -118 q46 -14 92 0 q6 22 0 40 q-46 12 -92 0 q-6 -20 0 -40z', skin)}
      ${path('M-62 -128 q62 -30 124 0 l-2 16 q-60 -24 -120 0z', C.shu)}${rect(-20, -148, 40, 22, C.hai, 4)}<text x="0" y="-131" text-anchor="middle" font-size="18" font-weight="900" fill="${C.sumi}">忍</text>
      ${line('M-40 -110 L-10 -102 M42 -118 q-16 -8 -32 4', C.sumi, 7)}${path('M-36 -96 h24 q-4 12 -13 12 q-9 0 -11 -12z', '#fff')}${path('M36 -96 h-24 q4 12 13 12 q9 0 11 -12z', '#fff')}${circ(-22, -92, 5, C.sumi)}${circ(22, -92, 5, C.sumi)}
      ${path('M-104 60 Q-136 116 -96 132 L64 122 L58 84 L-58 88z', '#34365a')}${path('M104 60 Q136 112 96 136 L-60 114 L-52 78 L64 84z', k)}${circ(-60, 98, 16, skin)}${circ(64, 106, 16, skin)}</g>`;
  }
  // 表紙の壁に映る影。帽子と外套だけが、スパイの正体を見せている
  const shadow = path('M-150 300 Q-150 60 -96 20 L-60 -8 Q-66 -40 -58 -70 L-112 -84 Q-116 -98 -98 -102 L-60 -112 Q-58 -190 -34 -196 Q0 -178 34 -196 Q58 -190 60 -112 L98 -102 Q116 -98 112 -84 L58 -70 Q66 -40 60 -8 L96 20 Q150 60 150 300z', C.sumi);
  window.Art = {
    scene: (q, tone) => back(duo((BG[q.bg] || BG.street)(), tone)) + front('70 60 690 390', (q.who === 'samurai' ? samurai(255, 312) : person(q.who)) + spyBack(q) + plate(q.role, q.who === 'samurai' ? 255 : 225), T.art.scene(q.role)),
    title: () => front('0 -70 620 540', `<g transform="translate(372 240) scale(1.5)">${shadow}</g>
      ${person('police', 70, 300, .8)}${person('host', 545, 300, .8)}${person('coworker', 150, 340, .95)}${person('waiter', 470, 340, .95)}${person('spy', 310, 372, 1.18)}
      <g transform="translate(310 372) scale(1.18)"><g class="sweat">${path('M62 -150 q-10 16 0 21 q10 -5 0 -21z', '#fff')}${path('M74 -118 q-8 13 0 17 q8 -4 0 -17z', '#fff')}</g></g>`, T.art.title),
    badge: (who = 'spy', label = T.art.me) => front('-90 -200 180 200', who === 'samurai' ? samurai(0, -8, .82) : person(who, 0, 0, 1), label),
    ninja: () => front('-150 -200 300 350', ninja(), T.art.ninja),
    sensei: () => front('-130 -200 260 360', person('sensei', 0, 0, 1), T.art.sensei),
    has: q => !!BG[q.bg] && !!(q.who === 'samurai' || P[q.who]),
  };
})();
