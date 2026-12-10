(() => {
  "use strict";
  /* ==========================================================
     Sorry Meri Madam - script.js (v2: scenes, drag&drop, voices,
     Bollywood-style synth music, expressions, 2.5D depth)
     Dialogue source of truth: window.MADAM_GAME_TEXT in index.html
     ========================================================== */
  const TEXT = window.MADAM_GAME_TEXT || {};
  const $ = (id) => document.getElementById(id);
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const on = (el, ev, fn, opt) => { if (el) el.addEventListener(ev, fn, opt); };
  const setText = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  const showEl = (id) => { const e = $(id); if (e) e.classList.remove("hidden"); };
  const hideEl = (id) => { const e = $(id); if (e) e.classList.add("hidden"); };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const screens = ["introScreen", "apologyScreen", "choiceScreen", "playScreen", "careScreen", "finalScreen"];

  /* ---------------- props ---------------- */
  const props = {
    ball:   { icon: "⚽",  type: "throw", label: "Soft Ball" },
    pillow: { icon: "🛏️", type: "throw", label: "Pillow" },
    foam:   { icon: "🔨", type: "tap",   label: "Foam Mallet" },
    noodle: { icon: "🟡", type: "tap",   label: "Foam Bat" },
    feather:{ icon: "🪶", type: "tap",   label: "Feather" },
    water:  { icon: "💦", type: "throw", label: "Water Balloon" },
    duck:   { icon: "🦆", type: "sound", label: "Squeaky Duck" },
    drum:   { icon: "🥁", type: "sound", label: "Blue Dhol" },
    cheek:  { icon: "🤏", type: "love",  label: "Gaal Kheencho" },
    kiss:   { icon: "💋", type: "love",  label: "Pyaari si pappi" },
    boop:   { icon: "👉", type: "love",  label: "Naak Boop" },
    hug:    { icon: "🤗", type: "love",  label: "Tight Hug" }
  };
  const LOVE = ["cheek", "kiss", "boop", "hug"];
  const HITS = {
    ball:   { sfx: "boing",  word: "BOING!",    face: "dizzy", parts: ["💫", "⭐", "✦"], rx: "rx-bounce", voice: "oww" },
    pillow: { sfx: "poof",   word: "POOF!",     face: "shock", parts: ["☁️", "🪶", "✨"], rx: "rx-squish", voice: "aww" },
    foam:   { sfx: "bonk",   word: "BONK!",     face: "dizzy", parts: ["💫", "⭐"],       rx: "rx-bonk",   voice: "oww" },
    noodle: { sfx: "thwack", word: "THWUP!",    face: "dizzy", parts: ["💫", "✦"],       rx: "rx-sway",   voice: "oww" },
    feather:{ sfx: "tickle", word: "HEHEHE!",   face: "laugh", parts: ["🪶", "😆", "✨"], rx: "rx-giggle", voice: "hehe" },
    water:  { sfx: "splash", word: "SPLASH!",   face: "cold",  parts: ["💦", "💧"],       rx: "rx-shiver", voice: "ooh", wet: true },
    duck:   { sfx: "squeak", word: "QUACK!",    face: "silly", parts: ["🎵", "🦆"],       rx: "rx-jump",   voice: "hehe", extra: [[220, "squeak"], [440, "squeak"]] },
    drum:   { sfx: "dhol",   word: "DHINCHAK!", face: "cheer", parts: ["🎶", "🥁", "✨"], rx: "rx-dance",  voice: "yay",  extra: [[170, "dhol"], [340, "tabla"], [510, "dhol"], [680, "dhol"]] },
    cheek:  { sfx: "squish", word: "AWW!",      face: "blush", parts: ["💗", "😳"],       rx: "rx-squish", voice: "aww", love: true },
    kiss:   { sfx: "smooch", word: "MWAH!",     face: "love",  parts: ["💋", "💗", "💖"], rx: "rx-love",   voice: "aww", love: true },
    boop:   { sfx: "boop",   word: "BOOP!",     face: "shock", parts: ["✨", "💫"],       rx: "rx-bounce", voice: "hehe" },
    hug:    { sfx: "hugsfx", word: "SQUEEZE!",  face: "cozy",  parts: ["💞", "🤗", "✨"], rx: "rx-love",   voice: "aww", love: true }
  };
  const FACES = {
    plead:{e:"🥺",fx:["💧"]}, sad:{e:"😔"}, cry:{e:"😭",fx:["💧"]}, dizzy:{e:"😵"}, laugh:{e:"🤣"},
    cold:{e:"🥶",fx:["💧"]}, shock:{e:"😲"}, scared:{e:"😱"}, blush:{e:"😳",fx:["💗"],up:1},
    love:{e:"🥰",fx:["💗"],up:1}, cozy:{e:"😌",fx:["✨"],up:1}, cheer:{e:"🥳",fx:["🎉"],up:1},
    happy:{e:"😊",fx:["✨"],up:1}, smug:{e:"😏"}, evil:{e:"😈"}, giggle:{e:"🤭"}, tearjoy:{e:"😹"},
    wow:{e:"😍",fx:["💗"],up:1}, silly:{e:"🤪"}, pout:{e:"😒"}, hopeful:{e:"🥹",fx:["💧"]}
  };
  const BOYS = { introScreen:"introBoy", apologyScreen:"apologyBoy", playScreen:"boyPlay", careScreen:"careBoy", finalScreen:"final-boy" };
  const MADAMS = { introScreen:".intro-girl", apologyScreen:".madam-small", playScreen:".madam-play", finalScreen:".final-girl" };
  const BASE = {
    introScreen:["plead","smug"], apologyScreen:["cry","pout"], playScreen:["plead","evil"],
    careScreen:["hopeful",null], finalScreen:["love","love"]
  };
  const TRACK_FOR = { introScreen:"romance", apologyScreen:"romance", choiceScreen:"romance", playScreen:"play", careScreen:"care", finalScreen:"final" };

  /* ---------------- default lines (TEXT overrides) ---------------- */
  const L = {
    chair: ["Mr. Karela kursi par aaram se baith gaya! Madam, ab aapka pyaara sa order! 🪑🎀",
            "Kursi ready... Madam ji, ab kya karein? 😅"],
    tree:  ["Mr. Karela bagiche ke ped ke paas baith gaya! Ab Madam ka raaj! 🌳🎀",
            "Ped ke paas chhoti si break... ab Mr. Karela kahin nahi jaane wala 😂"],
    miss:  ["Arey Madam, yahan nahi! Mr. Karela ke paas chhodo! 😅", "Nishana thoda miss ho gaya! Dobara try karo 😝"],
    shout: ["Nooo Madam! 😭", "Maaf kar do na! 🥺", "Aiyo meri izzat! 😵", "Main sudhar jaunga, promise! 🙏", "Madam ji, thoda pyaar se! 😅"],
    generic: ["Oho! Ye toh unexpected tha! 😅", "Madam, main sudhar raha hoon! 🥺", "Aiyo! Cartoon wali aankhein ghoom gayi! 😂"],
    love: {
      cheek: ["Aww! Gaal kheench liye... ab toh lal ho gaye! 😳", "Madam, gaal chhodo na... par thoda aur bhi chalega 🥰"],
      kiss:  ["MWAH! Ye shararat hai ya inaam? 😳💗", "Pyaari si pappi! Mr. Karela ka dil khush ho gaya 🥰"],
      boop:  ["Boop! Naak pe button dab gaya, ab main reset ho gaya! 😆", "Boop boop! Madam ji, naak toh mat chheeno 😝"],
      hug:   ["Tight hug! Saari galti pighal gayi... 🤗", "Itni tight hug? Ab toh sorry bhi smile kar raha hai 💞"]
    },
    hint: "Koi cheez chuno aur Mr. Karela ke paas le jao, ya bas dabao! 👆"
  };
  const T = (k, d) => (Array.isArray(TEXT[k]) && TEXT[k].length ? TEXT[k] : d);

  /* ---------------- state ---------------- */
  let current = "introScreen", selectedPlace = "tree", selectedProp = null, tapCount = 0, hits = 0;
  let soundOn = true, musicOn = false, personalPlaying = false, personalAudioUrl = null;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); try { fn(); } catch (e) {} }, ms); timers.add(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  function pick(list, key) {
    if (!Array.isArray(list) || !list.length) return "";
    let i = Math.floor(Math.random() * list.length);
    try {
      const prev = sessionStorage.getItem("last_" + (key || ""));
      if (list.length > 1 && String(i) === prev) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
      sessionStorage.setItem("last_" + (key || ""), String(i));
    } catch (e) {}
    return list[i];
  }

  /* ==========================================================
     STYLES (injected so only script.js needs to change)
     ========================================================== */
  const CSS = `
.boy-play img,.care-boy img,.final-boy img{transform:none;scale:-1 1;animation:idleFloat 3.8s ease-in-out infinite}
@keyframes idleFloat{0%,100%{translate:0 0}50%{translate:0 -7px}}
.boy-play.in-scene img{animation:sadSway 3.4s ease-in-out infinite}
@keyframes sadSway{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -4px;rotate:1.6deg}}
.character{transform-origin:bottom center;translate:calc(var(--px,0)*6px) calc(var(--py,0)*2px)}
.character::before{content:"";position:absolute;left:16%;right:16%;bottom:-1%;height:6%;background:radial-gradient(ellipse at center,#1b0b2b77,transparent 70%);z-index:-1;filter:blur(2px)}
.game{--px:0;--py:0}
.bg{scale:1.07;translate:calc(var(--px,0)*-10px) calc(var(--py,0)*-6px);transition:translate .25s linear}
.ribbon-wrap{display:none!important}
.prop-btn{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;aspect-ratio:1/.8}
.prop-btn.chosen{outline:3px solid #fff;filter:brightness(1.12)}
.prop-btn.dragging{opacity:.4}
.love-row{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px;padding:7px;border-radius:14px;background:linear-gradient(145deg,#c94a78,#7d2c58);border:4px solid #ffc1d8;box-shadow:0 7px 0 #5b1f45,inset 0 3px 0 #ffd5e5aa}
.love-btn{aspect-ratio:1/.72;background:linear-gradient(145deg,#fff0f6,#ffb7d1 60%,#ff7fae);border-color:#fff}
.love-btn span{font-size:clamp(16px,2.3vw,32px)}
.prop-hint{margin-top:8px}
.drag-ghost{position:fixed;z-index:95;pointer-events:none;font-size:clamp(34px,5vw,70px);translate:-50% -60%;filter:drop-shadow(0 10px 6px #0007);animation:ghostWobble .45s ease-in-out infinite alternate}
@keyframes ghostWobble{from{rotate:-14deg;scale:1}to{rotate:14deg;scale:1.12}}
.boy-play.drop-ready:after{content:"";position:absolute;inset:5% 14%;border:3px dashed #fff9;border-radius:32px;animation:dropPulse 1s ease-in-out infinite;pointer-events:none;z-index:6}
.boy-play.drop-hot:after{border-color:#ffe27a;background:#ffe27a22}
@keyframes dropPulse{50%{scale:1.05;opacity:.6}}
.boy-play.wet img{filter:drop-shadow(0 12px 9px #25102b72) saturate(1.25) brightness(.9) hue-rotate(8deg)}
.character[data-face="cold"] img{filter:drop-shadow(0 12px 9px #25102b72) saturate(.8) hue-rotate(-14deg) brightness(1.04)}
.character[data-face="blush"] img{filter:drop-shadow(0 12px 9px #25102b72) sepia(.2) saturate(1.4) hue-rotate(-18deg)}
.character[data-face="love"] img,.character[data-face="cheer"] img{filter:drop-shadow(0 12px 9px #25102b72) saturate(1.2) brightness(1.06)}
.character[data-face="cry"] img,.character[data-face="plead"] img{filter:drop-shadow(0 12px 9px #25102b72) saturate(.88) brightness(.97)}
.face-badge{position:absolute;z-index:9;left:50%;top:-5%;translate:-50% 0;width:clamp(30px,3.6vw,52px);height:clamp(30px,3.6vw,52px);display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffe9f2 70%,#ffc5da);border:3px solid #ff7fae;box-shadow:0 4px 0 #a33a68,0 8px 12px #2b0f3a66;font-size:clamp(18px,2.4vw,34px);line-height:1;pointer-events:none}
.face-badge:after{content:"";position:absolute;bottom:-9px;left:50%;translate:-50% 0;border:6px solid transparent;border-top:9px solid #ff7fae;border-bottom:0}
.face-badge.pop{animation:badgePop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes badgePop{0%{scale:.2;rotate:-25deg}100%{scale:1;rotate:0deg}}
.fx{position:absolute;z-index:40;pointer-events:none;font-size:clamp(14px,2.4vw,32px);left:var(--x);top:var(--y);transform:translate(-50%,-50%);animation:fxFly var(--d,900ms) ease-out forwards;will-change:transform,opacity}
@keyframes fxFly{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}15%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx,0px)),calc(-50% + var(--dy,-60px))) scale(1.1) rotate(var(--r,0deg))}}
.fx-word{font:900 clamp(22px,4.2vw,58px) 'Nunito',sans-serif;color:#fff36b;-webkit-text-stroke:3px #b3215c;paint-order:stroke fill;text-shadow:0 5px 0 #7a1747,0 9px 10px #2b0f3a88;z-index:45;animation:wordPop var(--d,900ms) cubic-bezier(.2,1.5,.4,1) forwards;white-space:nowrap}
@keyframes wordPop{0%{opacity:0;transform:translate(-50%,-50%) scale(.2) rotate(-14deg)}25%{opacity:1;transform:translate(-50%,-60%) scale(1.3) rotate(6deg)}70%{opacity:1;transform:translate(-50%,-80%) scale(1) rotate(-3deg)}100%{opacity:0;transform:translate(-50%,-140%) scale(1)}}
.rx-bonk{animation:rxBonk .6s ease}
@keyframes rxBonk{0%{transform:none}15%{transform:scale(1.2,.6)}35%{transform:scale(.9,1.12) translateY(-3%)}55%{transform:scale(1.06,.94)}100%{transform:none}}
.rx-bounce{animation:rxBounce .7s ease}
@keyframes rxBounce{0%{transform:none}25%{transform:translateX(9%) rotate(7deg)}55%{transform:translateX(-5%) rotate(-5deg)}80%{transform:translateX(2%) rotate(2deg)}100%{transform:none}}
.rx-squish{animation:rxSquish .7s ease}
@keyframes rxSquish{0%{transform:none}25%{transform:scale(1.12,.86)}50%{transform:scale(.94,1.07)}75%{transform:scale(1.05,.96)}100%{transform:none}}
.rx-sway{animation:rxSway .8s ease}
@keyframes rxSway{0%{transform:none}30%{transform:rotate(-9deg) translateX(-4%)}65%{transform:rotate(7deg) translateX(3%)}100%{transform:none}}
.rx-giggle{animation:rxGiggle .9s ease}
@keyframes rxGiggle{0%,100%{transform:none}10%,50%,90%{transform:rotate(4deg) translateY(-2%)}30%,70%{transform:rotate(-4deg) translateY(1%)}}
.rx-shiver{animation:rxShiver .9s linear}
@keyframes rxShiver{0%,100%{transform:none}10%,30%,50%,70%,90%{transform:translateX(-1.6%)}20%,40%,60%,80%{transform:translateX(1.6%)}}
.rx-jump{animation:rxJump .8s ease}
@keyframes rxJump{0%,100%{transform:none}25%{transform:translateY(-9%) scale(.96,1.05)}50%{transform:none}75%{transform:translateY(-5%)}}
.rx-dance{animation:rxDance 1.1s ease-in-out}
@keyframes rxDance{0%,100%{transform:none}15%{transform:rotate(-7deg) translateY(-3%)}30%{transform:rotate(7deg) translateY(0)}45%{transform:rotate(-7deg) translateY(-4%)}60%{transform:rotate(7deg)}80%{transform:rotate(-3deg) translateY(-2%)}}
.rx-love{animation:rxLove .9s ease}
@keyframes rxLove{0%,100%{transform:none}30%{transform:scale(1.08) rotate(-3deg)}60%{transform:scale(1.03) rotate(3deg)}}
.rx-rush{animation:rxRush .9s ease}
@keyframes rxRush{0%{transform:none}35%{transform:translateX(24%) rotate(5deg)}60%{transform:translateX(22%) rotate(-2deg) scale(1.03)}100%{transform:none}}
.rx-cheer{animation:rxCheer .8s ease}
@keyframes rxCheer{0%,100%{transform:none}30%{transform:translateY(-8%) rotate(-4deg)}60%{transform:translateY(-3%) rotate(4deg)}}
.rx-slidein{animation:rxSlide .9s cubic-bezier(.2,1,.4,1)}
@keyframes rxSlide{0%{transform:translateX(-70%);opacity:0}100%{transform:none;opacity:1}}
.rx-plop{animation:rxPlop .9s cubic-bezier(.3,1.4,.5,1)}
@keyframes rxPlop{0%{transform:translateY(-55%) scale(.9,1.1);opacity:0}55%{transform:translateY(2%) scale(1.14,.82);opacity:1}75%{transform:scale(.96,1.06)}100%{transform:none}}
.scene-set{position:absolute;inset:0;pointer-events:none}
.scene-set svg{width:100%;height:100%;display:block;overflow:visible}
.sc-back,.sc-front{position:absolute;animation:scPop .7s cubic-bezier(.2,1.4,.4,1);transform-origin:bottom center}
@keyframes scPop{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}
.sc-back{z-index:2}.sc-front{z-index:4}
.sc-chair-back{left:28%;width:37%;bottom:0;height:88%}
.sc-chair-front{left:26.5%;width:40%;bottom:-1%;height:30%}
.sc-tree-back{left:20%;width:53%;bottom:0;height:98%}
.sc-tree-front{left:17%;width:59%;bottom:-3%;height:15%}
.sc-ribbon{position:absolute;z-index:5;left:31%;width:31%;top:45%;height:15%;animation:tieIn .9s .55s both}
.sc-ribbon svg{filter:drop-shadow(0 4px 3px #2b0f3a77)}
@keyframes tieIn{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.sc-ribbon.untie{animation:untie .9s ease forwards}
@keyframes untie{0%{transform:none;opacity:1}100%{transform:translateY(90%) rotate(14deg);opacity:0}}
.tree-sway{transform-origin:200px 240px;animation:treeSway 5s ease-in-out infinite}
@keyframes treeSway{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
.choice-art svg{width:92%;height:100%;display:block;filter:drop-shadow(0 8px 5px #45252d55)}
.choice-card{transform:perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s,filter .15s}
.choice-card:hover{transform:perspective(800px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(-5px) scale(1.03)}
`;

  function injectCSS() {
    if ($("madamGameCSS")) return;
    const st = document.createElement("style");
    st.id = "madamGameCSS";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ==========================================================
     SVG ART (unique gradient ids per instance)
     ========================================================== */
  const chairDefs = (p) => `<defs><linearGradient id="${p}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e09a58"/><stop offset=".55" stop-color="#b8662f"/><stop offset="1" stop-color="#7a3d26"/></linearGradient><linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa6cb"/><stop offset=".6" stop-color="#ef5b95"/><stop offset="1" stop-color="#c8316f"/></linearGradient></defs>`;
  const HEART = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6c-10-14-30-4-20 10 5 7 20 16 20 16s15-9 20-16c10-14-10-24-20-10z" fill="${fill}" stroke="#b9792b" stroke-width="2"/>`;
  const chairBackInner = (p) => `<ellipse cx="150" cy="324" rx="130" ry="8" fill="#0003"/>
<path d="M24 330V86Q24 12 150 12Q276 12 276 86V330Z" fill="url(#${p}w)" stroke="#5a2a1d" stroke-width="5"/>
<path d="M46 330V92Q46 36 150 36Q254 36 254 92V330Z" fill="url(#${p}c)" stroke="#fff6" stroke-width="3"/>
<path d="M100 92L150 126L200 92M100 160L150 126L200 160M100 160L150 194L200 160M100 228L150 194L200 228" stroke="#9c2458" stroke-width="2.5" fill="none" opacity=".5"/>
${[[100,92],[200,92],[100,160],[200,160],[150,126],[150,194],[100,228],[200,228]].map(a => `<circle cx="${a[0]}" cy="${a[1]}" r="6" fill="#a82a63"/><circle cx="${a[0]-2}" cy="${a[1]-2}" r="2" fill="#fff" opacity=".7"/>`).join("")}
<ellipse cx="110" cy="64" rx="50" ry="8" fill="#fff" opacity=".28"/>${HEART(150, 30, .5, "#ffd76b")}`;
  const chairFrontInner = (p) => `<ellipse cx="150" cy="172" rx="136" ry="8" fill="#0004"/>
<rect x="8" y="14" width="44" height="128" rx="22" fill="url(#${p}c)" stroke="#a02c5e" stroke-width="3"/>
<rect x="248" y="14" width="44" height="128" rx="22" fill="url(#${p}c)" stroke="#a02c5e" stroke-width="3"/>
<rect x="28" y="52" width="244" height="100" rx="14" fill="url(#${p}w)" stroke="#5a2a1d" stroke-width="4"/>
<path d="M44 104H256" stroke="#ffd98a" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>
${HEART(150, 126, .4, "#ffd76b")}
<rect x="38" y="6" width="224" height="64" rx="28" fill="url(#${p}c)" stroke="#a02c5e" stroke-width="3"/>
<ellipse cx="110" cy="22" rx="60" ry="8" fill="#fff" opacity=".3"/>
<rect x="40" y="148" width="36" height="24" rx="9" fill="url(#${p}w)" stroke="#5a2a1d" stroke-width="3"/>
<rect x="224" y="148" width="36" height="24" rx="9" fill="url(#${p}w)" stroke="#5a2a1d" stroke-width="3"/>`;
  const chairBackSVG = (p) => `<svg viewBox="0 0 300 330" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">${chairDefs(p)}${chairBackInner(p)}</svg>`;
  const chairFrontSVG = (p) => `<svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">${chairDefs(p)}${chairFrontInner(p)}</svg>`;
  const chairChoiceSVG = (p) => `<svg viewBox="0 0 300 330" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">${chairDefs(p)}${chairBackInner(p)}<g transform="translate(0 150)">${chairFrontInner(p)}</g></svg>`;

  const treeSVG = (p) => `<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="${p}t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4b2b"/><stop offset=".5" stop-color="#bf7640"/><stop offset="1" stop-color="#6b3822"/></linearGradient>
<radialGradient id="${p}a" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#9ae882"/><stop offset="1" stop-color="#2f9a4f"/></radialGradient>
<radialGradient id="${p}b" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#6ed06a"/><stop offset="1" stop-color="#1c7340"/></radialGradient></defs>
<ellipse cx="200" cy="492" rx="150" ry="12" fill="#0003"/>
<path d="M118 500Q168 478 172 392Q176 318 162 236L238 236Q224 318 228 392Q232 478 284 500Z" fill="url(#${p}t)" stroke="#4d2517" stroke-width="5" stroke-linejoin="round"/>
<path d="M190 260Q184 340 194 430M215 270Q222 350 212 440M172 440Q178 470 150 492" stroke="#4d2517" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
<ellipse cx="204" cy="360" rx="10" ry="14" fill="#4d2517" opacity=".6"/>
<path d="M168 300Q120 280 96 232M232 290Q284 270 306 226" stroke="#8a4b2b" stroke-width="16" stroke-linecap="round" fill="none"/>
<g class="tree-sway">
${[[200,150,92],[118,176,70],[282,176,70],[200,78,72],[132,104,58],[268,104,58]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="url(#${p}b)"/>`).join("")}
${[[186,136,70],[122,160,50],[270,150,52],[196,70,52],[140,96,40],[258,92,40]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="url(#${p}a)"/>`).join("")}
${[[160,60,16],[110,140,12],[232,100,14],[285,130,12],[170,150,13]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#c4f5a0" opacity=".55"/>`).join("")}
${[[120,120],[250,60],[300,170],[170,190],[210,110],[90,190]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="8" fill="#ff9ec4"/><circle cx="${c[0]}" cy="${c[1]}" r="3.2" fill="#ffe27a"/>`).join("")}
<path d="M120 214V236M280 210V232" stroke="#fff" stroke-width="2" opacity=".7"/>${HEART(120, 244, .35, "#ff5a9a")}${HEART(280, 240, .35, "#ff5a9a")}
</g></svg>`;
  const grassSVG = (p) => `<svg viewBox="0 0 400 100" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${p}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fdc6c"/><stop offset="1" stop-color="#2f9a4f"/></linearGradient></defs>
<path d="M0 100V60Q50 30 100 56Q150 22 200 54Q260 20 310 52Q360 30 400 58V100Z" fill="url(#${p}g)"/>
<path d="M20 60l6-18 6 18M90 52l5-16 6 16M170 46l5-16 5 16M240 48l6-18 6 18M330 50l5-16 6 16M372 58l6-18 5 18" stroke="#2f9a4f" stroke-width="4" fill="none" stroke-linecap="round"/>
${[[48,48],[130,40],[210,40],[300,42],[356,50]].map((c, i) => `<path d="M${c[0]} ${c[1]+8}V${c[1]+24}" stroke="#2f9a4f" stroke-width="3"/><circle cx="${c[0]}" cy="${c[1]+4}" r="7" fill="${i % 2 ? "#ffe27a" : "#ff9ec4"}"/><circle cx="${c[0]}" cy="${c[1]+4}" r="2.6" fill="#fff"/>`).join("")}</svg>`;
  const ribbonSVG = (p) => `<svg viewBox="0 0 300 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${p}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb0cf"/><stop offset=".5" stop-color="#ff4f93"/><stop offset="1" stop-color="#d02468"/></linearGradient></defs>
<path d="M6 34Q150 74 294 34L294 74Q150 114 6 74Z" fill="url(#${p}r)" stroke="#a31b55" stroke-width="3"/>
<path d="M10 44Q150 82 290 44" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/>
${[40,90,140,190,250].map(x => `<circle cx="${x}" cy="${60 + Math.sin(x / 48) * 6}" r="3.4" fill="#fff" opacity=".75"/>`).join("")}
<path d="M210 82Q170 36 163 78Q168 106 210 90Z" fill="url(#${p}r)" stroke="#a31b55" stroke-width="3"/>
<path d="M210 82Q250 36 257 78Q252 106 210 90Z" fill="url(#${p}r)" stroke="#a31b55" stroke-width="3"/>
<path d="M205 96L184 118L204 112L212 100Z" fill="#ff4f93" stroke="#a31b55" stroke-width="3"/>
<path d="M214 96L238 117L219 111Z" fill="#ff4f93" stroke="#a31b55" stroke-width="3"/>
<circle cx="210" cy="86" r="11" fill="#ff4f93" stroke="#a31b55" stroke-width="3"/></svg>`;

  /* ==========================================================
     AUDIO ENGINE: sfx, cartoon voices, Bollywood-style music
     ========================================================== */
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx = null, master = null, sfxBus = null, musicBus = null, musicIn = null, noiseBuf = null;

  function makeImpulse(sec) {
    const len = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4); }
    return b;
  }
  function ensureAudio() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.9;
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
        master.connect(comp); comp.connect(ctx.destination);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
        musicBus = ctx.createGain(); musicBus.gain.value = 0.5; musicBus.connect(master);
        musicIn = ctx.createGain(); musicIn.connect(musicBus);
        const conv = ctx.createConvolver(); conv.buffer = makeImpulse(1.8);
        const rs = ctx.createGain(); rs.gain.value = 0.28; musicIn.connect(rs); rs.connect(conv); conv.connect(musicBus);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      } catch (e) { ctx = null; return null; }
    }
    if (ctx && ctx.state === "suspended") { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function unlockAudio() {
    ensureAudio();
    if (ctx && ctx.state === "running") {
      ["pointerdown", "touchend", "click", "keydown"].forEach((ev) => document.removeEventListener(ev, unlockAudio, true));
    }
  }
  ["pointerdown", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlockAudio, true));

  function env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  function osc(type, f1, f2, t, dur, vol, dest, attack) {
    const o = ctx.createOscillator(), g = ctx.createGain(), a = attack || 0.01;
    o.type = type; o.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    env(g, t, a, vol, dur);
    o.connect(g); g.connect(dest || sfxBus);
    o.start(t); o.stop(t + dur + a + 0.05);
  }
  function noise(t, dur, vol, type, f, q, dest, f2) {
    const s = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; flt.type = type; flt.frequency.setValueAtTime(f, t);
    if (f2) flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
    flt.Q.value = q || 1; env(g, t, 0.005, vol, dur);
    s.connect(flt); flt.connect(g); g.connect(dest || sfxBus);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  const SFX = {
    pop(t) { osc("sine", 500, 900, t, 0.09, 0.35); },
    tick(t) { osc("triangle", 900, 700, t, 0.05, 0.18); },
    boing(t) { osc("sine", 300, 120, t, 0.12, 0.45); osc("sine", 120, 460, t + 0.1, 0.28, 0.45); osc("sine", 460, 200, t + 0.34, 0.2, 0.3); },
    bonk(t) { osc("sine", 260, 70, t, 0.22, 0.7); noise(t, 0.05, 0.35, "lowpass", 900); },
    poof(t) { noise(t, 0.35, 0.45, "lowpass", 2500, 1, sfxBus, 300); osc("sine", 150, 60, t, 0.2, 0.3); },
    thwack(t) { noise(t, 0.12, 0.4, "bandpass", 1800, 1.2); osc("triangle", 420, 160, t, 0.15, 0.35); },
    tickle(t) { for (let i = 0; i < 7; i++) osc("triangle", 1100 + Math.random() * 500, 1500, t + i * 0.07, 0.05, 0.12); noise(t, 0.4, 0.1, "highpass", 4000); },
    splash(t) { noise(t, 0.5, 0.5, "highpass", 1500, 0.8, sfxBus, 5000); noise(t + 0.05, 0.3, 0.3, "bandpass", 800, 1); osc("sine", 300, 900, t + 0.1, 0.1, 0.2); },
    squeak(t) { osc("triangle", 1400, 2400, t, 0.12, 0.3); osc("triangle", 1800, 1300, t + 0.11, 0.14, 0.3); },
    dhol(t) { osc("sine", 190, 70, t, 0.28, 0.85); noise(t, 0.04, 0.25, "bandpass", 2200, 1); },
    tabla(t) { osc("sine", 420, 300, t, 0.12, 0.4); osc("sine", 840, 600, t, 0.08, 0.15); },
    smooch(t) { osc("sine", 700, 1500, t, 0.06, 0.3); osc("sine", 1500, 600, t + 0.06, 0.09, 0.3); noise(t + 0.02, 0.05, 0.1, "highpass", 3000); },
    boop(t) { osc("sine", 700, 900, t, 0.1, 0.4); },
    squish(t) { osc("sine", 500, 250, t, 0.15, 0.3); osc("sine", 250, 420, t + 0.1, 0.15, 0.25); },
    whoosh(t) { noise(t, 0.3, 0.25, "bandpass", 400, 2, sfxBus, 2500); },
    ding(t) { osc("sine", 1318, 1318, t, 0.5, 0.25); osc("sine", 1976, 1976, t + 0.08, 0.5, 0.18); },
    sparkle(t) { [1568, 2093, 2637, 3136].forEach((f, i) => osc("sine", f, f, t + i * 0.06, 0.25, 0.12)); },
    plop(t) { osc("sine", 600, 200, t, 0.15, 0.5); },
    ribbon(t) { noise(t, 0.4, 0.2, "highpass", 3000, 0.5, sfxBus, 6000); SFX.sparkle(t + 0.25); },
    chime(t) { [880, 1109, 1319, 1760].forEach((f, i) => osc("sine", f, f, t + i * 0.1, 0.6, 0.18)); },
    pat(t) { osc("sine", 300, 200, t, 0.08, 0.4); osc("sine", 300, 200, t + 0.13, 0.08, 0.35); },
    hugsfx(t) { osc("sine", 300, 500, t, 0.3, 0.25); SFX.sparkle(t + 0.2); },
    pour(t) { for (let i = 0; i < 7; i++) osc("sine", 400 + i * 60, 500 + i * 70, t + i * 0.05, 0.06, 0.08); }
  };
  function sfx(name) {
    if (!soundOn || !ensureAudio()) return;
    try { if (SFX[name]) SFX[name](ctx.currentTime + 0.005); } catch (e) {}
  }

  /* --- cartoon "formant" voices: yeee / nooo / hehe ... --- */
  const VOWELS = { i: [280, 2250], e: [430, 2050], a: [750, 1250], o: [470, 850], u: [330, 800] };
  function syl(t, d, f0a, f0b, v1, v2, vol, who) {
    const fs = who === "boy" ? 0.87 : 1;
    const src = ctx.createOscillator(); src.type = "sawtooth";
    src.frequency.setValueAtTime(f0a, t); src.frequency.linearRampToValueAtTime(f0b, t + d);
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 6; lg.gain.value = f0a * 0.02;
    lfo.connect(lg); lg.connect(src.frequency);
    const g = ctx.createGain(); env(g, t, 0.03, vol * 0.9, d);
    [0, 1].forEach((i) => {
      const b = ctx.createBiquadFilter(); b.type = "bandpass";
      b.frequency.setValueAtTime(VOWELS[v1][i] * fs, t);
      b.frequency.linearRampToValueAtTime(VOWELS[v2 || v1][i] * fs, t + d);
      b.Q.value = i ? 10 : 7;
      const bg = ctx.createGain(); bg.gain.value = i ? 2 : 4;
      src.connect(b); b.connect(bg); bg.connect(g);
    });
    g.connect(sfxBus);
    src.start(t); lfo.start(t); src.stop(t + d + 0.1); lfo.stop(t + d + 0.1);
  }
  const VOICES = {
    yee(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.1, b, b * 1.15, "e", "e", 1, w); syl(t + 0.09, 0.5, b * 1.2, b * 1.75, "e", "i", 1, w); },
    noo(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.07, b * 0.9, b * 0.9, "u", "u", 0.4, w); syl(t + 0.05, 0.65, b * 1.35, b * 0.8, "o", "u", 1, w); },
    hehe(t, w) { const b = w === "boy" ? 170 : 330; for (let i = 0; i < 4; i++) syl(t + i * 0.11, 0.08, b * (1.4 + (i % 2) * 0.15), b * 1.3, "e", "i", 0.8, w); },
    aww(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.25, b * 1.5, b * 1.3, "a", "a", 0.9, w); syl(t + 0.22, 0.4, b * 1.3, b * 0.95, "a", "o", 0.8, w); },
    oww(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.15, b * 1.3, b * 1.6, "a", "a", 1, w); syl(t + 0.14, 0.35, b * 1.6, b * 0.9, "o", "u", 0.9, w); },
    yay(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.12, b * 1.2, b * 1.5, "a", "e", 1, w); syl(t + 0.13, 0.4, b * 1.6, b * 2, "e", "e", 1, w); },
    ooh(t, w) { const b = w === "boy" ? 170 : 330; syl(t, 0.55, b * 1.3, b * 1.1, "u", "o", 0.9, w); }
  };
  function voice(name, who, delay) {
    if (!soundOn || !ensureAudio()) return;
    try { if (VOICES[name]) VOICES[name](ctx.currentTime + 0.01 + (delay || 0), who || "madam"); } catch (e) {}
  }

  /* --- original Bollywood-flavoured synth music (no copyrighted songs) --- */
  const TRACKS = {
    romance: { bpm: 80, root: 261.63, scale: [0, 2, 4, 6, 7, 9, 11], inst: "flute", vol: 0.2, drone: true,
      leads: ["4 - 5 - 4 - 2 -  0 - 2 - 4 - - -  5 - 6 - 7 - 6 -  5 - 4 - 2 - 0 -", "2 - 4 - 5 - 6 -  7 - - - 6 - 5 -  4 - 5 - 4 - 2 -  0 - - - - - - -"],
      drums: "d . s . g . s .", bass: [0, 4, 5, 3], bassHits: [0] },
    play: { bpm: 126, root: 293.66, scale: [0, 2, 4, 7, 9], inst: "pluck", vol: 0.2, drone: false,
      leads: ["0 0 1 - 2 - 1 -  0 - 1 2 3 - 2 -  3 3 4 - 3 - 2 1  2 - 1 - 0 - - -", "5 - 4 - 3 - 2 -  3 - 2 1 0 - - -  0 1 2 3 4 3 2 1  2 - 0 - 0 - - -"],
      drums: "D s t D s t D t", bass: [0, 0, 3, 2], bassHits: [0, 4] },
    care: { bpm: 68, root: 220, scale: [0, 2, 3, 5, 7, 8, 10], inst: "flute", vol: 0.2, drone: true,
      leads: ["4 - - 3 - 2 - -  1 - - 2 - 0 - -  2 - 3 - 4 - 5 -  4 - 3 - 2 - 0 -"],
      drums: "d . . s g . . s", bass: [0, 3, 4, 0], bassHits: [0] },
    final: { bpm: 110, root: 261.63, scale: [0, 2, 4, 5, 7, 9, 11], inst: "shehnai", vol: 0.15, drone: false,
      leads: ["4 - 4 5 4 - 2 -  0 2 4 - 7 - 5 4  5 - 5 6 5 - 4 -  2 4 2 0 - - - -", "7 - 6 - 5 - 4 -  2 - 4 - 5 - - -  7 - 8 - 7 - 5 -  4 - 2 - 0 - - -"],
      drums: "D s g t D s g t", bass: [0, 4, 3, 0], bassHits: [0, 4] }
  };
  const music = { name: "", tr: null, step: 0, next: 0, stepDur: 0.4, timer: null };
  function parseLead(str) {
    const toks = str.trim().split(/\s+/), out = new Array(toks.length).fill(null);
    for (let i = 0; i < toks.length; i++) {
      if (/^-?\d+$/.test(toks[i])) { let len = 1; while (i + len < toks.length && toks[i + len] === "-") len++; out[i] = { deg: parseInt(toks[i], 10), len: len }; }
    }
    return out;
  }
  function degFreq(tr, deg) {
    const n = tr.scale.length, oct = Math.floor(deg / n), idx = ((deg % n) + n) % n;
    return tr.root * Math.pow(2, (tr.scale[idx] + 12 * oct) / 12);
  }
  function iFlute(f, t, d, v) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 2; g2.gain.value = 0.18;
    lfo.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(d * 0.6, 0.35));
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.07);
    g.gain.setValueAtTime(v, t + Math.max(0.08, d - 0.12)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
    lp.type = "lowpass"; lp.frequency.value = 3200;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(musicIn);
    [o, o2, lfo].forEach((x) => { x.start(t); x.stop(t + d + 0.2); });
    noise(t, d, 0.012, "bandpass", f * 3, 3, musicIn);
  }
  function iPluck(f, t, d, v) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter(), g2 = ctx.createGain();
    o.type = "triangle"; o.frequency.value = f; o2.type = "square"; o2.frequency.value = f * 2; g2.gain.value = 0.12;
    const len = Math.max(d, 0.35) * 1.3;
    env(g, t, 0.005, v, len);
    lp.type = "lowpass"; lp.frequency.setValueAtTime(3600, t); lp.frequency.exponentialRampToValueAtTime(1200, t + len);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(musicIn);
    o.start(t); o2.start(t); o.stop(t + len + 0.1); o2.stop(t + len + 0.1);
  }
  function iShehnai(f, t, d, v) {
    const g = ctx.createGain(), bp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    bp.type = "bandpass"; bp.frequency.value = 1300; bp.Q.value = 0.9; lp.type = "lowpass"; lp.frequency.value = 3000;
    lfo.frequency.value = 5.5; lg.gain.value = f * 0.007; lfo.connect(lg);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.05);
    g.gain.setValueAtTime(v, t + Math.max(0.06, d - 0.1)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.1);
    [-8, 8].forEach((c) => {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = c; lg.connect(o.frequency);
      o.connect(bp); o.start(t); o.stop(t + d + 0.2);
    });
    bp.connect(lp); lp.connect(g); g.connect(musicIn); lfo.start(t); lfo.stop(t + d + 0.2);
  }
  function iTanpura(f, t) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = 800;
    env(g, t, 0.02, 0.05, 2.0);
    o.connect(lp); lp.connect(g); g.connect(musicIn); o.start(t); o.stop(t + 2.2);
  }
  function drum(ch, t) {
    if (ch === "D") { osc("sine", 150, 58, t, 0.3, 0.42, musicBus); noise(t, 0.03, 0.12, "bandpass", 1800, 1, musicBus); }
    else if (ch === "d") osc("sine", 170, 70, t, 0.22, 0.28, musicBus);
    else if (ch === "t") noise(t, 0.06, 0.16, "bandpass", 3400, 2, musicBus);
    else if (ch === "g") osc("sine", 220, 140, t, 0.18, 0.22, musicBus);
    else if (ch === "n") { osc("sine", 520, 480, t, 0.1, 0.18, musicBus); osc("sine", 1040, 900, t, 0.06, 0.06, musicBus); }
    else if (ch === "s") noise(t, 0.04, 0.06, "highpass", 7000, 1, musicBus);
  }
  function playStep(step, t) {
    const tr = music.tr; if (!tr) return;
    const pos = step % 8, bar = Math.floor(step / 8) % 4;
    const lead = tr.parsed[Math.floor(step / 32) % tr.parsed.length][step % 32];
    if (lead) {
      const f = degFreq(tr, lead.deg), d = lead.len * music.stepDur * 0.95;
      if (tr.inst === "flute") iFlute(f, t, d, tr.vol); else if (tr.inst === "pluck") iPluck(f, t, d, tr.vol); else iShehnai(f, t, d, tr.vol);
    }
    const dr = tr.drumArr[pos]; if (dr && dr !== ".") drum(dr, t);
    if (tr.bassHits.indexOf(pos) >= 0) osc("sine", degFreq(tr, tr.bass[bar] - tr.scale.length) , degFreq(tr, tr.bass[bar] - tr.scale.length), t, 0.5, 0.22, musicBus);
    if (tr.drone && pos % 2 === 0) iTanpura(pos === 0 ? tr.root * 0.75 : tr.root * 0.5, t);
  }
  function musicShouldPlay() { return soundOn && musicOn && !personalPlaying && !document.hidden; }
  function musicTick() {
    if (!ctx || ctx.state !== "running" || !music.tr || !musicShouldPlay()) return;
    if (music.next < ctx.currentTime - 0.3) music.next = ctx.currentTime + 0.05;
    while (music.next < ctx.currentTime + 0.25) {
      try { playStep(music.step, music.next); } catch (e) {}
      music.next += music.stepDur; music.step++;
    }
  }
  function setTrack(name) {
    const tr = TRACKS[name]; if (!tr || music.name === name) return;
    if (!tr.parsed) { tr.parsed = tr.leads.map(parseLead); tr.drumArr = tr.drums.split(" "); }
    music.name = name; music.tr = tr; music.step = 0; music.stepDur = 30 / tr.bpm;
    music.next = ctx ? ctx.currentTime + 0.12 : 0;
    if (ctx && musicBus) {
      const n = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(n); musicBus.gain.setValueAtTime(musicBus.gain.value, n);
      musicBus.gain.linearRampToValueAtTime(0.05, n + 0.05); musicBus.gain.linearRampToValueAtTime(0.5, n + 0.7);
    }
  }
  function startSoftMusic() {
    musicOn = true; ensureAudio();
    if (!music.tr) setTrack(TRACK_FOR[current] || "romance");
    if (!music.timer) music.timer = setInterval(musicTick, 40);
    setText("musicBtn", "🎶");
  }
  function stopSoftMusic() { musicOn = false; setText("musicBtn", "🎵"); }

  on(document, "visibilitychange", () => {
    if (!ctx) return;
    try { if (document.hidden) ctx.suspend(); else { ctx.resume(); music.next = 0; } } catch (e) {}
  });

  /* ==========================================================
     VISUAL FX
     ========================================================== */
  function emit(ch, cx, cy, o) {
    o = o || {};
    const sc = $(current); if (!sc) return;
    if (sc.querySelectorAll(".fx").length > 70) return;
    const r = sc.getBoundingClientRect(); if (!r.width) return;
    const el = document.createElement("span");
    el.className = "fx " + (o.cls || "");
    el.textContent = ch;
    el.style.setProperty("--x", ((cx - r.left) / r.width * 100) + "%");
    el.style.setProperty("--y", ((cy - r.top) / r.height * 100) + "%");
    el.style.setProperty("--dx", (o.dx || 0) + "px");
    el.style.setProperty("--dy", (o.dy === undefined ? -60 : o.dy) + "px");
    el.style.setProperty("--d", (o.d || 900) + "ms");
    el.style.setProperty("--r", (o.r || rand(-40, 40)) + "deg");
    sc.appendChild(el);
    setTimeout(() => el.remove(), (o.d || 900) + 120);
  }
  function burst(chars, pt, n) {
    for (let i = 0; i < n; i++) emit(chars[Math.floor(Math.random() * chars.length)], pt.x + rand(-14, 14), pt.y + rand(-10, 10), { dx: rand(-100, 100), dy: rand(-120, -20), d: rand(650, 1050) });
  }
  function word(txt, pt) { emit(txt, pt.x, pt.y - 20, { cls: "fx-word", d: 950, dx: 0, dy: 0 }); }
  function centerOf(el, fx, fy) {
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * (fx === undefined ? 0.5 : fx), y: r.top + r.height * (fy === undefined ? 0.5 : fy) };
  }
  function boyImg() { const b = $("boyPlay"); return (b && qs("img", b)) || b; }
  function boyPoint(fx, fy) { return centerOf(boyImg(), fx, fy); }
  function getMadam() { return qs(".madam-play"); }
  function react(el, cls, ms) {
    if (!el) return;
    el.className = el.className.replace(/\brx-[\w-]+\b/g, "").replace(/\s+/g, " ").trim();
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el._rt);
    el._rt = setTimeout(() => el.classList.remove(cls), ms || 800);
  }
  function ensureBadge(el) {
    let b = qs(".face-badge", el);
    if (!b) { el.insertAdjacentHTML("beforeend", '<div class="face-badge"><span></span></div>'); b = qs(".face-badge", el); }
    return b;
  }
  function setFace(el, key, hold) {
    if (!el) return;
    const F = FACES[key] || FACES.plead, b = ensureBadge(el);
    qs("span", b).textContent = F.e;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    el.dataset.face = key;
    clearTimeout(el._ft);
    if (hold) el._ft = setTimeout(() => { const base = el.dataset.base || "plead"; if (base !== key) setFace(el, base, 0); }, hold);
  }
  function setBase(el, key) { if (!el) return; el.dataset.base = key; setFace(el, key, 0); }
  function triggerBow(id) {
    const el = $(id); if (!el) return;
    el.classList.remove("bowing"); void el.offsetWidth; el.classList.add("bowing");
    setTimeout(() => el.classList.remove("bowing"), 1050);
  }
  function setMood(level, face) {
    const f = $("moodFill"); if (f) f.style.width = Math.max(12, Math.min(100, level)) + "%";
    setText("moodFace", face); setText("playMood", face);
  }
  function ambientTick() {
    if (document.hidden) return;
    const boy = $(BOYS[current] || "");
    if (boy) {
      const F = FACES[boy.dataset.face];
      if (F && F.fx && Math.random() < 0.7) {
        const r = boy.getBoundingClientRect();
        emit(F.fx[0], r.left + r.width * (0.5 + rand(-0.1, 0.1)), r.top + r.height * 0.1, { dx: rand(-12, 12), dy: F.up ? -55 : 70, d: 1300 });
      }
    }
    const sc = $(current); if (!sc) return;
    const r = sc.getBoundingClientRect();
    if (current === "playScreen") {
      emit(selectedPlace === "tree" ? pick(["🍃", "🌸"]) : "✨", r.left + r.width * rand(0.25, 0.75), r.top + r.height * 0.08, { dx: rand(-40, 40), dy: r.height * 0.5, d: 3200 });
    } else if (current === "finalScreen") {
      emit(pick(["🌸", "💗", "✨"]), r.left + r.width * rand(0.05, 0.95), r.top + 4, { dx: rand(-50, 50), dy: r.height * 0.7, d: 3600 });
    } else if (Math.random() < 0.6) {
      emit("✨", r.left + r.width * rand(0.1, 0.9), r.top + r.height * rand(0.2, 0.8), { dx: 0, dy: -30, d: 1600 });
    }
  }

  /* ==========================================================
     SCENE BUILDING (chair / tree)
     ========================================================== */
  function enhanceChoiceCards() {
    qsa(".choice-card").forEach((card) => {
      const art = qs(".choice-art", card); if (!art) return;
      const place = card.dataset.place;
      art.innerHTML = (place === "chair" ? chairChoiceSVG("cc" + Math.floor(rand(0, 1e5))) : treeSVG("ct" + Math.floor(rand(0, 1e5)))) +
        '<span class="spark s1">✦</span><span class="spark s2">' + (place === "chair" ? "♥" : "🌸") + "</span>";
      on(card, "pointermove", (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ry", (x * 14).toFixed(1) + "deg"); card.style.setProperty("--rx", (-y * 10).toFixed(1) + "deg");
      });
      on(card, "pointerleave", () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    });
  }
  function removeScene() {
    const s = $("sceneSet"); if (s) s.remove();
    const boy = $("boyPlay"); if (boy) { boy.classList.remove("in-scene", "wet", "drop-ready", "drop-hot"); }
  }
  function buildScene(place) {
    removeScene();
    const cast = qs(".play-cast"); if (!cast) return;
    const set = document.createElement("div");
    set.id = "sceneSet"; set.className = "scene-set " + place;
    if (place === "chair") {
      set.innerHTML = '<div class="sc-back sc-chair-back">' + chairBackSVG("pb") + '</div><div class="sc-front sc-chair-front">' + chairFrontSVG("pf") + '</div><div class="sc-ribbon">' + ribbonSVG("pr") + "</div>";
    } else {
      set.innerHTML = '<div class="sc-back sc-tree-back">' + treeSVG("pt") + '</div><div class="sc-front sc-tree-front">' + grassSVG("pg") + '</div><div class="sc-ribbon">' + ribbonSVG("pr") + "</div>";
    }
    cast.appendChild(set);
    const boy = $("boyPlay"); if (boy) boy.classList.add("in-scene");
  }
  function injectLoveRow() {
    const side = qs(".prop-side"); if (!side || $("loveRow")) return;
    const hint = qs(".prop-hint", side);
    const row = document.createElement("div"); row.id = "loveRow"; row.className = "love-row";
    LOVE.forEach((k) => {
      const b = document.createElement("button"); b.className = "prop-btn love-btn"; b.dataset.prop = k;
      b.innerHTML = "<span>" + props[k].icon + "</span><b>" + props[k].label + "</b>"; row.appendChild(b);
    });
    side.insertBefore(row, hint || null);
    if (hint) hint.textContent = L.hint;
  }

  /* ==========================================================
     SCREEN FLOW
     ========================================================== */
  function setScreen(id, count) {
    clearTimers();
    current = id;
    screens.forEach((s) => { const e = $(s); if (e) e.classList.toggle("active", s === id); });
    setText("pageCount", String(count).padStart(2, "0") + " / 06");
    const fl = $("screenFlash");
    if (fl) { fl.classList.remove("flash"); void fl.offsetWidth; fl.classList.add("flash"); }
    const b = BASE[id];
    if (b) {
      setBase($(BOYS[id]), b[0]);
      const m = MADAMS[id] ? qs(MADAMS[id]) : null;
      if (m && b[1]) setBase(m, b[1]);
    }
    setTrack(TRACK_FOR[id] || "romance");
  }
  function shufflePropTable() {
    const grid = $("propTable"); if (!grid) return;
    const buttons = qsa(".prop-btn", grid);
    for (let i = buttons.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = buttons[i]; buttons[i] = buttons[j]; buttons[j] = t; }
    buttons.forEach((b) => grid.appendChild(b));
  }
  function openIntro() {
    setScreen("introScreen", 1);
    setText("welcomeLine", pick(TEXT.welcome, "welcome") || "Madam ji, ek chhoti si duniya sirf aapke liye. 🌸");
    setMood(45, "🥺");
    triggerBow("introBoy");
    shufflePropTable();
  }
  function startApology() {
    sfx("pop");
    setText("apologyCopy", TEXT.apology || "Meri Madam, mujhse galti hui. Main dil se sorry hoon.");
    startSoftMusic();
    setScreen("apologyScreen", 2);
    setMood(50, "🥺");
    triggerBow("apologyBoy");
    later(() => voice("aww", "boy"), 500);
  }
  function showChoice() {
    sfx("pop");
    setScreen("choiceScreen", 3);
    setMood(58, "🤨");
  }
  function choosePlace(place) {
    selectedPlace = place; selectedProp = null; tapCount = 0; hits = 0;
    sfx("pop");
    setScreen("playScreen", 4);
    const bg = $("playBg"); if (bg) bg.src = place === "chair" ? "assets/room.svg" : "assets/garden.svg";
    buildScene(place);
    setText("playBubble", pick(TEXT.playfulIntro, "playful") || "Oho Madam... ab aapki cute si shararat shuru! 🥺");
    setText("playDialogue", pick(T(place === "chair" ? "chairLines" : "treeLines", L[place]), "seat_" + place));
    hideEl("playActions"); hideEl("tapPanel");
    qsa(".prop-btn").forEach((b) => b.classList.remove("chosen"));
    setMood(62, "😼");
    const boy = $("boyPlay"), madam = getMadam();
    react(boy, "rx-plop", 900); later(() => sfx("plop"), 380);
    react(madam, "rx-slidein", 900);
    later(() => { sfx("ribbon"); setFace(boy, "shock", 1400); }, 800);
    later(() => { voice("yee", "madam"); setFace(madam, "evil", 1600); }, 1100);
    later(() => { voice("noo", "boy"); setFace(boy, "scared", 1500); sfx("ding"); }, 1800);
  }

  /* ---------- hits ---------- */
  function lineFor(prop) {
    const o = TEXT.objectLines && TEXT.objectLines[prop];
    return pick(o && o.length ? o : (L.love[prop] || L.generic), "prop_" + prop);
  }
  function wetBoy() {
    const boy = $("boyPlay"); if (!boy) return;
    boy.classList.add("wet");
    for (let i = 0; i < 7; i++) later(() => { const p = boyPoint(rand(0.3, 0.7), rand(0.15, 0.5)); emit("💧", p.x, p.y, { dx: rand(-20, 20), dy: 90, d: 900 }); }, i * 230);
    later(() => boy.classList.remove("wet"), 4200);
  }
  function hit(prop, pt, o) {
    o = o || {};
    const H = HITS[prop] || HITS.ball, boy = $("boyPlay"), madam = getMadam();
    if (!boy) return;
    pt = pt || boyPoint(0.5, 0.38);
    sfx(H.sfx); react(boy, H.rx, 850);
    word(H.word, pt); burst(H.parts, pt, o.small ? 4 : 8);
    setFace(boy, H.face, 2400);
    const cs = $("comicStars");
    if (cs) {
      cs.textContent = pick(["✦ ✧ ✦", "★ ✦ ★", "💫 ✦ 💫"], "stars");
      boy.classList.remove("reacting"); void boy.offsetWidth; boy.classList.add("reacting");
      later(() => boy.classList.remove("reacting"), 900);
    }
    if (H.wet) wetBoy();
    (H.extra || []).forEach((x) => later(() => sfx(x[1]), x[0]));
    later(() => voice(H.voice, "boy"), 90);
    if (!o.small) {
      setFace(madam, H.love ? "love" : pick(["giggle", "tearjoy", "evil"], "mface"), 1900);
      react(madam, "rx-cheer", 800); later(() => voice("hehe", "madam"), 300);
    }
    if (H.love) burst(["💗", "💖", "💕"], boyPoint(0.5, 0.15), 6);
    setText("playBubble", pick(L.shout, "shout"));
    setText("playDialogue", o.line !== undefined ? o.line : lineFor(prop));
    hits++;
    setMood(Math.min(92, 68 + hits * 3), H.love ? "🥰" : "😼");
    if (o.final !== false) { showEl("playActions"); hideEl("tapPanel"); }
  }
  function flyProp(prop, from, to, cb) {
    const f = $("flyingItem"), sc = $("playScreen");
    if (!f || !sc || !f.animate) { if (cb) cb(); return; }
    const sr = sc.getBoundingClientRect(), dx = to.x - from.x, dy = to.y - from.y;
    f.textContent = props[prop].icon; f.style.left = (from.x - sr.left) + "px"; f.style.top = (from.y - sr.top) + "px"; f.style.opacity = "1";
    f.classList.remove("fly");
    sfx("whoosh");
    let done = false;
    const finish = () => { if (done) return; done = true; f.style.opacity = "0"; if (cb) cb(); };
    const a = f.animate([
      { transform: "translate(-50%,-50%) scale(.6) rotate(0deg)" },
      { transform: "translate(calc(-50% + " + (dx * 0.5) + "px),calc(-50% + " + (dy * 0.5 - 70) + "px)) scale(1.2) rotate(240deg)", offset: 0.5 },
      { transform: "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px)) scale(1) rotate(520deg)" }
    ], { duration: 620, easing: "ease-in-out" });
    a.onfinish = finish; setTimeout(finish, 800);
  }
  function announce(prop) {
    const boy = $("boyPlay"), madam = getMadam(), love = props[prop].type === "love";
    sfx("pop"); voice(love ? "aww" : "yee", "madam"); setFace(madam, love ? "love" : "evil", 1600);
    later(() => { voice(love ? "hehe" : "noo", "boy"); setFace(boy, love ? "blush" : "scared", 1400); }, 520);
  }
  function selectProp(prop) {
    const P = props[prop]; if (!P || current !== "playScreen") return;
    selectedProp = prop; tapCount = 0;
    qsa(".prop-btn").forEach((b) => b.classList.toggle("chosen", b.dataset.prop === prop));
    hideEl("playActions"); hideEl("tapPanel");
    setText("playDialogue", P.label + " select ho gaya! 😈");
    announce(prop);
    const btn = qs('.prop-btn[data-prop="' + prop + '"]'), to = boyPoint(0.5, 0.38), from = btn ? centerOf(btn) : { x: to.x + 220, y: to.y };
    if (P.type === "throw") later(() => flyProp(prop, from, to, () => hit(prop, to)), 420);
    else if (P.type === "tap") later(() => {
      setText("tapTitle", P.label + " se thodi si masti!"); setText("tapCount", "0 / 5"); showEl("tapPanel");
      setText("playBubble", "Madam, paanch baar pyaar se dabao aur meri funny reaction dekho! 😵");
      setText("playDialogue", "Pyaar se button dabao aur Mr. Karela ki cartoon reaction dekho!");
    }, 450);
    else if (P.type === "sound") later(() => hit(prop, to), 420);
    else { react(getMadam(), "rx-rush", 900); later(() => hit(prop, to), 380); }
  }
  function tapAction() {
    if (!selectedProp) return;
    tapCount++;
    setText("tapCount", Math.min(tapCount, 5) + " / 5");
    const last = tapCount >= 5;
    hit(selectedProp, boyPoint(rand(0.35, 0.65), rand(0.25, 0.5)), {
      small: !last, final: last,
      line: last ? undefined : tapCount + " baar ki masti! Mr. Karela ka funny reaction level " + tapCount + " ho gaya! 😂"
    });
    if (!last) setText("playBubble", pick(T("tapLines", ["Aah! Bas Madam, main samajh gaya! 😅", "Arey, cartoon wali aankhein ghoom gayi! 😵"]), "tapline"));
    else hideEl("tapPanel");
  }
  function afterRound() {
    selectedProp = null; tapCount = 0;
    hideEl("playActions"); hideEl("tapPanel");
    qsa(".prop-btn").forEach((b) => b.classList.remove("chosen"));
    setText("playDialogue", "Madam, ab next item try karein ya mujhe thoda rest milega? 😅");
    setText("playBubble", "Main ready hoon... par thoda sa mercy bhi chalega! 🥺");
    setBase($("boyPlay"), "plead"); sfx("tick");
    setMood(69, "😼");
  }
  function forgive() {
    const rb = qs("#sceneSet .sc-ribbon");
    hideEl("playActions"); hideEl("tapPanel");
    if (rb) rb.classList.add("untie");
    sfx("ribbon"); voice("yay", "boy", 0.1);
    setFace($("boyPlay"), "cheer", 0); setFace(getMadam(), "love", 0);
    setText("playDialogue", "Ribbon khul gaya! Madam ne maaf kar diya! 💚");
    burst(["💚", "✨", "💗"], boyPoint(0.5, 0.3), 8);
    later(goCare, 1300);
  }
  function goCare() {
    setScreen("careScreen", 5);
    triggerBow("careBoy");
    setText("careResponse", "Aapki care se Mr. Karela ka mood better ho raha hai. 💗");
    const cb = $("careBoy"); if (cb) cb.classList.remove("healed");
    qsa(".care-option").forEach((b) => b.classList.remove("selected"));
    setMood(88, "🥹");
    sfx("chime");
  }
  const CARE = {
    bandage:  { sfx: "pat",    face: "happy", fx: ["🩹", "✨"] },
    medicine: { sfx: "squish", face: "happy", fx: ["✨", "🧴"] },
    kiss:     { sfx: "smooch", face: "love",  fx: ["💋", "💗", "💖"], voice: "aww" },
    hug:      { sfx: "hugsfx", face: "love",  fx: ["💞", "🤗", "💗"], voice: "aww" },
    head:     { sfx: "pat",    face: "cozy",  fx: ["💗", "✨"] },
    chai:     { sfx: "pour",   face: "happy", fx: ["☕", "♨️"] }
  };
  function careAction(action, btn) {
    qsa(".care-option").forEach((b) => b.classList.remove("selected"));
    if (btn) btn.classList.add("selected");
    const boy = $("careBoy"), C = CARE[action] || CARE.head;
    if (boy) boy.classList.add("healed");
    const copy = TEXT.care && TEXT.care[action];
    setText("careResponse", copy || "Thank you Madam, ab achha feel ho raha hai. 💗");
    sfx(C.sfx); setFace(boy, C.face, 3000);
    react(boy, action === "kiss" || action === "hug" ? "rx-love" : "rx-squish", 900);
    if (C.voice) voice(C.voice, "boy", 0.1);
    burst(C.fx, centerOf(boy, 0.5, 0.3), action === "kiss" || action === "hug" ? 9 : 5);
    later(() => sfx("sparkle"), 350);
    setMood(Math.min(100, 90 + Math.floor(rand(0, 10))), "🥹");
  }
  function fireworks() {
    for (let i = 0; i < 6; i++) later(() => {
      const sc = $("finalScreen"); if (!sc) return;
      const r = sc.getBoundingClientRect();
      burst(["✨", "🎆", "💖", "⭐", "🌸"], { x: r.left + r.width * rand(0.2, 0.8), y: r.top + r.height * rand(0.15, 0.5) }, 9);
      sfx("sparkle");
    }, i * 450 + 300);
  }
  function goFinal() {
    setScreen("finalScreen", 6);
    triggerBow("final-boy");
    setText("finalCopy", TEXT.final || "Main dil se sorry hoon, Madam. Aage se apne actions se better karne ki koshish karunga. ❤️");
    const fs = $("finalScreen"); if (fs) fs.classList.add("final-bloom");
    setMood(100, "💗");
    sfx("chime"); voice("aww", "madam", 0.3);
    fireworks();
  }
  function surprise() {
    setText("surpriseCopy", TEXT.surprise || "Madam, aap mere liye bahut special ho. 💗");
    showEl("surpriseModal"); sfx("chime");
  }
  function reset() {
    hideEl("surpriseModal"); hideEl("settingsModal");
    selectedProp = null; tapCount = 0; hits = 0;
    removeScene();
    openIntro();
  }
  function uploadAudio(file) {
    const player = $("personalAudio"); if (!player) return;
    if (personalAudioUrl) URL.revokeObjectURL(personalAudioUrl);
    if (!file) return;
    personalAudioUrl = URL.createObjectURL(file);
    player.src = personalAudioUrl; player.classList.remove("hidden");
    const p = player.play(); if (p && p.catch) p.catch(() => {});
  }

  /* ==========================================================
     DRAG & DROP (hit) + tap fallback
     ========================================================== */
  let drag = null, suppressClickUntil = 0;
  function pointInBoy(x, y) {
    const img = boyImg(); if (!img) return false;
    const r = img.getBoundingClientRect(), px = r.width * 0.14, py = r.height * 0.08;
    return x >= r.left - px && x <= r.right + px && y >= r.top - py && y <= r.bottom + py;
  }
  function startDrag(d) {
    const g = document.createElement("div"); g.className = "drag-ghost"; g.textContent = props[d.prop].icon;
    document.body.appendChild(g); d.ghost = g; d.btn.classList.add("dragging");
    const boy = $("boyPlay"); if (boy) boy.classList.add("drop-ready");
    qsa(".prop-btn").forEach((b) => b.classList.toggle("chosen", b === d.btn));
    hideEl("playActions"); hideEl("tapPanel");
    sfx("pop"); voice(props[d.prop].type === "love" ? "aww" : "yee", "madam"); setFace(getMadam(), "evil", 1500);
    setText("playDialogue", props[d.prop].label + " pakda hai... ab Mr. Karela ke paas le jao! 😈");
  }
  function moveGhost(d, x, y) {
    if (d.ghost) { d.ghost.style.left = x + "px"; d.ghost.style.top = y + "px"; }
    const boy = $("boyPlay"); if (boy) boy.classList.toggle("drop-hot", pointInBoy(x, y));
  }
  function finishDrag(d, x, y, cancel) {
    if (d.ghost) d.ghost.remove();
    d.btn.classList.remove("dragging");
    const boy = $("boyPlay"); if (boy) boy.classList.remove("drop-ready", "drop-hot");
    if (cancel) return;
    if (pointInBoy(x, y)) {
      selectedProp = d.prop;
      const P = props[d.prop];
      if (P.type === "love") { react(getMadam(), "rx-rush", 900); later(() => hit(d.prop, { x: x, y: y }), 330); }
      else hit(d.prop, { x: x, y: y });
      voice("noo", "boy", 0.05);
    } else {
      sfx("tick"); setText("playDialogue", pick(L.miss, "miss")); setFace(getMadam(), "giggle", 1400);
    }
  }
  function bindProp(btn) {
    if (btn._bound) return; btn._bound = true;
    on(btn, "pointerdown", (e) => {
      if (e.button > 0 || !props[btn.dataset.prop] || current !== "playScreen") return;
      drag = { btn: btn, prop: btn.dataset.prop, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, id: e.pointerId };
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    });
    on(btn, "pointermove", (e) => {
      const d = drag; if (!d || d.btn !== btn || d.id !== e.pointerId) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 10) { d.moved = true; startDrag(d); }
      if (d.moved) moveGhost(d, e.clientX, e.clientY);
    });
    const end = (e, cancel) => {
      const d = drag; if (!d || d.btn !== btn || d.id !== e.pointerId) return;
      drag = null;
      try { btn.releasePointerCapture(e.pointerId); } catch (_) {}
      suppressClickUntil = performance.now() + 500;
      if (d.moved) finishDrag(d, e.clientX, e.clientY, cancel);
      else if (!cancel) selectProp(d.prop);
    };
    on(btn, "pointerup", (e) => end(e, false));
    on(btn, "pointercancel", (e) => end(e, true));
    on(btn, "click", () => { if (performance.now() < suppressClickUntil) return; selectProp(btn.dataset.prop); });
  }

  /* ==========================================================
     INIT
     ========================================================== */
  injectCSS();
  enhanceChoiceCards();
  injectLoveRow();
  qsa(".prop-btn").forEach(bindProp);
  Object.keys(BOYS).forEach((k) => { const e = $(BOYS[k]); if (e) ensureBadge(e); });
  Object.keys(MADAMS).forEach((k) => { const e = qs(MADAMS[k]); if (e) ensureBadge(e); });

  on($("startBtn"), "click", startApology);
  on($("surpriseBtn"), "click", surprise);
  on($("closeSurprise"), "click", () => hideEl("surpriseModal"));
  on($("surpriseOkay"), "click", () => { hideEl("surpriseModal"); sfx("pop"); });
  on($("toChoiceBtn"), "click", showChoice);
  qsa(".choice-card").forEach((b) => on(b, "click", () => choosePlace(b.dataset.place)));
  on($("tapActionBtn"), "click", tapAction);
  on($("againBtn"), "click", afterRound);
  on($("forgiveBtn"), "click", forgive);
  qsa(".care-option").forEach((b) => on(b, "click", () => careAction(b.dataset.care, b)));
  on($("finalBtn"), "click", goFinal);
  on($("restartBtn"), "click", reset);
  on($("homeBtn"), "click", reset);
  on($("settingsBtn"), "click", () => showEl("settingsModal"));
  on($("soundBtn"), "click", () => {
    soundOn = !soundOn; setText("soundBtn", soundOn ? "🔊" : "🔇");
    if (soundOn) { ensureAudio(); sfx("pop"); }
  });
  on($("musicBtn"), "click", () => { if (musicOn) stopSoftMusic(); else startSoftMusic(); });
  on($("audioUpload"), "change", (e) => uploadAudio(e.target.files && e.target.files[0]));
  on($("stopAudio"), "click", () => { const p = $("personalAudio"); if (p) p.pause(); });
  on($("closeSettings"), "click", () => hideEl("settingsModal"));
  const pa = $("personalAudio");
  if (pa) {
    on(pa, "play", () => { personalPlaying = true; });
    on(pa, "pause", () => { personalPlaying = false; if (ctx) music.next = 0; });
    on(pa, "ended", () => { personalPlaying = false; if (ctx) music.next = 0; });
  }
  // Long-press / double-click / right-click on music icon opens the audio panel.
  on($("musicBtn"), "dblclick", () => showEl("settingsModal"));
  on($("musicBtn"), "contextmenu", (e) => { e.preventDefault(); showEl("settingsModal"); });
  let holdTimer;
  on($("musicBtn"), "touchstart", () => { holdTimer = setTimeout(() => showEl("settingsModal"), 650); }, { passive: true });
  ["touchend", "touchcancel"].forEach((ev) => on($("musicBtn"), ev, () => clearTimeout(holdTimer), { passive: true }));

  // 2.5D parallax following the finger / mouse.
  on(document, "pointermove", (e) => {
    const app = qs(".app"), g = qs(".game"); if (!app || !g) return;
    const r = app.getBoundingClientRect(); if (!r.width) return;
    g.style.setProperty("--px", clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1).toFixed(3));
    g.style.setProperty("--py", clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1).toFixed(3));
  }, { passive: true });

  setInterval(ambientTick, 1400);
  openIntro();
})();