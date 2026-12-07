// Mini leitor de scripts Ren'Py para o navegador.
// Lê game/script.rpy e toca as falas: define Character, say, narração,
// extend, {i}/{b}, scene black, label/return. Comentários (#) viram
// marcadores de direção de arte, visíveis no "modo diretor" (tecla D ou ?dev=1).

(function () {
  "use strict";

  // ---------- Parser ----------
  const SFX = {
    // Fita adesiva descolando (~0,4 s): chiado agudo picotado em estalinhos, subindo de tom, que corta seco.
    fita: function (ctx, out) {
      const t = ctx.currentTime + 0.01, dur = 0.34 + Math.random() * 0.08;
      const b = ctx.createBuffer(1, Math.ceil(dur * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0);
      // ruído com "grão": vários estalinhos por centésimo de segundo, mais densos e fortes no fim
      let env = 0;
      for (let i = 0; i < d.length; i++) {
        const x = i / d.length;
        if (Math.random() < 0.004 + 0.012 * x) env = 0.5 + Math.random() * 0.5;
        env *= 0.9965;
        d[i] = (Math.random() * 2 - 1) * (0.25 + env) * (0.35 + 0.65 * x);
      }
      const s = ctx.createBufferSource(); s.buffer = b;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(1800, t); bp.frequency.exponentialRampToValueAtTime(4200, t + dur);
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9, t + 0.03);
      g.gain.setValueAtTime(1.1, t + dur - 0.02); g.gain.linearRampToValueAtTime(0.0001, t + dur);
      s.connect(bp); bp.connect(hp); hp.connect(g); g.connect(out);
      s.start(t); s.stop(t + dur + 0.02);
    },
    // "Plof" abafado de papelão caindo (~0,25 s): baque grave curto + sopro de ar filtrado.
    plof: function (ctx, out) {
      const t = ctx.currentTime + 0.01;
      const o = ctx.createOscillator(); o.type = "sine";
      o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(1.0, t + 0.006); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.25);
      const b = ctx.createBuffer(1, Math.ceil(0.2 * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = ctx.createBufferSource(); n.buffer = b;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(250, t + 0.15);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.7, t + 0.004); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      n.connect(lp); lp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.2);
    },
    grito: function (ctx, out) { if (window.GritoGlitch) window.GritoGlitch.play(ctx, { volume: 2, destination: out }); },
    // Estrondo grave longo (o mesmo da prévia de efeitos), ~10 s: impacto forte e um ronco que rola e some.
    estrondo: function (ctx, out) {
      const t = ctx.currentTime + 0.03;
      const nbuf = function (secs) { const b = ctx.createBuffer(1, Math.ceil(secs * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
      const src = function (secs, at) { const s = ctx.createBufferSource(); s.buffer = nbuf(secs); s.start(at); return s; };
      const filt = function (type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
      const gn = function (v) { const g = ctx.createGain(); g.gain.value = v; return g; };
      const hit = function (g, at, peak, a, d) { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + d); };
      const len = Math.ceil(6 * ctx.sampleRate), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const cv = ctx.createConvolver(); cv.buffer = ir;
      const wl = filt("lowpass", 1100), wg = gn(0.8); cv.connect(wl); wl.connect(wg); wg.connect(out);
      // impacto: estalo largo + soco grave saturado
      const k = src(0.6, t), kl = filt("lowpass", 3000), kg = gn(0); k.connect(kl); kl.connect(kg); kg.connect(out); kg.connect(cv); hit(kg, t, 0.55, 0.002, 0.22);
      const p = ctx.createOscillator(), pg = gn(0), sh = ctx.createWaveShaper(), curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 3); } sh.curve = curve;
      p.frequency.setValueAtTime(110, t); p.frequency.exponentialRampToValueAtTime(40, t + 0.35);
      p.connect(sh); sh.connect(pg); pg.connect(out); pg.connect(cv); hit(pg, t, 0.5, 0.003, 0.6); p.start(t); p.stop(t + 1.2);
      // ronco que rola
      const n = src(11, t), lp = filt("lowpass", 160, 0.8), g = gn(0); n.connect(lp); lp.connect(g); g.connect(out); g.connect(cv);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.75, t + 0.05); g.gain.exponentialRampToValueAtTime(0.3, t + 2.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 10.5);
      const lfo = ctx.createOscillator(), lg = gn(0.25); lfo.frequency.setValueAtTime(1.3, t); lfo.frequency.linearRampToValueAtTime(0.4, t + 9);
      lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + 10.5);
      lp.frequency.setValueAtTime(260, t); lp.frequency.exponentialRampToValueAtTime(90, t + 8);
      n.stop(t + 11);
      // subgrave que desce devagar
      const o = ctx.createOscillator(), og = gn(0); o.type = "sine";
      o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(28, t + 5);
      o.connect(og); og.connect(out); hit(og, t, 0.75, 0.01, 6); o.start(t); o.stop(t + 7);
      // segundo trovão distante, mais fraco
      const n2 = src(5, t + 3.2), l2 = filt("lowpass", 120), g2 = gn(0); n2.connect(l2); l2.connect(g2); g2.connect(out); g2.connect(cv); hit(g2, t + 3.2, 0.45, 0.4, 3.5);
    },
    // Rumor grave com rachaduras (o mesmo da prévia de efeitos), ~5 s.
    rumor: function (ctx, out) {
      const t = ctx.currentTime + 0.03;
      const nbuf = function (secs) { const b = ctx.createBuffer(1, Math.ceil(secs * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
      const src = function (secs, at) { const s = ctx.createBufferSource(); s.buffer = nbuf(secs); s.start(at); return s; };
      const filt = function (type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q != null) b.Q.value = q; return b; };
      const hit = function (g, at, peak, a, d) { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + d); };
      const len = Math.ceil(1.5 * ctx.sampleRate), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const cv = ctx.createConvolver(); cv.buffer = ir;
      const wl = filt("lowpass", 4000), wg = ctx.createGain(); wg.gain.value = 0.5; cv.connect(wl); wl.connect(wg); wg.connect(out);
      const n = src(5.2, t), lp = filt("lowpass", 120, 0.8), g = ctx.createGain(); g.gain.value = 0;
      n.connect(lp); lp.connect(g); g.connect(out);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1.0, t + 0.8); g.gain.setValueAtTime(1.0, t + 4); g.gain.linearRampToValueAtTime(0.0001, t + 5.2);
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lg.gain.value = 0.4; lfo.frequency.value = 0.8; lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + 5.2);
      const crack = function (at, a) { const c = src(0.05, at), hp = filt("highpass", 1800), cg = ctx.createGain(); cg.gain.value = 0; c.connect(hp); hp.connect(cg); cg.connect(out); cg.connect(cv); hit(cg, at, a, 0.0005, 0.006); };
      for (let i = 0; i < 55; i++) crack(t + 0.5 + Math.random() * 4, 0.08 + Math.random() * 0.25);
      [1.6, 3.1].forEach(function (at, j) {
        for (let k = 0; k < 12; k++) crack(t + at + k * (0.006 + Math.random() * 0.014), 0.5 + Math.random() * 0.5);
        const b = src(0.5, t + at), bp = filt("bandpass", 1100, 0.7), bg = ctx.createGain(); bg.gain.value = 0; b.connect(bp); bp.connect(bg); bg.connect(out); bg.connect(cv); hit(bg, t + at, j ? 0.5 : 0.7, 0.001, 0.08);
        const o = ctx.createOscillator(), og = ctx.createGain(); og.gain.value = 0; o.frequency.value = 90; o.connect(og); og.connect(out); hit(og, t + at, 0.5, 0.001, 0.12); o.start(t + at); o.stop(t + at + 0.5);
      });
    },
    // Gongo distante (o mesmo da prévia de efeitos): três batidas a 200% de volume, com reverb longo e abafado.
    gongo: function (ctx, out) {
      const VOL = 2.0, HITS = 3, GAP = 1.8, t0 = ctx.currentTime + 0.03;
      const len = Math.ceil(3.5 * ctx.sampleRate), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      const cv = ctx.createConvolver(); cv.buffer = ir;
      const wetLp = ctx.createBiquadFilter(); wetLp.type = "lowpass"; wetLp.frequency.value = 2500;
      const wet = ctx.createGain(); wet.gain.value = 0.9 * VOL;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2200;
      const dry = ctx.createGain(); dry.gain.value = 0.45 * VOL;
      lp.connect(dry); dry.connect(out); lp.connect(cv); cv.connect(wetLp); wetLp.connect(wet); wet.connect(out);
      const hit = function (g, t, peak, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
      const PARTIALS = [[1, 1, 4], [2, .8, 3.2], [2.38, .5, 2.6], [3.12, .45, 2.2], [4, .35, 1.8], [5.48, .25, 1.2], [6, .2, 1], [8.14, .12, .7]];
      for (let h = 0; h < HITS; h++) {
        const t = t0 + h * GAP, f0 = 98;
        PARTIALS.forEach(function (p) {
          const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0;
          o.frequency.value = f0 * p[0]; o.connect(g); g.connect(lp);
          hit(g, t, p[1] * 0.45, 0.004, p[2]); o.start(t); o.stop(t + p[2] + 0.5);
        });
        const nb = ctx.createBuffer(1, Math.ceil(0.2 * ctx.sampleRate), ctx.sampleRate), nd = nb.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        const n = ctx.createBufferSource(); n.buffer = nb;
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 600; bp.Q.value = 0.8;
        const ng = ctx.createGain(); ng.gain.value = 0;
        n.connect(bp); bp.connect(ng); ng.connect(lp); hit(ng, t, 0.2, 0.001, 0.03); n.start(t);
      }
    },
    // Buzina aguda (1,45 s), modelada como uma buzina elétrica de carro de verdade:
    //  - o diafragma bate num contato e gera um trem de pulsos estreitos (não uma onda "de sintetizador"),
    //    rico em harmônicos, em duas cornetas afinadas numa terça (~470 e ~590 Hz, um par agudo);
    //  - esses pulsos excitam as ressonâncias da corneta (formantes ~1,7 / 2,6 / 3,5 kHz), que dão o timbre metálico;
    //  - o contato não é perfeito: a afinação treme um pouco de forma irregular e o volume "rasga" levemente;
    //  - no ataque o diafragma engasga (começa mais grave e falhando) antes de firmar.
    // Cada vez sai um pouco diferente.
    buzina: function (ctx, out) {
      const rnd = function (a, b) { return a + Math.random() * (b - a); };
      const t0 = ctx.currentTime + 0.01, d = 1.45, end = t0 + d, stopAt = end + 0.03;
      // pulso estreito: harmônicos com envelope sinc (largura ~14% do ciclo)
      const N = 48, re = new Float32Array(N + 1), im = new Float32Array(N + 1), w = rnd(0.12, 0.16);
      for (let n = 1; n <= N; n++) im[n] = Math.sin(Math.PI * n * w) / (Math.PI * n * w) * Math.pow(n, -0.15);
      const wave = ctx.createPeriodicWave(re, im);
      // ruído de base (tremor do contato e chiado)
      const nlen = Math.ceil(ctx.sampleRate * (d + 0.05));
      const nbuf = ctx.createBuffer(1, nlen, ctx.sampleRate), nx = nbuf.getChannelData(0);
      for (let i = 0; i < nlen; i++) nx[i] = Math.random() * 2 - 1;
      // soma das duas cornetas
      const mix = ctx.createGain(); mix.gain.value = 1;
      [rnd(462, 478), rnd(582, 598)].forEach(function (f, n) {
        const o = ctx.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = f;
        // engasgo no ataque: começa ~1 semitom abaixo e sobe em ~50 ms
        o.detune.setValueAtTime(-rnd(80, 130), t0);
        o.detune.linearRampToValueAtTime(rnd(-4, 4), t0 + rnd(0.04, 0.06));
        o.detune.setValueAtTime(0, end - 0.06);
        o.detune.linearRampToValueAtTime(-rnd(20, 40), end);
        // tremor irregular de afinação (ruído filtrado bem grave)
        const jn = ctx.createBufferSource(); jn.buffer = nbuf; jn.loop = true;
        const jl = ctx.createBiquadFilter(); jl.type = "lowpass"; jl.frequency.value = rnd(18, 30);
        const jg = ctx.createGain(); jg.gain.value = rnd(60, 90); // ~±6–9 cents depois do filtro
        jn.connect(jl); jl.connect(jg); jg.connect(o.detune);
        jn.start(t0, rnd(0, d)); jn.stop(stopAt);
        // aspereza do contato: volume oscilando de forma irregular e rápida
        const g = ctx.createGain(); g.gain.value = n === 0 ? 0.55 : 0.45;
        const rn = ctx.createBufferSource(); rn.buffer = nbuf; rn.loop = true;
        const rl = ctx.createBiquadFilter(); rl.type = "bandpass"; rl.frequency.value = rnd(60, 110); rl.Q.value = 0.7;
        const rg = ctx.createGain(); rg.gain.value = 0.18;
        rn.connect(rl); rl.connect(rg); rg.connect(g.gain);
        rn.start(t0, rnd(0, d)); rn.stop(stopAt);
        o.connect(g); g.connect(mix);
        o.start(t0); o.stop(stopAt);
      });
      // corneta: formantes em paralelo + um pouco do som direto
      const body = ctx.createGain(); body.gain.value = 0.3;
      [[rnd(1600, 1800), 6, 1.0], [rnd(2500, 2750), 7, 0.8], [rnd(3350, 3650), 6, 0.5]].forEach(function (p) {
        const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = p[0]; bp.Q.value = p[1];
        const bg = ctx.createGain(); bg.gain.value = p[2] * 2.2;
        mix.connect(bp); bp.connect(bg); bg.connect(body);
      });
      const dry = ctx.createBiquadFilter(); dry.type = "lowpass"; dry.frequency.value = 2200;
      const dg = ctx.createGain(); dg.gain.value = 0.35;
      mix.connect(dry); dry.connect(dg); dg.connect(body);
      // saturação leve do alto-falante e corte de graves (a buzina não tem grave)
      const sh = ctx.createWaveShaper(), curve = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; curve[i] = Math.tanh(1.8 * x) / Math.tanh(1.8); }
      sh.curve = curve; sh.oversample = "2x";
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 380; hp.Q.value = 0.7;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6000;
      body.connect(sh); sh.connect(hp); hp.connect(lp);
      // envelope: engasgo (falha rápida) no ataque, sustentação, soltura curta
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t0);
      env.gain.linearRampToValueAtTime(1.4, t0 + 0.006);
      env.gain.linearRampToValueAtTime(0.5, t0 + 0.02);
      env.gain.linearRampToValueAtTime(1.6, t0 + 0.035);
      env.gain.linearRampToValueAtTime(1.3, t0 + 0.08);
      env.gain.setValueAtTime(1.3, end - 0.04);
      env.gain.linearRampToValueAtTime(0, end);
      lp.connect(env);
      // ar/chiado do contato, bem baixo
      const ns = ctx.createBufferSource(); ns.buffer = nbuf;
      const nb = ctx.createBiquadFilter(); nb.type = "bandpass"; nb.frequency.value = 3000; nb.Q.value = 0.8;
      const ng = ctx.createGain(); ng.gain.value = 0.03;
      ns.connect(nb); nb.connect(ng); ng.connect(env);
      ns.start(t0); ns.stop(stopAt);
      env.connect(out);
    }
  };

  function parseString(src, pos) {
    // src[pos] é a aspa de abertura (" ou ')
    const q = src[pos];
    let out = "";
    let i = pos + 1;
    while (i < src.length) {
      const ch = src[i];
      if (ch === "\\" && i + 1 < src.length) {
        const nx = src[i + 1];
        out += nx === "n" ? "\n" : nx;
        i += 2;
        continue;
      }
      if (ch === q) return { value: out, end: i + 1 };
      out += ch;
      i++;
    }
    throw new Error("String sem fechamento");
  }

  function parseScript(text) {
    text = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    const lines = text.split("\n");
    const characters = {};
    const images = {};
    const colors = {};     // define cor_TAG = "#cor": cor de fundo da janela do retrato
    const crops = {};      // define recorte_TAG = "x y largura altura": parte da imagem que aparece na janela
    const movies = {};       // image NOME = Movie(play=[...]): vídeos que ocupam a tela inteira
    let spriteScale = 0.565;
    const punchSounds = {};  // define som_vpunch = "audio/x.mp3": som de cada tremor
    const holds = {};        // define travar_FUNDO = True: o fundo animado não deixa passar a fala até o vídeo acabar
    const ambients = {};     // define ambiente_FUNDO = "som": som contínuo enquanto o fundo estiver na tela
    const spriteRaise = {};  // define escala_sprites = "0.565": tamanho dos sprites de personagem (1 = tamanho do arquivo)
    let portraitScale = 0.5;  // define escala_retratos = "0.5": tamanho da imagem na tela (1 = tamanho do arquivo)
    const portraitOrder = [];
    const ops = [];
    const labels = {};
    const errors = [];
    let pendingNotes = [];

    lines.forEach(function (raw, idx) {
      const lineNo = idx + 1;
      const line = raw.trim();
      if (!line) return;

      if (line.startsWith("#")) {
        const note = line.replace(/^#+\s*/, "");
        // ignora o cabeçalho padrão do Ren'Py
        if (/^(The script of the game|Declare characters|name of the character|The game starts here)/.test(note)) return;
        if (note) pendingNotes.push(note);
        return;
      }

      let m = line.match(/^define\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*Character\(\s*(["'])/);
      if (m) {
        const s = parseString(line, line.indexOf(m[2], line.indexOf("Character(")));
        const color = (line.match(/color\s*=\s*["']([^"']+)["']/) || [])[1];
        const image = (line.match(/image\s*=\s*["']([^"']+)["']/) || [])[1];
        characters[m[1]] = { name: s.value, color: color, image: image };
        if (image && portraitOrder.indexOf(image) < 0) portraitOrder.push(image);
        return;
      }
      m = line.match(/^define\s+recorte_([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(["'])/);
      if (m) {
        const v = parseString(line, line.indexOf(m[2])).value.trim().split(/[\s,]+/).map(Number);
        if (v.length === 4 && v.every(function (n) { return n >= 0; })) crops[m[1]] = v;
        else errors.push("Linha " + lineNo + ": recorte precisa de 4 números: \"x y largura altura\".");
        return;
      }
      // define ambiente_tvermelha = "rumor": enquanto o fundo "bg tvermelha" estiver na tela,
      // toca baixinho, em loop, a versão contínua desse som (ver AMBIENTES no engine.js).
      // define travar_todeolho = True: enquanto o vídeo "bg todeolho" toca, a fala não passa
      // (nem com clique, nem com Auto, nem com Skip); quando ele chega ao último quadro, libera.
      // define travar_todeolho = 2: libera quando o vídeo chega a 2 segundos (o vídeo continua tocando).
      m = line.match(/^define\s+travar_(\w+)\s*=\s*["']?([\w.]+)/);
      if (m) { holds[m[1]] = /^[\d.]+$/.test(m[2]) ? parseFloat(m[2]) : m[2] !== "False"; return; }
      m = line.match(/^define\s+ambiente_(\w+)\s*=\s*["']?(\w+)/);
      if (m) { ambients[m[1]] = m[2]; return; }
      // define som_vpunch = "audio/thud.mp3": som que toca junto com todo "with vpunch" (vale para hpunch e pulo)
      m = line.match(/^define\s+som_(vpunch|hpunch|pulo)\s*=\s*(["'])(.+?)\2/);
      if (m) { punchSounds[m[1]] = m[3]; return; }
      // define subir_ishtar = "260": sobe os sprites desse personagem (pixels da tela). Para desenhos cortados embaixo.
      m = line.match(/^define\s+subir_(\w+)\s*=\s*["']?(-?[\d.]+)/);
      if (m) { spriteRaise[m[1]] = parseFloat(m[2]) || 0; return; }
      m = line.match(/^define\s+escala_sprites\s*=\s*["']?([\d.]+)/);
      if (m) { spriteScale = parseFloat(m[1]) || 0.565; return; }
      m = line.match(/^define\s+escala_retratos\s*=\s*["']?([\d.]+)/);
      if (m) { portraitScale = parseFloat(m[1]) || 0.5; return; }
      m = line.match(/^define\s+cor_([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(["'])/);
      if (m) {
        colors[m[1]] = parseString(line, line.indexOf(m[2])).value;
        return;
      }
      m = line.match(/^image\s+([^=]+?)\s*=\s*(.+)$/);
      if (m) {
        const q = m[2].search(/["']/);
        if (/^Movie\s*\(/.test(m[2])) {
          // image NOME = Movie(play=["videos/a.mp4", "videos/b.mp4"], loop=False)
          // Os vídeos tocam em sequência; o último repete (a não ser com loop=False, aí para no último quadro).
          // Som: audio=["audio/a.mp3", ""] toca cada som junto com o vídeo da mesma posição ("" = sem som),
          // começando quando o vídeo começa de fato, para ficarem sincronizados.
          const strs = function (src) {
            const out = [], re = /["']/g;
            let r, at = 0;
            while ((r = re.exec(src.slice(at)))) { const ps = parseString(src, at + r.index); out.push(ps.value); at = ps.end; re.lastIndex = 0; }
            return out;
          };
          const ai = m[2].search(/\baudio\s*=/);
          const files = strs(ai >= 0 ? m[2].slice(0, ai) : m[2]);
          const audio = ai >= 0 ? strs(m[2].slice(ai)) : [];
          if (files.length) { images[m[1].trim().replace(/\s+/g, " ")] = files[0]; movies[m[1].trim().replace(/\s+/g, " ")] = { files: files, audio: audio, loop: !/loop\s*=\s*False/.test(m[2]) }; }
          else errors.push("Linha " + lineNo + ": Movie sem arquivo de vídeo: " + line);
        }
        else if (q >= 0) images[m[1].trim().replace(/\s+/g, " ")] = parseString(m[2], q).value;
        else errors.push("Linha " + lineNo + ": image sem caminho de arquivo: " + line);
        return;
      }

      // define vpunch_mudo = vpunch: só para o Ren'Py entender o nome; o leitor web já conhece
      if (/^define\s+(vpunch|hpunch)_mudo\s*=/.test(line)) return;

      if (/^define\s/.test(line)) {
        errors.push("Linha " + lineNo + ": define inválido: " + line);
        return;
      }

      m = line.match(/^label\s+([A-Za-z_][A-Za-z0-9_.]*)\s*:/);
      if (m) { labels[m[1]] = ops.length; return; }

      const notes = pendingNotes;
      pendingNotes = [];

      if (/^return\b/.test(line)) { ops.push({ type: "return", notes: notes, line: lineNo }); return; }

      // scene / show / hide NOME [at ...] [with transição]
      // show screen NOME / hide screen NOME (interface)
      // show screen papel_caido with queda: as peças da interface de papel caem antes
      m = line.match(/^(show|hide)\s+screen\s+(\w+)(?:\s+with\s+(\w+))?/);
      if (m) { ops.push({ type: "screen", what: m[2], on: m[1] === "show", trans: m[3] || null, notes: notes, line: lineNo }); return; }

      m = line.match(/^(scene|show|hide)\s+(.+?)(?:\s+at\s+(\S+))?(?:\s+with\s+(\w+))?\s*$/);
      if (m) {
        const what = m[2].trim().replace(/\s+/g, " ");
        const tag = what.split(" ")[0];
        // Retratos (Adulto, Criança): show adulto happy / hide adulto
        if (m[1] !== "scene" && portraitOrder.indexOf(tag) >= 0) {
          const expr = what.split(" ").slice(1).join(" ") || null;
          if (m[1] === "hide" && expr) errors.push("Linha " + lineNo + ": use só 'hide " + tag + "' (sem expressão).");
          ops.push({ type: "portrait", tag: tag, on: m[1] === "show", expr: m[1] === "show" ? expr : null, notes: notes, line: lineNo });
          return;
        }
        ops.push({ type: m[1], what: what, at: m[3] || null, trans: m[4] || null, notes: notes, line: lineNo });
        return;
      }
      m = line.match(/^pause\s+([\d.]+)\s*$/);
      if (m) { ops.push({ type: "pause", secs: parseFloat(m[1]), notes: notes, line: lineNo }); return; }
      // pause sem número: espera um clique (como no Ren'Py)
      if (/^pause\s*$/.test(line)) { ops.push({ type: "pause", secs: null, notes: notes, line: lineNo }); return; }

      // play sound grito   (efeitos sintetizados na hora; ver SFX no engine.js)
      m = line.match(/^play\s+sound\s+["']?([A-Za-z_][A-Za-z0-9_]*)["']?\s*$/);
      if (m && SFX[m[1]]) { ops.push({ type: "sfx", name: m[1], notes: notes, line: lineNo }); return; }
      // play sound "audio/glitch.mp3"   (arquivo de som)   /   stop sound [fadeout 0.2]
      m = line.match(/^play\s+sound\s+(["'])(.+?\.(?:mp3|ogg|wav|m4a|opus))\1\s*$/i);
      if (m) { ops.push({ type: "sfx", file: m[2], notes: notes, line: lineNo }); return; }
      m = line.match(/^stop\s+sound(?:\s+fadeout\s+([\d.]+))?\s*$/);
      if (m) { ops.push({ type: "sfxstop", fade: m[1] ? parseFloat(m[1]) : 0, notes: notes, line: lineNo }); return; }

      // play music "audio/x.mp3" [fadeout 0] [fadein 0] [delay 2.0]   (trilha em loop; sem fadeout/fadein = crossfade de 1 s;
      //   delay = a nova só começa N s depois, sem segurar o texto)
      //   /   stop music [fadeout 2.0]
      m = line.match(/^play\s+music\s+(["'])(.+?\.(?:mp3|ogg|wav|m4a|opus))\1((?:\s+(?:fadein|fadeout|delay)\s+[\d.]+)*)\s*$/i);
      if (m) {
        const fo = m[3].match(/fadeout\s+([\d.]+)/i), fi = m[3].match(/fadein\s+([\d.]+)/i), dl = m[3].match(/delay\s+([\d.]+)/i);
        ops.push({ type: "bgm", file: m[2], fadeout: fo ? parseFloat(fo[1]) : null, fadein: fi ? parseFloat(fi[1]) : null, delay: dl ? parseFloat(dl[1]) : 0, notes: notes, line: lineNo });
        return;
      }
      m = line.match(/^stop\s+music(?:\s+fadeout\s+([\d.]+))?\s*$/);
      if (m) { ops.push({ type: "bgmstop", fade: m[1] ? parseFloat(m[1]) : 0, notes: notes, line: lineNo }); return; }

      // window hide: esconde a caixa de texto até a próxima fala (window show mostra de novo)
      m = line.match(/^window\s+(hide|show)\b/);
      if (m) { ops.push({ type: "window", hide: m[1] === "hide", notes: notes, line: lineNo }); return; }
      if (/^(with|play|stop|pause|window|queue|voice)\b/.test(line)) {
        ops.push({ type: "ignored", raw: line, notes: notes, line: lineNo });
        return;
      }

      // say: [who] [expressão] "texto"   (ex.: a happy "Claro." troca a cara do Adulto)
      m = line.match(/^(?:([A-Za-z_][A-Za-z0-9_]*)((?:\s+[A-Za-z_][A-Za-z0-9_]*)*)\s+)?(["'])/);
      if (m) {
        const qpos = line.indexOf(m[3]);
        const s = parseString(line, qpos);
        const who = m[1] || null;
        const attrs = (m[2] || "").trim();
        // c "Texto" with vpunch / hpunch: a tela treme quando a fala aparece (como no Ren'Py)
        // a "Texto" with pulo: o retrato de quem fala dá um pulinho
        const tail = line.slice(s.end).trim();
        // with vpunch_mudo / hpunch_mudo: o mesmo tremor, sem o som do define som_vpunch
        const pm = tail.match(/^with\s+(vpunch|hpunch|pulo|vpunch_mudo|hpunch_mudo)$/);
        if (tail && !pm) errors.push("Linha " + lineNo + ": não entendi o fim da fala: " + tail);
        const punch = pm ? pm[1] : null;
        if (who === "extend") ops.push({ type: "extend", text: s.value, punch: punch, notes: notes, line: lineNo });
        else {
          if (who && who !== "centered" && !characters[who]) errors.push("Linha " + lineNo + ": personagem '" + who + "' não definido.");
          let expr = null;
          if (attrs) {
            const ch = characters[who];
            if (!ch || !ch.image) errors.push("Linha " + lineNo + ": '" + who + "' não tem retrato (falta image=\"...\" no define), então não dá para usar '" + attrs + "'.");
            else expr = attrs;
          }
          ops.push({ type: "say", who: who, text: s.value, expr: expr, punch: punch, notes: notes, line: lineNo });
        }
        return;
      }

      errors.push("Linha " + lineNo + ": não entendi: " + line);
      if (notes.length) pendingNotes = notes;
    });

    if (pendingNotes.length) ops.push({ type: "ignored", raw: "", notes: pendingNotes });

    // Agrupa say + extends num só "passo" com vários pedaços
    const steps = [];
    let heldPortraits = [];   // show adulto happy entre uma fala e um extend: troca a cara nesse clique
    let heldShows = [];       // show shamhat ... entre uma fala e um extend: aparece nesse clique
    let heldSfx = [];         // play sound NOME entre uma fala e um extend: toca nesse clique
    ops.forEach(function (op, i) {
      if (op.type === "portrait" && steps.length && steps[steps.length - 1].type === "say") {
        let j = i + 1;
        while (j < ops.length && ops[j].type === "portrait") j++;
        if (j < ops.length && ops[j].type === "extend") { heldPortraits.push(op); return; }
      }
      // show/hide de sprite (ou show/hide screen) entre uma fala e um extend: acontece nesse pedaço da fala
      const heldType = function (o) { return o.type === "show" || o.type === "hide" || (o.type === "screen" && !o.trans); };
      if (heldType(op) && steps.length && steps[steps.length - 1].type === "say") {
        let j = i + 1;
        while (j < ops.length && (heldType(ops[j]) || ops[j].type === "portrait" || ops[j].type === "sfx")) j++;
        if (j < ops.length && ops[j].type === "extend") { heldShows.push(op); return; }
      }
      // play sound entre uma fala e um extend: toca no clique desse pedaço
      if (op.type === "sfx" && steps.length && steps[steps.length - 1].type === "say") {
        let j = i + 1;
        while (j < ops.length && (heldType(ops[j]) || ops[j].type === "portrait" || ops[j].type === "sfx")) j++;
        if (j < ops.length && ops[j].type === "extend") { heldSfx.push(op); return; }
      }
      if (op.type === "extend") {
        const prev = steps[steps.length - 1];
        if (prev && prev.type === "say") {
          prev.parts.push(op.text);
          prev.partNotes.push(op.notes);
          (prev.partPunch = prev.partPunch || []).push(op.punch);
          if (heldPortraits.length) {
            prev.partPortraits = prev.partPortraits || {};
            prev.partPortraits[prev.parts.length - 1] = heldPortraits;
            heldPortraits = [];
          }
          if (heldShows.length) {
            prev.partShows = prev.partShows || {};
            prev.partShows[prev.parts.length - 1] = heldShows;
            heldShows = [];
          }
          if (heldSfx.length) {
            prev.partSfx = prev.partSfx || {};
            prev.partSfx[prev.parts.length - 1] = heldSfx;
            heldSfx = [];
          }
        } else errors.push("Linha " + op.line + ": extend sem fala anterior.");
        return;
      }
      if (op.type === "say") {
        steps.push({ type: "say", who: op.who, expr: op.expr, parts: [op.text], partNotes: [op.notes], partPunch: [op.punch], line: op.line });
        return;
      }
      steps.push(op);
    });

    // recalcula índices de label (ops -> steps): simples, só "start" importa
    steps.forEach(function (s) {
      if ((s.type === "scene" || s.type === "show") && s.what !== "black" && !images[s.what])
        errors.push("Linha " + s.line + ": imagem '" + s.what + "' não definida (falta um image ... = \"...\").");
      const ptag = s.type === "portrait" ? s.tag : (s.type === "say" && s.expr ? characters[s.who].image : null);
      const pexpr = s.type === "portrait" ? s.expr : (s.type === "say" ? s.expr : null);
      if (ptag && pexpr && !images[ptag + " " + pexpr])
        errors.push("Linha " + s.line + ": expressão '" + ptag + " " + pexpr + "' não definida (falta um image " + ptag + " " + pexpr + " = \"...\").");
    });
    // expressão inicial de cada retrato: a primeira image TAG ... definida no script
    const portraits = portraitOrder.map(function (tag) {
      const first = Object.keys(images).filter(function (n) { return n.indexOf(tag + " ") === 0; })[0];
      return { tag: tag, color: colors[tag] || "#777", crop: crops[tag] || null, scale: portraitScale, expr: first ? first.slice(tag.length + 1) : null };
    });
    return { characters: characters, images: images, portraits: portraits, movies: movies, spriteScale: spriteScale, spriteRaise: spriteRaise, ambients: ambients, holds: holds, punchSounds: punchSounds, steps: steps, errors: errors, hasStart: "start" in labels };
  }

  // ---------- Texto do Ren'Py -> HTML ----------
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // Converte para uma lista de "tokens": {ch, tags}
  function tokenize(text) {
    const out = [];
    const stack = [];
    const spd = [];  // {cps=*0.8}...{/cps} (velocidade relativa) ou {cps=30} (letras/s), como no Ren'Py
    let i = 0;
    while (i < text.length) {
      if (text[i] === "{" && text[i + 1] === "{") { out.push({ ch: "{", tags: stack.slice(), cps: spd[spd.length - 1] }); i += 2; continue; }
      if (text[i] === "{") {
        const end = text.indexOf("}", i);
        if (end > 0) {
          const tag = text.slice(i + 1, end).trim();
          const m = /^cps\s*=\s*(\*?)\s*([\d.]+)$/.exec(tag);
          if (m) spd.push(m[1] ? { mul: +m[2] } : { abs: +m[2] });
          else if (tag === "/cps") spd.pop();
          else if (tag[0] === "/") {
            const name = tag.slice(1);
            const k = stack.lastIndexOf(name);
            if (k >= 0) stack.splice(k, 1);
          } else if (/^(i|b|u|s)$/.test(tag)) stack.push(tag);
          i = end + 1;
          continue;
        }
      }
      out.push({ ch: text[i], tags: stack.slice(), cps: spd[spd.length - 1] });
      i++;
    }
    return out;
  }

  function tokensToHTML(tokens, n) {
    let html = "";
    let cur = "";
    let buf = "";
    const tagMap = { i: "em", b: "strong", u: "u", s: "s" };
    function flush() {
      if (!buf) return;
      let open = "", close = "";
      if (cur) cur.split(",").forEach(function (t) { open += "<" + tagMap[t] + ">"; close = "</" + tagMap[t] + ">" + close; });
      html += open + esc(buf) + close;
      buf = "";
    }
    for (let k = 0; k < n && k < tokens.length; k++) {
      const key = tokens[k].tags.join(",");
      if (key !== cur) { flush(); cur = key; }
      buf += tokens[k].ch;
    }
    flush();
    return html;
  }

  // ---------- Jogo ----------
  const $ = function (id) { return document.getElementById(id); };
  const SAVE_KEY = "gilgamesh-save-v1";
  const PREF_KEY = "gilgamesh-prefs-v1";

  let story = null;
  let pos = 0;          // índice do passo atual
  let part = 0;         // pedaço (extend) atual dentro do passo
  let typing = null;    // estado da animação
  let history = [];     // [{pos, part}]
  let log = [];
  let auto = false, autoTimer = null;
  let skipping = false, skipTimer = null;  // Skip: avança rápido até clicar de novo, clicar na tela ou o jogo acabar
  let prefs = { cps: 40, dev: false };

  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREF_KEY) || "{}")); } catch (e) {}
  if (/[?&]dev=1/.test(location.search)) prefs.dev = true;

  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} }

  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);

  // Largura das janelas da interface nova e faixa que sobra nas laterais (em pixels do palco).
  // Os botões ficam no canto de baixo da caixa de diálogo; as janelas usam 1840px, centralizadas.
  let safeProbe = null;
  function safeRight() {
    // recorte da tela (notch / barra do iPhone) do lado direito, em px da página
    if (!safeProbe) {
      safeProbe = document.createElement("div");
      safeProbe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding-right:env(safe-area-inset-right);padding-left:env(safe-area-inset-left)";
      document.body.appendChild(safeProbe);
    }
    const cs = getComputedStyle(safeProbe);
    return Math.max(parseFloat(cs.paddingRight) || 0, parseFloat(cs.paddingLeft) || 0);
  }
  function layoutUI(visibleW, scale) {
    const side = Math.max(0, (visibleW - 1920) / 2 - safeRight() / scale);
    const margin = 40;  // botões ficam dentro da caixa de diálogo, sem coluna lateral
    const st = $("stage").style;
    st.setProperty("--side", side.toFixed(1) + "px");
    st.setProperty("--uiw", Math.min(1840, 1920 - 2 * margin).toFixed(1) + "px");
  }

  function fitStage() {
    const vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    // Sobra da tela fora do palco 1920x1080 (em px do palco): sem a moldura da cena,
    // os fundos crescem até cobrir a tela inteira (sem faixas pretas).
    const rot = isTouch && vh > vw, sw = rot ? vh : vw, sh = rot ? vw : vh;
    const k0 = Math.min(sw / 1920, sh / 1080);
    // Modo Host: largura e altura do palco em % do tamanho normal (ajustadas pelo Modo Controle).
    // Fora do 100% × 100% os fundos não crescem até a borda: o que sobra da tela fica preto.
    const sz = hostMode ? hostSize : { w: 1, h: 1 }, custom = sz.w !== 1 || sz.h !== 1;
    $("stage").style.setProperty("--ex", custom ? "0px" : Math.max(0, (sw / k0 - 1920) / 2 + 1).toFixed(1) + "px");
    $("stage").style.setProperty("--ey", custom ? "0px" : Math.max(0, (sh / k0 - 1080) / 2 + 1).toFixed(1) + "px");
    const scl = function (s) { return custom ? "scale(" + (s * sz.w).toFixed(5) + ", " + (s * sz.h).toFixed(5) + ")" : "scale(" + s + ")"; };
    if (isTouch && vh > vw) { const k = Math.min(vh / 1920, vw / 1080); layoutUI(vh / k, k); }
    else { const k = Math.min(vw / 1920, vh / 1080); layoutUI(vw / k, k); }
    // No celular em pé (ex.: iPhone, que não deixa travar a orientação),
    // o próprio jogo é girado 90° para ficar sempre na horizontal.
    if (isTouch && vh > vw) {
      const s = Math.min(vh / 1920, vw / 1080);
      $("stage").style.transform = "translate(-50%, -50%) rotate(90deg) " + scl(s);
    } else {
      const s = Math.min(vw / 1920, vh / 1080);
      $("stage").style.transform = "translate(-50%, -50%) " + scl(s);
    }
  }

  function showNotes(notes) {
    const box = $("notes");
    box.innerHTML = "";
    if (!prefs.dev || !notes || !notes.length) { box.hidden = true; return; }
    notes.forEach(function (n) {
      const d = document.createElement("div");
      d.textContent = "🎬 " + n;
      box.appendChild(d);
    });
    box.hidden = false;
  }

  // Nome na caixa de nome: os colchetes ficam sempre na fonte dos nomes (Cinzel), na mesma altura.
  // Texto cuneiforme (deuses) vai num span com a fonte cuneiforme, sem mudar a altura da linha.
  function setName(ch) {
    const el = $("name");
    const inner = ch.name.replace(/^\[|\]$/g, "");
    const cu = /[\u{12000}-\u{1254F}]/u.test(inner);
    el.innerHTML = "[<span" + (cu ? ' class="cu"' : "") + ">" + esc(inner) + "</span>]";
    el.style.color = ch.color || "";
    el.classList.toggle("cuneiform", cu);
  }

  function charOf(step) {
    if (!step.who || step.who === "centered") return null; // "centered" é o narrador centralizado do Ren'Py
    const ch = story.characters[step.who] || { name: step.who };
    // nomes sempre em maiúsculas e entre colchetes: [GILGAMESH]
    return { name: "[" + ch.name.toUpperCase() + "]", color: ch.color };
  }


  // ---------- Modo Host (TV) ligado ao Firebase ----------
  // A TV entra no modo Host (senha) e passa a mostrar o que está em tv/state no Firestore.
  // Quem começa o jogo com a TV ligada e livre vira o controlador: cada fala que aparece
  // no celular é gravada lá e a TV acompanha. Com a TV ocupada, o jogo segue normal.
  const HOST_KEY = "gilgamesh-host";
  const HOST_PASSWORD = "123";  // trava simples: qualquer um pode ver este código
  const ALIVE_MS = 90000;       // sem sinal da TV por 90 s = TV desligada
  const BEAT_MS = 20000;
  // Jogador parado (sem tocar, clicar ou apertar tecla) por 30 s perde a TV, que fica livre
  // para outra pessoa. O celular do controlador manda sinal a cada 5 s enquanto está ativo;
  // sem sinal por 40 s (ex.: fechou a página sem avisar) a TV também considera o controlador fora.
  const IDLE_MS = 30000;
  const CTRL_ALIVE_MS = IDLE_MS + 10000;
  const CTRL_BEAT_MS = 5000;
  let lastInput = Date.now(), lastClaimTry = 0;
  // Expulsão pelo Modo Controle: o controle grava ctrlId = "x:" + id do jogador. Para a TV isso é
  // "sem controlador" (fica livre para outro), e o jogador expulso só volta se começar o jogo de novo.
  const KICK = "x:";
  let kicked = false;
  function ctrlActive(st, now) {
    return !!(st && st.ctrlId && st.ctrlId.indexOf(KICK) !== 0 && now - msOf(st.ctrlSeen) < CTRL_ALIVE_MS);
  }
  const myId = (function () {
    let id = null;
    try { id = sessionStorage.getItem("gilgamesh-tv-id"); } catch (e) {}
    if (!id) {
      id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
      try { sessionStorage.setItem("gilgamesh-tv-id", id); } catch (e) {}
    }
    return id;
  })();
  let hostMode = false, tvCtrl = false, tvBeat = 0, tvUnsub = null, tvLast = null, hostRetry = 0;
  // Ajustes de exibição da TV, vindos do Modo Controle (tv/display): tamanho, volume geral e volume da música.
  const DISPLAY_KEY = "gilgamesh-host-display";
  let hostSize = { w: 1, h: 1 }, displayUnsub = null;
  function pct(v, lo, hi) { v = Number(v); return isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : 100; }
  function applyDisplay(d) {
    if (!d) d = {};
    const w = pct(d.w == null ? 100 : d.w, 10, 200) / 100, h = pct(d.h == null ? 100 : d.h, 10, 200) / 100;
    const vol = pct(d.vol == null ? 100 : d.vol, 0, 100) / 100;
    const mus = pct(d.mus == null ? 100 : d.mus, 0, 100) / 100;
    if (w !== hostSize.w || h !== hostSize.h) { hostSize = { w: w, h: h }; fitStage(); }
    setMasterVolume(vol);
    setMusicVolume(mus);
    try { localStorage.setItem(DISPLAY_KEY, JSON.stringify({ w: w * 100, h: h * 100, vol: vol * 100, mus: mus * 100 })); } catch (e) {}
  }

  function withFB(cb) {
    if (window.gilFirebase) { cb(window.gilFirebase); return; }
    window.addEventListener("gilfirebase-ready", function () { cb(window.gilFirebase); }, { once: true });
  }
  function msOf(t) { return t && t.toMillis ? t.toMillis() : 0; }
  function tvErr(e) { console.warn("Firebase (TV):", e); }

  // ----- janela de senha -----
  function openHostBox() {
    clearTimeout(autoTimer);
    $("host-pass").value = "";
    $("hostbox").hidden = false;
    setTimeout(function () { try { $("host-pass").focus(); } catch (e) {} }, 50);
  }
  function closeHostBox() { $("hostbox").hidden = true; $("host-pass").blur(); scheduleAuto(); }
  function submitHost() {
    const ok = $("host-pass").value.trim() === HOST_PASSWORD;
    closeHostBox();
    if (!ok) { toast("Wrong password."); return; }
    try { localStorage.setItem(HOST_KEY, "1"); } catch (e) {}
    enterHost();
  }

  // ----- lado da TV -----
  function enterHost() {
    hostMode = true;
    auto = false; updateAutoBtn(); clearTimeout(autoTimer); stopSkip();
    tvRelease();
    document.body.classList.add("host");
    // último ajuste conhecido, para valer mesmo antes (ou sem) a conexão com o Firebase
    try { applyDisplay(JSON.parse(localStorage.getItem(DISPLAY_KEY) || "null")); } catch (e) {}
    fitStage();
    $("host-badge").hidden = false;
    showWaiting();
    toast("Host mode");
    withFB(function (fb) {
      fb.setTV({ hostId: myId, hostSeen: fb.serverTime(), ctrlId: null, pos: 0, part: 0, ended: false }).catch(tvErr);
      clearInterval(tvBeat);
      let tick = 0;
      tvBeat = setInterval(function () {
        if (++tick % (BEAT_MS / CTRL_BEAT_MS) === 0) fb.setTV({ hostSeen: fb.serverTime() }).catch(tvErr);
        if (tvLast) hostApply(tvLast);  // confere a cada 5 s se o controlador ainda está ativo
      }, CTRL_BEAT_MS);
      if (tvUnsub) tvUnsub();
      tvUnsub = fb.watchTV(function (st) { tvLast = st; hostApply(st); }, tvErr);
      if (displayUnsub) displayUnsub();
      displayUnsub = fb.watchDisplay(function (d) { if (hostMode && d) applyDisplay(d); }, tvErr);
    });
  }
  function exitHost() {
    try { localStorage.removeItem(HOST_KEY); } catch (e) {}
    withFB(function (fb) { fb.setTV({ hostSeen: null, ctrlId: null }).catch(tvErr); });
    // tira o ?host=1 do link, senão a página voltaria para o modo Host
    setTimeout(function () { location.replace(location.pathname + location.search.replace(/([?&])host=1(&|$)/, "$1").replace(/[?&]$/, "")); }, 400);
  }
  function showWaiting() {
    stopTyping();
    stopMusic();
    $("game").hidden = true;
    $("end").hidden = true;
    $("overlay").hidden = true;
    $("start-text").textContent = "Aguardando jogador.\nLeia o QR code.";
    $("title").hidden = false;
    setWaiting(true);
  }
  // Tela "Aguardando jogador" do modo Host: folhas brancas caindo atrás do texto
  function setWaiting(on) {
    const st = $("stage");
    if (st.classList.contains("aguardando") === on) return;
    st.classList.toggle("aguardando", on);
    if (on) Folhas.start();
    else if (!st.classList.contains("folhas")) Folhas.stop();
  }
  function hostApply(st) {
    if (!hostMode || !story) return;
    const alive = ctrlActive(st, Date.now());
    if (!alive) { if ($("title").hidden) showWaiting(); return; }
    if (st.ended) {
      if ($("end").hidden) { stopTyping(); setWaiting(false); setAmbient(null); somChuva(false); $("game").hidden = true; $("title").hidden = true; $("end").hidden = false; }
      return;
    }
    hostGoto(Math.min(st.pos | 0, story.steps.length - 1), st.part | 0);
  }
  function hostGoto(p, pt) {
    clearTimeout(hostRetry);
    if (busy) { hostRetry = setTimeout(function () { hostGoto(p, pt); }, 150); return; }
    const st = story.steps[p];
    if (!st || st.type !== "say") return;
    pt = Math.min(pt, st.parts.length - 1);
    if ($("game").hidden) {
      // jogador começando do início: a TV toca a música junto
      setWaiting(false);
      $("title").hidden = true; $("end").hidden = true; $("game").hidden = false;
      document.body.classList.add("playing");
      history = []; log = [];
      pos = p; part = pt; jumpScene(p); display();
      return;
    }
    if (p === pos && pt === part) return;
    stopTyping();
    if (p === pos && pt === part + 1) { part = pt; display(); return; }
    // avanço normal: toca as cenas, imagens e pausas entre as duas falas
    let plain = p > pos && pt === 0;
    for (let k = pos + 1; plain && k < p; k++) if (story.steps[k].type === "say") plain = false;
    if (plain) {
      pos++; part = 0;
      runThen([], function (notes) {
        if (pos === p) display(notes);
        else { pos = p; part = pt; jumpScene(p); display(); }
      });
      return;
    }
    pos = p; part = pt; jumpScene(p); display();
  }

  // ----- lado de quem joga -----
  // quiet: tentativa automática (ao voltar a mexer no jogo), sem avisar se a TV estiver ocupada
  function tvTryClaim(quiet) {
    if (hostMode) return;
    lastClaimTry = Date.now();
    withFB(function (fb) {
      let busyTV = false;
      fb.tvTransaction(function (st) {
        busyTV = false;
        const now = Date.now();
        if (!st || now - msOf(st.hostSeen) > ALIVE_MS) return null; // TV desligada
        if (st.ctrlId !== myId && ctrlActive(st, now)) { busyTV = true; return null; } // ocupada
        return { ctrlId: myId, ctrlSeen: fb.serverTime(), pos: pos, part: part, ended: false };
      }).then(function (got) {
        if (got) {
          if (tvCtrl || hostMode || $("game").hidden) return;
          tvCtrl = true;
          toast("Você está controlando a TV");
          clearInterval(tvBeat);
          tvBeat = setInterval(function () {
            if (auto || skipping) lastInput = Date.now();  // Auto (ou Skip) andando conta como atividade
            if (Date.now() - lastInput >= IDLE_MS) tvIdleRelease(); else tvSend();
          }, CTRL_BEAT_MS);
          if (tvUnsub) tvUnsub();
          // se outra pessoa assumir (ex.: este celular ficou parado), para de mandar
          tvUnsub = fb.watchTV(function (st) {
            if (tvCtrl && st && st.ctrlId && st.ctrlId !== myId) {
              tvCtrl = false; clearInterval(tvBeat);
              if (st.ctrlId === KICK + myId) { kicked = true; toast("Você foi removido da TV. O jogo continua só neste aparelho."); }
              else toast("A TV passou para outra pessoa");
            }
          }, tvErr);
        } else if (busyTV && !quiet) toast("A TV está ocupada. Jogando só neste aparelho.");
      }).catch(tvErr);
    });
  }
  function tvSend(extra) {
    if (!tvCtrl || !window.gilFirebase) return;
    const fb = window.gilFirebase;
    fb.setTV(Object.assign({ ctrlId: myId, ctrlSeen: fb.serverTime(), pos: pos, part: part, ended: false }, extra || {})).catch(tvErr);
  }
  // parado há 30 s: solta a TV para outra pessoa
  function tvIdleRelease() {
    if (!tvCtrl) return;
    tvRelease();
    toast("A TV ficou livre porque você ficou parado. Toque para tentar voltar a ela.");
  }
  // qualquer toque, clique ou tecla de quem joga; se este aparelho está sem a TV, tenta pegá-la
  function markActive() {
    lastInput = Date.now();
    if (hostMode || tvCtrl || kicked || $("game").hidden || lastInput - lastClaimTry < CTRL_BEAT_MS) return;
    tvTryClaim(true);
  }
  function tvRelease() {
    if (!tvCtrl) return;
    tvCtrl = false;
    clearInterval(tvBeat);
    if (tvUnsub) { tvUnsub(); tvUnsub = null; }
    if (window.gilFirebase) window.gilFirebase.setTV({ ctrlId: null }).catch(tvErr);
  }

  // ---------- Som de clique a cada fala nova ----------
  // Gerado na hora com Web Audio (um estalo curto de ruído filtrado), sem arquivo de áudio.
  // Navegadores só liberam o som depois de um toque/clique, por isso unlockAudio()
  // é chamado nos primeiros toques.
  // Todos os sons gerados passam por um limitador (sfxOut) antes da saída: assim
  // dá para tocar com o dobro do volume sem estourar/distorcer nos picos.
  let audioCtx = null, clickBuf = null, sfxOut = null, masterOut = null;
  function makeLimiter(ctx, out) {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = -3; c.knee.value = 0; c.ratio.value = 20;
    c.attack.value = 0.002; c.release.value = 0.1;
    c.connect(out || ctx.destination);
    return c;
  }

  // Volume geral (0 a 1). Só muda no modo Host, pelo Modo Controle (controle/).
  // Os <audio> (música: tema e trilhas) guardam o volume "do roteiro" em a._v; o que toca de fato
  // é a._v × musicVol × masterVol. Os sons de Web Audio passam todos pelo nó masterOut.
  let masterVol = 1, musicVol = 1;
  function setVol(a, v) { a._v = v; a.volume = Math.min(1, Math.max(0, v * musicVol * masterVol)); }
  // Volume só da música (0 a 1), independente do volume geral.
  function setMusicVolume(v) {
    v = Math.min(1, Math.max(0, v));
    if (v === musicVol) return;
    musicVol = v;
    [$("music")].concat(bgmEls || [$("bgm")]).forEach(function (a) { if (a) setVol(a, getVol(a)); });
  }
  function getVol(a) { return a._v == null ? a.volume : a._v; }
  function setMasterVolume(v) {
    v = Math.min(1, Math.max(0, v));
    if (v === masterVol) return;
    masterVol = v;
    [$("music")].concat(bgmEls || [$("bgm")]).forEach(function (a) { if (a) setVol(a, getVol(a)); });
    if (masterOut) { try { masterOut.gain.setTargetAtTime(v, audioCtx.currentTime, 0.03); } catch (e) { masterOut.gain.value = v; } }
  }
  function unlockAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) {
        audioCtx = new AC();
        masterOut = audioCtx.createGain();
        masterOut.gain.value = masterVol;
        masterOut.connect(audioCtx.destination);
        sfxOut = makeLimiter(audioCtx, masterOut);
        if (story) preloadSounds();
        const len = Math.floor(audioCtx.sampleRate * 0.03);
        clickBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const d = clickBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) {}
  }
  function playClick() {
    if (!audioCtx || !clickBuf || audioCtx.state !== "running") return;
    try {
      const src = audioCtx.createBufferSource();
      src.buffer = clickBuf;
      const f = audioCtx.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = 2200; f.Q.value = 1.2;
      const g = audioCtx.createGain();
      g.gain.value = 0.7;
      src.connect(f); f.connect(g); g.connect(sfxOut);
      src.start();
    } catch (e) {}
  }

  // Efeitos sonoros do roteiro (play sound NOME). Cada um é uma função que toca o som.
  //   grito: grito de agonia com glitch, 3 s (grito.js). Cada vez sai um pouco diferente.
  function playSfx(name) {
    unlockAudio();
    if (!audioCtx || !SFX[name]) return;
    try { SFX[name](audioCtx, sfxOut); } catch (e) { console.warn("som " + name + ":", e); }
  }

  // Sons contínuos ligados a um fundo (define ambiente_FUNDO = "som"). Cada um recebe (ctx, out)
  // e devolve uma função que para o som. Tocam baixinho, em loop, até o fundo sair da tela.
  const AMBIENTES = {
    // Rumor grave com rachaduras, fraco e sem fim: ronco filtrado que respira + estalos esparsos.
    rumor: function (ctx, out) {
      const nb = ctx.createBuffer(1, Math.ceil(4 * ctx.sampleRate), ctx.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      const n = ctx.createBufferSource(); n.buffer = nb; n.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 120; lp.Q.value = 0.8;
      const g = ctx.createGain(); g.gain.value = 0.32;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.45; lg.gain.value = 0.14;
      lfo.connect(lg); lg.connect(g.gain); n.connect(lp); lp.connect(g); g.connect(out);
      n.start(); lfo.start();
      const crack = function (at, a) {
        const b = ctx.createBuffer(1, Math.ceil(0.03 * ctx.sampleRate), ctx.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const c = ctx.createBufferSource(); c.buffer = b;
        const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
        const cg = ctx.createGain(); cg.gain.setValueAtTime(0.0001, at); cg.gain.linearRampToValueAtTime(a, at + 0.0005); cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.008);
        c.connect(hp); hp.connect(cg); cg.connect(out); c.start(at); c.stop(at + 0.05);
      };
      let timer = 0;
      const tick = function () {
        const t = ctx.currentTime + 0.05;
        if (Math.random() < 0.15) { for (let k = 0; k < 6; k++) crack(t + k * (0.008 + Math.random() * 0.016), 0.12 + Math.random() * 0.1); }
        else crack(t, 0.03 + Math.random() * 0.08);
        timer = setTimeout(tick, 250 + Math.random() * 1100);
      };
      tick();
      return function () { clearTimeout(timer); try { n.stop(); lfo.stop(); } catch (e) {} };
    }
  };
  let ambNow = null;
  function setAmbient(name) {
    if (ambNow && ambNow.name === name) return;
    if (ambNow) {
      const a = ambNow; ambNow = null;
      try {
        const now = audioCtx.currentTime;
        a.gain.gain.cancelScheduledValues(now); a.gain.gain.setValueAtTime(a.gain.gain.value, now); a.gain.gain.linearRampToValueAtTime(0, now + 1.5);
      } catch (e) {}
      setTimeout(function () { a.stop(); try { a.gain.disconnect(); } catch (e) {} }, 1600);
    }
    if (!name || !audioCtx || !AMBIENTES[name]) return;
    try {
      const g = audioCtx.createGain(), now = audioCtx.currentTime;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 2.5);
      g.connect(sfxOut);
      ambNow = { name: name, gain: g, stop: AMBIENTES[name](audioCtx, g) };
    } catch (e) { console.warn("ambiente " + name + ":", e); }
  }
  // Som da chuva (show screen chuva): audio/chuva.mp3 em loop, com fade-in ao começar e fade-out ao parar
  const CHUVA_SOM = "audio/chuva.mp3", CHUVA_VOL = 0.5, CHUVA_FADE_IN = 4, CHUVA_FADE_OUT = 2.5;  // CHUVA_VOL: volume (1 = arquivo cheio)
  let chuvaSom = null;
  function somChuva(on) {
    if (on) {
      if (chuvaSom) return;
      unlockAudio();
      const p = loadSound(CHUVA_SOM);
      if (!p) return;
      const token = {};
      chuvaSom = token;
      p.then(function (buf) {
        if (!buf || chuvaSom !== token) return;
        const src = audioCtx.createBufferSource(), g = audioCtx.createGain(), now = audioCtx.currentTime;
        src.buffer = buf; src.loop = true;
        g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(CHUVA_VOL, now + CHUVA_FADE_IN);
        src.connect(g); g.connect(masterOut || audioCtx.destination);
        src.start();
        token.src = src; token.gain = g;
      });
    } else if (chuvaSom) {
      const t = chuvaSom; chuvaSom = null;
      if (!t.src) return;
      try {
        const now = audioCtx.currentTime;
        t.gain.gain.cancelScheduledValues(now); t.gain.gain.setValueAtTime(t.gain.gain.value, now);
        t.gain.gain.linearRampToValueAtTime(0, now + CHUVA_FADE_OUT);
        t.src.stop(now + CHUVA_FADE_OUT + 0.1);
      } catch (e) {}
    }
  }
  // O som contínuo do fundo que está na tela agora (ou nenhum)
  function updateAmbient() {
    const amb = story && story.ambients ? story.ambients[String(bgName).split(" ").pop()] : null;
    setAmbient($("game") && !$("game").hidden ? amb || null : null);
  }

  // Sons de arquivo (play sound "audio/x.mp3" / stop sound fadeout 0.2): carregados uma vez
  // com Web Audio, tocam no canal "sound" (um de cada vez, como no Ren'Py).
  const soundBufs = {};
  let soundNow = null;
  function loadSound(file) {
    if (!audioCtx) return null;
    if (!soundBufs[file]) {
      soundBufs[file] = fetch("game/" + file).then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (ok, bad) { audioCtx.decodeAudioData(ab, ok, bad); }); })
        .catch(function (e) { console.warn("som " + file + ":", e); delete soundBufs[file]; return null; });
    }
    return soundBufs[file];
  }
  function preloadSounds() {
    story.steps.forEach(function (s) { if (s.type === "sfx" && s.file) loadSound(s.file); });
    for (const k in story.movies || {}) (story.movies[k].audio || []).forEach(function (f) { if (f) loadSound(f); });
    for (const k in story.punchSounds || {}) loadSound(story.punchSounds[k]);
    if (story.steps.some(function (s) { return s.type === "screen" && s.what === "chuva"; })) loadSound(CHUVA_SOM);
  }
  // Som avulso (não usa o canal "sound", então não corta a mola nem outro som que esteja tocando)
  function playOneShot(file) {
    unlockAudio();
    const p = loadSound(file);
    if (!p) return;
    p.then(function (buf) {
      if (!buf || audioCtx.state !== "running") return;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(masterOut || audioCtx.destination);
      src.start();
    });
  }
  function playSoundFile(file) {
    unlockAudio();
    stopSound(0);
    const p = loadSound(file);
    if (!p) return;
    const token = {};
    soundNow = token;
    p.then(function (buf) {
      if (!buf || soundNow !== token || audioCtx.state !== "running") return;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      src.connect(g); g.connect(masterOut || audioCtx.destination);
      src.start();
      token.src = src; token.gain = g;
    });
  }
  function stopSound(fade) {
    const t = soundNow;
    soundNow = null;
    if (!t || !t.src) return;
    try {
      const now = audioCtx.currentTime;
      if (fade > 0) {
        t.gain.gain.setValueAtTime(t.gain.gain.value, now);
        t.gain.gain.linearRampToValueAtTime(0, now + fade);
        t.src.stop(now + fade + 0.02);
      } else t.src.stop();
    } catch (e) {}
  }

  // Música: começa do início (sem repetir) toda vez que aparece a fala
  // "Proclamarei ao mundo os feitos de Gilgamesh." (são três no roteiro).
  // O arquivo já começa nos 40 s do vídeo original.
  // Na TV (modo Host) ela começa junto com o jogador. Se o navegador da TV bloquear
  // o som (sem toque desde que a página abriu), ela toca no próximo toque/tecla,
  // já adiantada para acompanhar o jogador.
  let musicStarted = false, musicT0 = 0, musicBlocked = false;
  const MUSIC_CUE = "Proclamarei ao mundo os feitos de Gilgamesh";
  // Toda troca de música é feita com crossfade: a que sai abaixa enquanto a que entra sobe.
  const XFADE = 1.0;
  // Fade de volume de um <audio>; ao chegar em 0 ele pausa.
  function fadeAudio(a, to, secs) {
    clearInterval(a._fade); a._fade = 0;
    if (!secs || (to === 0 && a.paused)) {
      setVol(a, to);
      if (to === 0) { try { a.pause(); } catch (e) {} }
      return;
    }
    const from = getVol(a), steps = Math.max(1, Math.round(secs * 20));
    let i = 0;
    a._fade = setInterval(function () {
      i++;
      setVol(a, Math.min(1, Math.max(0, from + (to - from) * i / steps)));
      if (i >= steps) {
        clearInterval(a._fade); a._fade = 0;
        if (to === 0) { try { a.pause(); } catch (e) {} }
      }
    }, 50);
  }
  function playMusic() {
    const m = $("music");
    if (!m) return;
    const fadeIn = !!bgmFile; // entrando no lugar de uma trilha: crossfade
    stopBgm(XFADE);
    musicStarted = true;
    musicT0 = Date.now();
    try { m.currentTime = 0; } catch (e) {}
    tryPlay(m, fadeIn || bgmFadingOut());
  }
  function tryPlay(m, fadeIn) {
    try {
      m.loop = false;
      // o tema.mp3 já tem o ganho aplicado (o dobro do antigo volume 0.8)
      if (fadeIn) { setVol(m, 0); fadeAudio(m, 1, XFADE); } else fadeAudio(m, 1, 0);
      const p = m.play();
      if (p && p.then) p.then(function () { musicBlocked = false; }, function (e) {
        musicBlocked = true;
        console.warn("música:", e);
        if (hostMode) toast("Toque na tela para ligar o som");
      });
    } catch (e) {}
  }
  function retryMusic() {
    const m = $("music");
    if (!musicBlocked || !m || !musicStarted) return;
    musicBlocked = false;
    const t = (Date.now() - musicT0) / 1000;
    if (m.duration && t >= m.duration) return;
    try { m.currentTime = t; } catch (e) {}
    tryPlay(m);
  }
  // stop music também para o tema, se ele estiver tocando (com fade)
  function stopTema(fade) {
    const m = $("music");
    if (!m || m.paused) return;
    musicStarted = false; musicBlocked = false;
    fadeAudio(m, 0, fade || 0);
  }
  function stopMusic() {
    const m = $("music");
    musicStarted = false; musicBlocked = false;
    setAmbient(null); somChuva(false);
    stopBgm(0);
    if (!m) return;
    fadeAudio(m, 0, 0);
    try { m.currentTime = 0; } catch (e) {}
  }

  // Trilhas do roteiro: play music "audio/x.mp3" toca em loop desde o início;
  // stop music fadeout 2.0 para com fade. Voltar/carregar restaura a trilha certa.
  // Dois <audio> se alternam para a trilha nova subir enquanto a anterior abaixa.
  // Se o navegador bloquear o som, ela toca no próximo toque/tecla.
  let bgmFile = null, bgmBlocked = false, bgmEls = null, bgmCur = 0;
  function bgmPair() {
    if (!bgmEls) {
      const a = $("bgm");
      if (!a) return null;
      const b = document.createElement("audio");
      b.preload = "none";
      a.parentNode.insertBefore(b, a.nextSibling);
      bgmEls = [a, b];
    }
    return bgmEls;
  }
  function bgmFadingOut() {
    const els = bgmEls || [];
    return els.some(function (a) { return a._fade && !a.paused; });
  }
  let bgmDelayTimer = 0;
  function playBgm(file, fadeOut, fadeIn, delay) {
    clearTimeout(bgmDelayTimer); bgmDelayTimer = 0;
    const fo = fadeOut == null ? XFADE : fadeOut, fi = fadeIn == null ? XFADE : fadeIn;
    const els = bgmPair();
    if (!els) return;
    const cur = els[bgmCur];
    if (bgmFile === file && !cur.paused) { if (cur._fade) fadeAudio(cur, 1, XFADE); return; } // já está tocando
    // a que está tocando (trilha ou tema) sai com fade
    const m = $("music");
    const temaOn = m && !m.paused;
    if (temaOn) { musicStarted = false; musicBlocked = false; fadeAudio(m, 0, fo); }
    const prevOn = !cur.paused;
    if (prevOn) fadeAudio(cur, 0, fo);
    bgmCur = 1 - bgmCur;
    const a = els[bgmCur];
    clearInterval(a._fade); a._fade = 0;
    a.src = "game/" + file;
    bgmFile = file;
    try { a.currentTime = 0; } catch (e) {}
    a.loop = true;
    if (delay > 0) {
      // silêncio de N s antes da nova trilha (o texto segue normalmente)
      setVol(a, 1);
      bgmDelayTimer = setTimeout(function () { bgmDelayTimer = 0; if (bgmFile === file) startBgmEl(a); }, delay * 1000);
      return;
    }
    if (fi && (temaOn || prevOn || bgmFadingOut())) { setVol(a, 0); fadeAudio(a, 1, fi); } else setVol(a, 1);
    startBgmEl(a);
  }
  function startBgmEl(a) {
    try {
      const p = a.play();
      if (p && p.then) p.then(function () { bgmBlocked = false; }, function (e) {
        bgmBlocked = true;
        console.warn("trilha:", e);
      });
    } catch (e) {}
  }
  function retryBgm() {
    const els = bgmEls;
    if (!bgmBlocked || !els || !bgmFile) return;
    bgmBlocked = false;
    const a = els[bgmCur];
    try { const p = a.play(); if (p && p.catch) p.catch(function () { bgmBlocked = true; }); } catch (e) {}
  }
  function stopBgm(fade) {
    clearTimeout(bgmDelayTimer); bgmDelayTimer = 0;
    bgmBlocked = false;
    const els = bgmEls;
    if (!els) return;
    if (!fade) { els.forEach(function (a) { fadeAudio(a, 0, 0); }); bgmFile = null; return; }
    if (!bgmFile) return; // já está saindo
    bgmFile = null;
    fadeAudio(els[bgmCur], 0, fade);
  }

  // ---------- Imagens ----------
  let busy = false;      // true durante um pause
  let clickWait = null;  // "pause" sem número: o próximo clique continua daqui
  let bgName = "black";
  let bgTimer = 0;

  function imgURL(name) {
    const p = story.images[name];
    return p ? "game/" + p : null;
  }

  // Muitas imagens e vídeos já vêm com uma borda desenhada no arquivo (preto + linha branca fina
  // a ~38px de cima/baixo e ~33px dos lados, em 1920x1080). Sem a moldura da cena, essa borda
  // virava faixas pretas; então o jogo detecta a borda e amplia a imagem só o bastante para
  // escondê-la (classe "framed"). Com a moldura da cena (show screen interface) nada muda.
  const framedCache = {};  // url -> true/false
  let frameCanvas = null;
  function hasDrawnFrame(src, w, h) {
    if (!w || !h) return null;
    try {
      if (!frameCanvas) frameCanvas = document.createElement("canvas");
      const c = frameCanvas, W = 160, H = 90;
      c.width = W; c.height = H;
      const g = c.getContext("2d", { willReadFrequently: true });
      const lum = function (d, i) { return (d[i] + d[i + 1] + d[i + 2]) / 3; };
      // linha branca de cima (procura entre 3% e 4,2% da altura) com preto acima dela
      const rowLine = function (y0, y1) {
        const sy = Math.round(h * y0), sh = Math.max(1, Math.round(h * y1) - sy);
        g.clearRect(0, 0, W, H);
        g.drawImage(src, Math.round(w * 0.15), sy, Math.round(w * 0.7), sh, 0, 0, W, sh);
        const d = g.getImageData(0, 0, W, sh).data;
        for (let y = 0; y < sh; y++) {
          let ok = true;
          for (let x = 0; x < W; x += 8) if (lum(d, (y * W + x) * 4) < 170) { ok = false; break; }
          if (ok) return true;
        }
        return false;
      };
      const rowDark = function (yf) {
        const sy = Math.round(h * yf);
        g.clearRect(0, 0, W, H);
        g.drawImage(src, Math.round(w * 0.15), sy, Math.round(w * 0.7), 1, 0, 0, W, 1);
        const d = g.getImageData(0, 0, W, 1).data;
        for (let x = 0; x < W; x += 8) if (lum(d, x * 4) > 40) return false;
        return true;
      };
      return rowDark(0.012) && rowLine(0.030, 0.042) && rowDark(0.985) && rowLine(0.958, 0.970);
    } catch (e) { return null; }
  }
  function checkImageFrame(url, cb) {
    if (!url) { cb(false); return; }
    if (url in framedCache) { cb(framedCache[url]); return; }
    const i = new Image();
    i.onload = function () { const r = hasDrawnFrame(i, i.naturalWidth, i.naturalHeight); framedCache[url] = !!r; cb(!!r); };
    i.onerror = function () { cb(false); };
    i.src = url;
  }
  // Vídeos: o primeiro quadro pode ser preto, então confere alguns quadros até achar a borda.
  function watchVideoFrame(v, url) {
    if (framedCache[url]) { v.classList.add("framed"); return; }
    if (framedCache[url] === false) return;
    let tries = 0;
    const check = function () {
      if (v.classList.contains("framed") || tries > 12) { v.removeEventListener("timeupdate", check); return; }
      tries++;
      const r = hasDrawnFrame(v, v.videoWidth, v.videoHeight);
      if (r) { framedCache[url] = true; v.classList.add("framed"); v.removeEventListener("timeupdate", check); }
      else if (tries > 12) { framedCache[url] = false; v.removeEventListener("timeupdate", check); }
    };
    v.addEventListener("loadeddata", check);
    v.addEventListener("timeupdate", check);
  }

  // Vídeos (scene NOME de um image ... = Movie(...)): tela inteira, sem a moldura da cena,
  // atrás da caixa de texto. Sem som, então tocam sozinhos também no celular.
  // Numa sequência de vídeos:
  //   - enquanto um vídeo que não repete está tocando, o clique não avança (não dá para pular);
  //   - quando ele termina, fica parado no último quadro e o próximo vídeo só começa com um clique,
  //     que não avança o texto;
  //   - o último vídeo repete (a não ser com loop=False) e aí o clique avança o texto normalmente.
  let movieToken = 0;
  let movieGate = null;  // null | "playing" (esperando terminar) | "click" (esperando clique para o próximo)
  let movieNext = null;
  let movieFinish = null;  // termina o vídeo atual na hora (só o Skip usa)
  let movieHold = false;   // vídeo travado (define travar_...): nem o Skip termina antes da hora
  function movieHeld(name) {
    const mv = story && story.movies ? story.movies[name] : null;
    return !!(mv && !mv.loop && story.holds && story.holds[String(name).split(" ").pop()]);
  }
  function movieClick() {
    // devolve true se o clique foi usado pelo vídeo (e então não avança o texto)
    if (movieGate === "playing") return true;
    if (movieGate === "click") { movieGate = null; movieNext(); return true; }
    return false;
  }
  // Um Movie com nome começando por "bg " (ex.: image bg cinema = Movie(...)) é um fundo animado:
  // fica dentro da janela da cena, com a moldura, como um fundo normal.
  let movieSom = false;  // o vídeo atual tocou um som próprio (audio=...): para o som quando o vídeo sai
  let movieFade = false; // scene ... with dissolve/fade: o vídeo em tela inteira entra com fade
  function playMovie(name) {
    const mv = story.movies[name];
    const isBg = !!mv && name.indexOf("bg ") === 0;
    const box = isBg ? $("bg") : $("video");
    const token = ++movieToken;
    movieGate = null; movieNext = null; movieFinish = null;
    movieHold = movieHeld(name);
    if (movieSom) { movieSom = false; stopSound(0.3); }
    $("video").innerHTML = "";
    $("bg").querySelectorAll("video").forEach(function (x) { x.remove(); });
    $("stage").classList.toggle("movie", !!mv && !isBg);
    if (!mv) return;
    let i = 0;
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
    let somDoVideo = null, repete = false;
    // o som começa quando o vídeo começa de fato (e de novo a cada volta, num vídeo que repete)
    v.addEventListener("playing", function () {
      if (token !== movieToken || !somDoVideo || skipping) return;
      if (v.currentTime > 0.3) return;  // retomada no meio, não um começo
      movieSom = true;
      playSoundFile(somDoVideo);
    });
    const next = function () {
      if (token !== movieToken) return;
      if (movieSom) { movieSom = false; stopSound(0.2); }
      somDoVideo = (mv.audio && mv.audio[i]) || null;
      repete = (i === mv.files.length - 1) && mv.loop;
      // com som próprio, a repetição é feita à mão (no "ended") para o som recomeçar junto
      v.loop = repete && !somDoVideo;
      // um fundo animado (bg ...) que não repete não segura o clique: toca uma vez e fica no último quadro
      movieGate = (repete || (isBg && !movieHold)) ? null : "playing";
      v.src = "game/" + mv.files[i];
      v.classList.remove("framed");
      if (!isBg && movieFade) { v.classList.remove("entra"); void v.offsetWidth; v.classList.add("entra"); }
      watchVideoFrame(v, v.src);
      const p = v.play();
      if (p && p.catch) p.catch(function () {});
    };
    const onEnded = function () {
      if (token !== movieToken) return;
      if (repete) { v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(function () {}); return; }
      if (i < mv.files.length - 1) { i++; movieGate = "click"; movieNext = next; }
      else {
        movieHold = false;
        // um "pause" (sem número) logo depois de um vídeo em tela inteira que não dá para pular
        // espera o vídeo acabar e continua sozinho (ex.: a fala só entra depois do vídeo)
        const esperava = movieGate === "playing" && !isBg;
        movieGate = null;
        if (esperava && clickWait) { clickWait(); return; }
      }
      scheduleAuto();
    };
    v.addEventListener("ended", onEnded);
    // se o vídeo não carregar, não deixa o jogador preso na fala
    v.addEventListener("error", function () { if (token === movieToken && movieGate === "playing") { movieHold = false; onEnded(); } });
    // define travar_NOME = 2: a trava sai aos 2 segundos de vídeo, sem esperar o último quadro
    const holdSecs = movieHold ? story.holds[String(name).split(" ").pop()] : null;
    if (typeof holdSecs === "number") {
      const solta = function () {
        if (token !== movieToken || !movieHold || v.currentTime < holdSecs) return;
        movieHold = false;
        if (isBg && movieGate === "playing") { movieGate = null; scheduleAuto(); }
      };
      v.addEventListener("timeupdate", solta);
    }
    movieFinish = function () {
      if (token !== movieToken || movieGate !== "playing" || movieHold) return;
      v.pause();
      if (isFinite(v.duration)) v.currentTime = v.duration;  // fica no último quadro
      onEnded();
    };
    box.appendChild(v);
    next();
  }

  function applyBg(name) {
    playMovie(name);
    if (story.movies[name]) { $("bg").style.backgroundImage = "none"; $("bg").classList.remove("framed"); return; }
    const url = name === "black" ? null : imgURL(name);
    const bg = $("bg");
    bg.style.backgroundImage = url ? 'url("' + url + '")' : "none";
    bg.classList.toggle("framed", !!(url && framedCache[url]));
    if (url && !(url in framedCache)) checkImageFrame(url, function (f) { if (bgName === name) bg.classList.toggle("framed", f); });
  }

  function setScene(name, trans) {
    clearImages();
    if (name === bgName) return;
    bgName = name;
    updateAmbient();
    clearTimeout(bgTimer);
    const bg = $("bg");
    movieFade = !!trans;
    // vídeo travado: segura o clique já durante o fade, antes de o vídeo começar
    if (movieHeld(name)) { movieGate = "playing"; movieHold = true; movieToken++; }
    if (!trans) { bg.style.transition = "none"; bg.style.opacity = 1; applyBg(name); return; }
    // fade / dissolve: escurece, troca o fundo e volta
    const half = trans === "fade" ? 350 : 220;
    bg.style.transition = "opacity " + half + "ms ease";
    bg.style.opacity = 0;
    bgTimer = setTimeout(function () { applyBg(name); bg.style.opacity = 1; }, half);
  }

  // show NOME [at left|center|right]
  // Imagens da pasta images/sprites/ (Shamhat, Enkidu) ficam em pé, presas embaixo da cena.
  // As outras (ex.: bigboom) cobrem a cena inteira.
  // Como no Ren'Py, "show enkidu final" substitui qualquer "enkidu ..." que já esteja na tela,
  // e "hide enkidu" esconde o Enkidu com qualquer expressão.
  function tagOf(name) { return name.split(" ")[0]; }
  // Sprites de personagem ficam numa camada própria (#sprites): na frente da moldura da cena
  // e atrás da caixa de texto. As outras imagens ficam em #fg, dentro da cena.
  function isSprite(name) { return story.images[name].indexOf("sprites/") >= 0; }
  function findTag(name) { return document.querySelectorAll('#fg img[data-tag="' + tagOf(name) + '"], #sprites img[data-tag="' + tagOf(name) + '"]'); }
  function clearImages() { $("fg").innerHTML = ""; $("sprites").innerHTML = ""; }
  function showImage(name, at, instant) {
    const old = findTag(name)[0] || null;
    const url = imgURL(name);
    if (!url) return;
    const img = document.createElement("img");
    img.src = url;
    if (!isSprite(name)) checkImageFrame(url, function (f) { img.classList.toggle("framed", f); });
    img.dataset.name = name;
    img.dataset.tag = tagOf(name);
    img.alt = "";
    const layer = isSprite(name) ? $("sprites") : $("fg");
    if (isSprite(name)) {
      img.className = "sprite";
      // Todos os sprites usam a mesma escala por pixel do arquivo, então a proporção entre os
      // personagens é a dos desenhos (o Enkidu é mais alto que a Shamhat). Pés na mesma linha.
      if (story.spriteRaise[tagOf(name)]) img.style.bottom = "calc(-182.6px + " + story.spriteRaise[tagOf(name)] + "px)";
      const fit = function () { img.style.height = (img.naturalHeight * story.spriteScale) + "px"; img.style.visibility = ""; };
      if (img.complete && img.naturalHeight) fit();
      else { img.style.visibility = "hidden"; img.onload = fit; }
      // sem "at", fica onde estava (ou no centro)
      img.dataset.at = at || (old && old.dataset.at) || "center";
      // at x40: centro do sprite a 40% da largura da cena (para mais de 3 personagens lado a lado)
      const ax = /^x(\d+(?:\.\d+)?)$/.exec(img.dataset.at);
      if (ax) img.style.left = ax[1] + "%";
      // mudou de lugar (ex.: show enkidu base at right): desliza da posição antiga até a nova
      if (!instant && old && old.dataset.at && old.dataset.at !== img.dataset.at) {
        const to = img.dataset.at;
        img.dataset.at = old.dataset.at;
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          img.style.transition = "left .6s ease-in-out";
          img.dataset.at = to;
        }); });
      }
    }
    if (old && old.parentNode === layer) layer.replaceChild(img, old);
    else { if (old) old.remove(); layer.appendChild(img); }
  }
  function hideImage(name) {
    findTag(name).forEach(function (i) { i.remove(); });
  }
  // refaz as imagens (show/hide) desde o último scene até p (para voltar/carregar)
  function applyShow(st, instant, noScreens) {
    if (st.type === "show") showImage(st.what, st.at, instant);
    else if (st.type === "hide") hideImage(st.what);
    else if (st.type === "screen" && !noScreens) setScreen(st.what, st.on);
  }
  // show/hide presos a um extend: pedaços 1..upto
  // (as telas já vêm de screensAt, então aqui só as imagens)
  function applyPartShows(st, upto, instant) {
    if (!st || !st.partShows) return;
    for (let q = 1; q <= upto; q++) (st.partShows[q] || []).forEach(function (s) { applyShow(s, instant, true); });
  }
  function fgAt(p, pt) {
    clearImages();
    let k = Math.min(p, story.steps.length) - 1;
    while (k >= 0 && story.steps[k].type !== "scene") k--;
    for (k = k + 1; k < p; k++) {
      const st = story.steps[k];
      applyShow(st, true, true);
      if (st.type === "say") applyPartShows(st, st.parts.length - 1, true);
    }
    // na própria fala: só até o pedaço atual
    applyPartShows(story.steps[p], pt || 0, true);
  }

  function preloadImages() {
    Object.keys(story.images).forEach(function (n) {
      if (story.movies[n]) {
        story.movies[n].files.forEach(function (f) { const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.src = "game/" + f; });
        return;
      }
      const i = new Image();
      i.src = imgURL(n);
      if (i.decode) i.decode().catch(function () {});
      if (story.images[n].indexOf("sprites/") < 0) checkImageFrame(imgURL(n), function () {});
    });
  }

  // Executa passos sem fala (scene, show, hide, pause) até chegar numa fala, e então chama done
  function runThen(notes, done) {
    while (pos < story.steps.length) {
      const st = story.steps[pos];
      if (st.notes && st.type !== "say") notes.push.apply(notes, st.notes);
      if (st.type === "say") break;
      if (st.type === "scene") setScene(st.what, st.trans);
      else if (st.type === "show") showImage(st.what, st.at);
      else if (st.type === "hide") hideImage(st.what);
      else if (st.type === "screen" && st.trans === "queda" && !skipping) {
        pos++;
        busy = true;
        quedaPapel(function () { setScreen(st.what, st.on); busy = false; runThen(notes, done); });
        return;
      }
      else if (st.type === "screen" && (st.trans === "fade" || st.trans === "dissolve") && !skipping) {
        pos++;
        busy = true;
        fadeScreen(st.what, st.on, st.trans === "fade" ? 900 : 500, function () { busy = false; runThen(notes, done); });
        return;
      }
      else if (st.type === "screen") setScreen(st.what, st.on);
      else if (st.type === "portrait") applyPortraits(portraitsAt(pos));
      else if (st.type === "return") { pos = story.steps.length; break; }
      else if (st.type === "sfx" && st.file) { if (!skipping) playSoundFile(st.file); }
      else if (st.type === "sfx") { if (!skipping) playSfx(st.name); }
      else if (st.type === "sfxstop") stopSound(st.fade);
      else if (st.type === "window") $("textbox").classList.toggle("escondida", st.hide);
      else if (st.type === "bgm") playBgm(st.file, st.fadeout, st.fadein, st.delay);
      else if (st.type === "bgmstop") { stopBgm(st.fade); stopTema(st.fade); }
      else if (st.type === "pause" && st.secs === null) {
        pos++;
        clickWait = function () { clickWait = null; runThen(notes, done); };
        scheduleAuto();
        return;
      }
      else if (st.type === "pause") {
        pos++;
        busy = true;
        setTimeout(function () { busy = false; runThen(notes, done); }, st.secs * 1000);
        return;
      }
      pos++;
    }
    done(notes);
  }

  function sceneAt(p) {
    // descobre o último "scene" antes de p (para voltar/carregar)
    for (let k = Math.min(p, story.steps.length - 1); k >= 0; k--) {
      if (story.steps[k].type === "scene") return story.steps[k].what;
    }
    return "black";
  }

  // Telas (show screen / hide screen): "interface" (moldura + caixas) e "caixas" (só caixa de texto e de nome).
  // escuro: tela inteira preta com fade (show screen escuro / hide screen escuro)
  // folhas: folhas brancas caindo na diagonal (canvas animado; show screen folhas / hide screen folhas)
  // chuva: gotas de chuva finas caindo rápido atrás da moldura e da caixa de texto (show screen chuva / hide screen chuva)
  // papel: interface de papel desenhada à mão; papel_caido: as peças de papel já caíram (só o texto fica)
  const SCREENS = { interface: "ui", caixas: "uibox", escuro: "escuro", folhas: "folhas", chuva: "chuva", papel: "papel", papel_caido: "papelcaido", designs: "designs" };

  // "with queda": as peças de papel se soltam uma por uma e caem para fora da tela, de um jeito cômico.
  // Primeiro a caixa de diálogo, depois a moldura com as cortinas, por último a vinheta.
  // Cada peça balança um pouco (a fita se soltando), dá uma pausa e despenca girando.
  function quedaPapel(done) {
    const imgs = [].slice.call($("papel").querySelectorAll("img")).reverse();
    $("stage").classList.add("caindo");
    const anims = [], timers = [];
    const gap = 650, dur = 1500;
    imgs.forEach(function (img, i) {
      const dir = i % 2 ? -1 : 1;
      const a = img.animate([
        { translate: "0 0", rotate: "0deg", offset: 0, easing: "ease-in-out" },
        { translate: "0 6px", rotate: (2.5 * dir) + "deg", offset: 0.12, easing: "ease-in-out" },
        { translate: "0 2px", rotate: (-1.5 * dir) + "deg", offset: 0.22, easing: "ease-in-out" },
        { translate: "0 14px", rotate: (4 * dir) + "deg", offset: 0.34, easing: "cubic-bezier(.5,0,.9,.5)" },
        { translate: (90 * dir) + "px 1500px", rotate: (22 * dir) + "deg", offset: 1 }
      ], { duration: dur, delay: i * gap, fill: "forwards" });
      anims.push(a);
      // som: a fita descola quando a peça começa a balançar, e o "plof" quando ela sai pela borda de baixo
      // (a caixa está mais perto da borda, então sai antes)
      const plofAt = i === 0 ? 1110 : 1420;
      timers.push(setTimeout(function () { playSfx("fita"); }, i * gap));
      timers.push(setTimeout(function () { playSfx("plof"); }, i * gap + plofAt));
    });
    setTimeout(function () {
      $("stage").classList.remove("caindo");
      done();
      anims.forEach(function (a) { a.cancel(); });
    }, (imgs.length - 1) * gap + dur + 150);
  }
  // "show screen papel with fade" (ou dissolve): a tela aparece aos poucos; "hide screen ... with fade" some aos poucos.
  function fadeScreen(name, on, ms, done) {
    const el = $(SCREENS[name]) || $(name);
    if (!el) { setScreen(name, on); done(); return; }
    if (on) setScreen(name, true);
    const a = el.animate([{ opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0 }], { duration: ms, easing: "ease" });
    a.onfinish = function () { if (!on) setScreen(name, false); done(); };
  }
  function setScreen(name, on) {
    const cls = SCREENS[name];
    if (!cls) return;
    const was = $("stage").classList.contains(cls);
    $("stage").classList.toggle(cls, on);
    if (on && !was) requestAnimationFrame(fitStage);
    if (name === "folhas") { if (on) Folhas.start(); else Folhas.stop(); }
    if (name === "designs" && on !== was) { if (on) designsBuild(); else setTimeout(function () { if (!$("stage").classList.contains("designs")) designsReset(); }, 900); }
    if (name === "chuva") { if (on) Chuva.start(); else Chuva.stop(); somChuva(on); }
  }

  // designs: os 15 desenhos do Gilgamesh (images/designs/gilgamesh_design01..15.png) trocam
  // um por um enquanto o texto aparece. O tempo total que o texto leva para aparecer em todas
  // as falas entre "show screen designs" e "hide screen designs" é dividido em 15 partes iguais;
  // cada desenho fica na tela durante uma delas (com um dissolve curto entre um e outro).
  // Enquanto o jogador lê (texto parado), o desenho também fica parado. O último aparece
  // quando a última fala termina de aparecer... e fica até o hide.
  const DESIGNS_N = 15;
  let designsSpan = null, designsIdx = -1;
  function designsBuild() {
    const box = $("designs");
    if (!box || box.childElementCount) return;
    for (let i = 1; i <= DESIGNS_N; i++) {
      const img = document.createElement("img");
      img.src = "game/images/designs/gilgamesh_design" + (i < 10 ? "0" : "") + i + ".png";
      img.alt = "";
      box.appendChild(img);
    }
  }
  // duração (s) de cada pedaço de fala, na velocidade de texto atual (respeita {cps=...})
  function partSecs(st, q) {
    const done = tokenize(st.parts.slice(0, q).join("")).length;
    const all = tokenize(st.parts.slice(0, q + 1).join(""));
    let t = 0;
    for (let k = done; k < all.length; k++) {
      const c = all[k].cps;
      t += 1 / (c ? (c.abs || prefs.cps * c.mul) : prefs.cps);
    }
    return t;
  }
  // trecho do "show screen designs" que contém a fala p: início de cada pedaço (s) e total
  function designsSpanAt(p) {
    let a = Math.min(p, story.steps.length - 1);
    while (a >= 0 && !(story.steps[a].type === "screen" && story.steps[a].what === "designs")) a--;
    if (a < 0 || !story.steps[a].on) return null;
    const start = {};
    let t = 0;
    for (let k = a + 1; k < story.steps.length; k++) {
      const s = story.steps[k];
      if (s.type === "screen" && s.what === "designs") break;
      if (s.type !== "say") continue;
      start[k] = [];
      for (let q = 0; q < s.parts.length; q++) { start[k].push(t); t += partSecs(s, q); }
    }
    return { from: a, start: start, total: t, cps: prefs.cps };
  }
  // el: segundos de texto já mostrados no pedaço (p, pt); Infinity = pedaço inteiro
  function designsAt(p, pt, el) {
    if (!$("stage").classList.contains("designs")) return;
    if (!designsSpan || designsSpan.cps !== prefs.cps || !designsSpan.start[p]) designsSpan = designsSpanAt(p);
    const sp = designsSpan;
    if (!sp || !sp.start[p] || !sp.total) return;
    const st = story.steps[p];
    const end = pt + 1 < st.parts.length ? sp.start[p][pt + 1] : (sp.start[p + 1] ? sp.start[p + 1][0] : null);
    const t0 = sp.start[p][pt];
    const t1 = end == null ? t0 + partSecs(st, pt) : end;
    const t = Math.min(t1, t0 + Math.max(0, el));
    designsShow(Math.min(DESIGNS_N - 1, Math.floor(t / sp.total * DESIGNS_N + 1e-6)));
  }
  function designsShow(i) {
    if (i === designsIdx) return;
    designsIdx = i;
    const imgs = $("designs").children;
    for (let k = 0; k < imgs.length; k++) imgs[k].classList.toggle("on", k === i);
  }
  function designsReset() { designsIdx = -1; designsSpan = null; const b = $("designs"); if (b) [].forEach.call(b.children, function (im) { im.classList.remove("on"); }); }

  // Chuva: poucas gotas finas, desenhadas como linhas, caindo rápido e um pouco inclinadas
  const Chuva = (function () {
    let raf = 0, last = 0, t0 = 0, drops = [], offTimer = null, W = 0, H = 0;
    const N0 = 70, ANG = 0.12;                   // gotas numa largura de 2040px (a quantidade acompanha a largura); inclinação (rad)
    let N = N0;
    const RAMP = 6;                              // segundos até chegar na quantidade máxima (começa com poucas gotas)
    function cv() { return $("chuva"); }
    function resize() {
      const c = cv(), w = c.clientWidth, h = c.clientHeight;
      if (w && h && (w !== W || h !== H)) { W = c.width = w; H = c.height = h; }
    }
    function spawn(d, first) {
      d.len = 30 + Math.random() * 45;           // comprimento da linha
      d.speed = 1500 + Math.random() * 900;      // px/s
      d.width = 2.8 + Math.random() * 0.8;          // espessura da linha
      d.x = Math.random() * (W + H * Math.tan(ANG)) - H * Math.tan(ANG);
      d.y = first ? -d.len - Math.random() * 40 : -d.len - Math.random() * H * 0.5;
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      resize();
      const ctx = cv().getContext("2d");
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      clipOutsideWindows(ctx);
      ctx.lineCap = "round";
      const sx = Math.sin(ANG), sy = Math.cos(ANG);
      if (!t0) t0 = t;
      const ramp = Math.min(1, (t - t0) / 1000 / RAMP), active = Math.ceil(N * ramp * ramp);
      drops.forEach(function (d, i) {
        if (i >= active) return;
        d.x += sx * d.speed * dt; d.y += sy * d.speed * dt;
        if (d.y - d.len > H) spawn(d, false);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = d.width;
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - sx * d.len, d.y - sy * d.len); ctx.stroke();
      });
      ctx.restore();
    }
    // A chuva só aparece na parte preta: recorta a janela da imagem, a caixa de texto e a caixa de nome
    function clipOutsideWindows(ctx) {
      const c = cv(), cr = c.getBoundingClientRect();
      if (!cr.width || !cr.height) return;
      const kx = W / cr.width, ky = H / cr.height;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ["ui-window", "textbox", "namebox"].forEach(function (id) {
        const el = $(id);
        if (!el || el.hidden || !el.offsetParent && getComputedStyle(el).position !== "fixed") return;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        ctx.rect((r.left - cr.left) * kx, (r.top - cr.top) * ky, r.width * kx, r.height * ky);
      });
      ctx.clip("evenodd");
    }
    return {
      start: function () {
        clearTimeout(offTimer);
        if (raf) return;
        resize();
        if (!drops.length) N = Math.max(N0, Math.round(N0 * W / 2040));
        if (!drops.length) for (let k = 0; k < N; k++) { const d = {}; spawn(d, true); drops.push(d); }
        last = 0; t0 = 0; raf = requestAnimationFrame(frame);
      },
      stop: function () {
        clearTimeout(offTimer);
        if (!raf) return;
        offTimer = setTimeout(function () {  // espera o fade do CSS terminar
          cancelAnimationFrame(raf); raf = 0; drops = [];
          const c = cv(); c.getContext("2d").clearRect(0, 0, c.width, c.height);
        }, 1300);
      }
    };
  })();

  // Partículas de folhas brancas caindo do canto superior esquerdo para o inferior direito
  const Folhas = (function () {
    let raf = 0, last = 0, leaves = [], offTimer = null, W = 0, H = 0;
    const N = 46;
    function cv() { return $("folhas"); }
    function resize() {
      const c = cv(), w = c.clientWidth, h = c.clientHeight;
      if (w && h && (w !== W || h !== H)) { W = c.width = w; H = c.height = h; }
    }
    function spawn(l, first) {
      l.size = 9 + Math.random() * 16;
      l.speed = 70 + Math.random() * 90;          // px/s ao longo da diagonal
      l.dir = 0.55 + (Math.random() - 0.5) * 0.35; // ângulo (rad): para a direita e para baixo
      l.rot = Math.random() * Math.PI * 2;
      l.spin = (Math.random() - 0.5) * 2.2;
      l.sway = Math.random() * Math.PI * 2;
      l.swaySpd = 0.8 + Math.random() * 1.4;
      // Giro 3D: a folha dá voltas completas (360°) em torno de um eixo inclinado que
      // muda devagar, então ora mostra a face, ora fica de lado (fininha), ora mostra o verso.
      l.flip = Math.random() * Math.PI * 2;
      l.flipSpd = (0.9 + Math.random() * 0.7) * (Math.random() < 0.5 ? -1 : 1);  // rad/s (~4 a 7 s por volta)
      l.axis = Math.random() * Math.PI * 2;        // direção do eixo no plano da tela
      l.axisSpd = (Math.random() - 0.5) * 0.4;
      l.tilt = 0.15 + Math.random() * 0.35;        // quanto o eixo aponta para fora da tela
      if (first) { l.x = Math.random() * W; l.y = Math.random() * H; }
      else if (Math.random() < W / (W + H)) { l.x = Math.random() * W * 0.9 - W * 0.15; l.y = -30; }
      else { l.x = -30; l.y = Math.random() * H * 0.9 - H * 0.15; }
    }
    function draw(ctx, l) {
      ctx.save();
      // Rotação 3D (fórmula de Rodrigues) em torno do eixo a, ângulo l.flip, depois giro no plano l.rot.
      const ct = Math.cos(l.tilt), ax = Math.cos(l.axis) * ct, ay = Math.sin(l.axis) * ct, az = Math.sin(l.tilt);
      const c = Math.cos(l.flip), s = Math.sin(l.flip), k = 1 - c;
      // colunas da matriz: para onde vão os eixos x e y da folha (só x,y projetados na tela)
      let xx = c + ax * ax * k, xy = ay * ax * k + az * s;
      let yx = ax * ay * k - az * s, yy = c + ay * ay * k;
      let det = xx * yy - xy * yx;                 // = componente z da normal: + face, - verso, 0 de lado
      const MIN = 0.07;                            // de lado ela vira uma lâmina fina, sem sumir
      if (Math.abs(det) < MIN) {
        const n2 = xx * xx + xy * xy || 1, add = ((det < 0 ? -MIN : MIN) - det) / n2;
        yx += -xy * add; yy += xx * add; det = det < 0 ? -MIN : MIN;
      }
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.transform(xx, xy, yx, yy, 0, 0);
      const r = l.size;
      // Folha gorda e ligeiramente curvada: borda de fora num arco alto e borda de dentro
      // levemente côncava, as duas indo de ponta a ponta (como uma pétala arqueada).
      ctx.beginPath();
      ctx.moveTo(-r, 0);
      ctx.bezierCurveTo(-r * 0.45, -r * 0.95, r * 0.45, -r * 0.95, r, 0);
      ctx.bezierCurveTo(r * 0.45, -r * 0.16, -r * 0.45, -r * 0.16, -r, 0);
      ctx.fill();
      ctx.beginPath(); ctx.moveTo(-r * 1.25, r * 0.12); ctx.quadraticCurveTo(0, -r * 0.56, r * 0.8, -r * 0.17); ctx.stroke();  // talo/nervura curvado
      ctx.restore();
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      resize();
      const ctx = cv().getContext("2d");
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgb(255, 255, 255)";
      ctx.strokeStyle = "rgb(255, 255, 255)";
      ctx.lineWidth = 1.2;
      leaves.forEach(function (l) {
        l.sway += l.swaySpd * dt; l.flip += l.flipSpd * dt; l.axis += l.axisSpd * dt; l.rot += l.spin * 0.4 * dt;
        const v = l.speed * dt, w = Math.sin(l.sway) * 28 * dt;
        l.x += Math.cos(l.dir) * v - Math.sin(l.dir) * w;
        l.y += Math.sin(l.dir) * v + Math.cos(l.dir) * w;
        if (l.x > W + 40 || l.y > H + 40) spawn(l, false);
        draw(ctx, l);
      });
    }
    return {
      start: function () {
        clearTimeout(offTimer);
        if (raf) return;
        resize();
        if (!leaves.length) for (let k = 0; k < N; k++) { const l = {}; spawn(l, true); leaves.push(l); }
        last = 0; raf = requestAnimationFrame(frame);
      },
      stop: function () {
        clearTimeout(offTimer);
        offTimer = setTimeout(function () {  // espera o fade do CSS terminar
          cancelAnimationFrame(raf); raf = 0; leaves = [];
          const c = cv(); c.getContext("2d").clearRect(0, 0, c.width, c.height);
        }, 1300);
      }
    };
  })();
  // Trilha (play music) que deve estar tocando na posição p
  function bgmAt(p) {
    let f = null;
    for (let k = 0; k < Math.min(p, story.steps.length); k++) {
      const s = story.steps[k];
      if (s.type === "bgm") f = s.file; else if (s.type === "bgmstop") f = null;
    }
    return f;
  }

  function screensAt(p, pt) {
    const on = {};
    for (let k = 0; k < Math.min(p, story.steps.length); k++) {
      const s = story.steps[k];
      if (s.type === "screen" && SCREENS[s.what]) on[s.what] = s.on;
      if (s.type === "say" && s.partShows) {
        // telas presas a um extend: todas em falas já passadas
        for (const q in s.partShows) s.partShows[q].forEach(function (o) { if (o.type === "screen" && SCREENS[o.what]) on[o.what] = o.on; });
      }
    }
    // na própria fala: só até o pedaço atual
    const cur = story.steps[p];
    if (cur && cur.type === "say" && cur.partShows && pt) {
      for (let q = 1; q <= pt; q++) (cur.partShows[q] || []).forEach(function (o) { if (o.type === "screen" && SCREENS[o.what]) on[o.what] = o.on; });
    }
    return on;
  }

  // ---------- Retratos (Adulto e Criança em janelas quadradas) ----------
  // show adulto            mostra a janela do Adulto (com a última expressão usada)
  // show adulto happy      mostra e troca a expressão
  // hide adulto            esconde
  // a happy "fala"         troca a expressão do Adulto junto com a fala
  // O estado é calculado a partir da posição no script, então voltar, carregar e o modo Host
  // (que só recebe a posição) mostram sempre os mesmos retratos que o celular.
  function buildPortraits() {
    const box = $("portraits");
    box.innerHTML = "";
    story.portraits.forEach(function (pt) {
      const d = document.createElement("div");
      d.className = "pt";
      d.dataset.tag = pt.tag;
      d.style.backgroundColor = pt.color;
      const img = document.createElement("img");
      img.alt = "";
      // A janela mostra só o recorte (x, y, largura, altura em pixels da imagem), na escala dos retratos.
      const k = pt.scale, c = pt.crop;
      if (c) {
        d.style.width = c[2] * k + "px";
        d.style.height = c[3] * k + "px";
        img.style.left = -c[0] * k + "px";
        img.style.top = -c[1] * k + "px";
      }
      img.onload = function () {
        img.style.width = img.naturalWidth * k + "px";
        if (!c) { d.style.width = img.naturalWidth * k + "px"; d.style.height = img.naturalHeight * k + "px"; }
      };
      d.appendChild(img);
      box.appendChild(d);
    });
  }
  function portraitsAt(p, pt) {
    const state = {};
    story.portraits.forEach(function (pt) { state[pt.tag] = { on: false, expr: pt.expr }; });
    function apply(s) {
      state[s.tag].on = s.on;
      if (s.expr) state[s.tag].expr = s.expr;
    }
    for (let k = 0; k <= Math.min(p, story.steps.length - 1); k++) {
      const s = story.steps[k];
      if (s.type === "portrait") apply(s);
      else if (s.type === "say") {
        if (s.expr) state[story.characters[s.who].image].expr = s.expr;
        // trocas de retrato presas a um extend: até o pedaço atual (ou todos, em falas já passadas)
        if (s.partPortraits) {
          const upto = k === p ? (pt || 0) : s.parts.length - 1;
          for (let q = 1; q <= upto; q++) (s.partPortraits[q] || []).forEach(apply);
        }
      }
    }
    return state;
  }
  function applyPortraits(state) {
    $("portraits").querySelectorAll(".pt").forEach(function (d) {
      const s = state[d.dataset.tag];
      if (!s) return;
      d.classList.toggle("on", s.on);
      const url = s.expr ? imgURL(d.dataset.tag + " " + s.expr) : null;
      const img = d.firstChild;
      if (url && img.getAttribute("src") !== url) img.setAttribute("src", url);
    });
  }

  function jumpScene(p) {
    clickWait = null;
    stopSound(0);
    const bgm = bgmAt(p);
    if (bgm) playBgm(bgm); else stopBgm(0);
    applyPortraits(portraitsAt(p, part));
    const scr = screensAt(p, part);
    for (const n in SCREENS) setScreen(n, !!scr[n]);
    fgAt(p, part);
    bgName = sceneAt(p);
    updateAmbient();
    clearTimeout(bgTimer);
    $("bg").style.transition = "none";
    $("bg").style.opacity = 1;
    applyBg(bgName);
  }

  // vpunch / hpunch: tremor rápido da tela inteira (usa "translate", que soma com o transform de escala do palco)
  function punch(kind, st) {
    const mudo = /_mudo$/.test(kind);
    kind = kind.replace(/_mudo$/, "");
    if (!mudo && story.punchSounds && story.punchSounds[kind]) playOneShot(story.punchSounds[kind]);
    let el = $("stage");
    if (kind === "pulo") {
      const ch = st && st.who ? story.characters[st.who] : null;
      el = ch && ch.image ? $("portraits").querySelector('.pt[data-tag="' + ch.image + '"]') : null;
      if (!el) return;
    }
    el.classList.remove("vpunch", "hpunch", "pulo");
    void el.offsetWidth;
    el.classList.add(kind);
    setTimeout(function () { el.classList.remove(kind); }, 450);
  }

  function display(extraNotes) {
    if (pos >= story.steps.length) { endGame(); return; }
    const st = story.steps[pos];
    $("textbox").classList.remove("escondida");
    applyPortraits(portraitsAt(pos, part));
    if (part > 0 && st.partShows && st.partShows[part]) st.partShows[part].forEach(function (s) { applyShow(s, false); });
    if (part > 0 && st.partSfx && st.partSfx[part] && !skipping) st.partSfx[part].forEach(function (s) { if (s.file) playSoundFile(s.file); else playSfx(s.name); });
    tvSend();
    playClick();
    if (part === 0 && st.parts[0].indexOf(MUSIC_CUE) >= 0) playMusic();
    if (st.partPunch && st.partPunch[part] && !skipping) punch(st.partPunch[part], st);
    $("game").classList.toggle("centered", st.who === "centered");
    const ch = charOf(st);
    const nb = $("namebox");
    if (ch) {
      nb.hidden = false;
      setName(ch);
    } else nb.hidden = true;

    const before = st.parts.slice(0, part).join("");
    const doneTokens = tokenize(before);
    const allTokens = tokenize(st.parts.slice(0, part + 1).join(""));
    const notes = (extraNotes || []).concat(st.partNotes[part] || []);
    showNotes(notes);

    // registra no histórico de leitura quando a fala termina de aparecer
    stopTyping();
    const start = doneTokens.length;
    const total = allTokens.length;
    $("ctc").hidden = true;
    if (prefs.cps >= 200) {
      $("what").innerHTML = tokensToHTML(allTokens, total);
      designsAt(pos, part, Infinity);
      finishTyping(st);
      return;
    }
    let shown = start;
    const t0 = performance.now();
    // momento (s) em que cada letra aparece, respeitando {cps=...}
    const at = [];
    for (let k = start, tt = 0; k < total; k++) {
      const c = allTokens[k].cps;
      tt += 1 / (c ? (c.abs || prefs.cps * c.mul) : prefs.cps);
      at.push(tt);
    }
    typing = {
      st: st, tokens: allTokens, total: total,
      raf: 0
    };
    function frame(now) {
      const el = (now - t0) / 1000;
      while (shown < total && at[shown - start] <= el) shown++;
      designsAt(pos, part, el);
      $("what").innerHTML = tokensToHTML(allTokens, shown);
      if (shown >= total) { typing = null; finishTyping(st); return; }
      typing.raf = requestAnimationFrame(frame);
    }
    $("what").innerHTML = tokensToHTML(allTokens, shown);
    designsAt(pos, part, 0);
    typing.raf = requestAnimationFrame(frame);
  }

  function stopTyping() {
    if (typing) { cancelAnimationFrame(typing.raf); typing = null; }
  }

  function finishTyping(st) {
    $("ctc").hidden = false;
    if (part === st.parts.length - 1) {
      const ch = charOf(st);
      const key = pos;
      if (!log.length || log[log.length - 1].key !== key) {
        log.push({ key: key, who: ch ? ch.name : "", html: tokensToHTML(tokenize(st.parts.join("")), 1e9) });
        if (log.length > 300) log.shift();
      }
    }
    autosave();
    // {nw} no fim da fala: segue sozinho assim que o texto aparece inteiro (como no Ren'Py)
    if (/\{nw\}\s*$/.test(st.parts[part])) {
      $("ctc").hidden = true;
      const at = pos, atPart = part;
      setTimeout(function () { if (pos === at && part === atPart && !typing) advance(); }, 30);
      return;
    }
    scheduleAuto();
  }

  function scheduleAuto() {
    clearTimeout(autoTimer);
    if (!auto) return;
    const st = story.steps[pos];
    const len = st && st.parts ? st.parts[part].length : 0;
    autoTimer = setTimeout(advance, 1200 + len * 35);
  }

  function advance() {
    if (hostMode) return;
    if ($("game").hidden || !$("overlay").hidden || !$("hostbox").hidden || busy) return;
    if (typing) { // completa a animação
      stopTyping();
      const st = story.steps[pos];
      $("what").innerHTML = tokensToHTML(tokenize(st.parts.slice(0, part + 1).join("")), 1e9);
      designsAt(pos, part, Infinity);
      finishTyping(st);
      return;
    }
    if (movieClick()) return;
    if (clickWait) { clickWait(); return; }
    if (pos >= story.steps.length) return;
    history.push({ pos: pos, part: part });
    if (history.length > 500) history.shift();
    updateBackBtn();
    const st = story.steps[pos];
    if (part < st.parts.length - 1) { part++; display(); return; }
    pos++; part = 0;
    runThen([], display);
  }

  function rollback() {
    if (!history.length || busy || hostMode) return;
    stopSkip();
    stopTyping();
    clearTimeout(autoTimer);
    const h = history.pop();
    pos = h.pos; part = h.part;
    updateBackBtn();
    // o histórico de leitura esquece as falas desfeitas, como no Ren'Py
    while (log.length && log[log.length - 1].key >= pos) log.pop();
    jumpScene(pos);
    // mostra o texto já completo, como o Ren'Py faz ao voltar
    const st = story.steps[pos];
    $("game").classList.toggle("centered", st.who === "centered");
    const ch = charOf(st);
    $("namebox").hidden = !ch;
    if (ch) {
      setName(ch);
    }
    $("what").innerHTML = tokensToHTML(tokenize(st.parts.slice(0, part + 1).join("")), 1e9);
    designsAt(pos, part, Infinity);
    showNotes(st.partNotes[part]);
    $("ctc").hidden = false;
    autosave();
    tvSend();
    scheduleAuto();
  }

  function autosave() {
    try { localStorage.setItem(SAVE_KEY + "-auto", JSON.stringify({ pos: pos, part: part })); } catch (e) {}
  }

  function startAt(p, pt) {
    document.body.classList.add("playing");
    $("title").hidden = true;
    $("end").hidden = true;
    $("game").hidden = false;
    history = []; log = [];
    updateBackBtn();
    pos = p; part = pt || 0;
    busy = false;
    jumpScene(pos);
    runThen([], display);
    lastInput = Date.now();
    kicked = false;
    tvTryClaim();
  }

  function endGame() {
    stopTyping();
    stopSkip();
    auto = false;
    updateAutoBtn();
    clearTimeout(autoTimer);
    setAmbient(null); somChuva(false);
    $("game").hidden = true;
    $("end").hidden = false;
    try { localStorage.removeItem(SAVE_KEY + "-auto"); } catch (e) {}
    if (tvCtrl) { tvSend({ ended: true }); tvCtrl = false; clearInterval(tvBeat); }
  }

  function updateAutoBtn() { $("q-auto").classList.toggle("on", auto); }
  function updateSkipBtn() { $("q-skip").classList.toggle("on", skipping); }
  function stopSkip() { skipping = false; clearTimeout(skipTimer); updateSkipBtn(); }
  function skipTick() {
    if (!skipping) return;
    if (hostMode || $("game").hidden) { stopSkip(); return; }
    // o Skip é o único jeito de pular um vídeo que não pode ser pulado (ex.: o Barrinho)
    if (movieGate === "playing" && movieFinish) movieFinish();
    // espera pausas e janelas abertas
    if ($("overlay").hidden && $("hostbox").hidden && !busy) {
      if (typing) advance();  // completa o texto
      advance();
    }
    skipTimer = setTimeout(skipTick, 60);
  }
  function toggleSkip() {
    if (skipping) { stopSkip(); return; }
    skipping = true; updateSkipBtn();
    skipTick();
  }
  function updateBackBtn() { $("q-back").disabled = !history.length; }
  function toggleAuto() {
    auto = !auto;
    updateAutoBtn();
    if (auto) { if (!typing) scheduleAuto(); } else clearTimeout(autoTimer);
  }

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 1800);
  }

  function openOverlay(html) {
    $("overlay-body").innerHTML = html;
    $("overlay").hidden = false;
    clearTimeout(autoTimer);
  }
  function closeOverlay() { $("overlay").hidden = true; scheduleAuto(); }

  function showLog() {
    const items = log.map(function (l) {
      return '<div class="log-item"><div class="log-who">' + esc(l.who) + '</div><div class="log-what">' + l.html + "</div></div>";
    }).join("") || "<p>Nada ainda.</p>";
    openOverlay("<h2>Histórico</h2>" + items);
    const b = $("overlay-body");
    b.scrollTop = b.scrollHeight;
  }

  function showPrefs() {
    openOverlay(
      "<h2>Preferências</h2>" +
      '<label>Velocidade do texto <input id="pref-cps" type="range" min="10" max="200" step="10" value="' + prefs.cps + '"> <span id="pref-cps-v"></span></label>' +
      '<label><input id="pref-dev" type="checkbox"' + (prefs.dev ? " checked" : "") + "> Modo diretor: mostrar os comentários de direção de arte do script (tecla D)</label>" +
      "<h3>Atalhos</h3><p>Clique, Espaço ou Enter: avançar · Roda do mouse para cima ou ←: voltar · A: auto · S: skip · H: histórico · F: tela cheia · Esc: fechar</p>"
    );
    const r = $("pref-cps"), v = $("pref-cps-v");
    const upd = function () { prefs.cps = +r.value; v.textContent = prefs.cps >= 200 ? "instantâneo" : prefs.cps + " letras/s"; savePrefs(); };
    r.oninput = upd; upd();
    $("pref-dev").onchange = function (e) { prefs.dev = e.target.checked; savePrefs(); };
  }

  function quickSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ pos: pos, part: part, when: Date.now() }));
      toast("Jogo salvo.");
    } catch (e) { toast("Não foi possível salvar."); }
  }
  function quickLoad() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) {}
    if (!s) { toast("Nenhum jogo salvo."); return; }
    startAt(Math.min(s.pos, story.steps.length - 1), s.part);
    toast("Jogo carregado.");
  }

  function wireUI() {
    $("stage").addEventListener("click", function (e) {
      if (e.target.closest("button, #overlay, #hostbox, a, input, label")) return;
      if ($("game").hidden) return;
      if (skipping) { stopSkip(); return; }  // como no Ren'Py, clicar na tela para o Skip
      advance();
    });
    $("stage").addEventListener("wheel", function (e) {
      if ($("game").hidden || !$("overlay").hidden) return;
      if (e.deltaY < 0) rollback(); else if (e.deltaY > 0) advance();
    }, { passive: true });

    ["pointerdown", "touchend", "keydown"].forEach(function (ev) {
      document.addEventListener(ev, function () { unlockAudio(); retryMusic(); retryBgm(); }, { capture: true, passive: true });
    });
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach(function (ev) {
      document.addEventListener(ev, markActive, { capture: true, passive: true });
    });
    document.addEventListener("keydown", function (e) {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "Escape") { if (!$("overlay").hidden) closeOverlay(); return; }
      if (!$("overlay").hidden || !$("hostbox").hidden || hostMode) return;
      if (!$("title").hidden && (e.key === " " || e.key === "Enter")) { e.preventDefault(); startAt(0, 0); return; }
      if ($("game").hidden) return;
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); advance(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") rollback();
      else if (e.key === "a" || e.key === "A") toggleAuto();
      else if (e.key === "s" || e.key === "S") toggleSkip();
      else if (e.key === "h" || e.key === "H") showLog();
      else if (e.key === "d" || e.key === "D") { prefs.dev = !prefs.dev; savePrefs(); toast(prefs.dev ? "Modo diretor ligado" : "Modo diretor desligado"); const st = story.steps[pos]; if (st) showNotes(st.partNotes[part]); }
      else if (e.key === "f" || e.key === "F") toggleFS();
    });

    $("overlay-close").onclick = closeOverlay;
    $("q-back").onclick = function () { rollback(); };
    $("q-log").onclick = function () { showLog(); };
    $("q-auto").onclick = function () { toggleAuto(); };
    $("q-skip").onclick = function () { toggleSkip(); };
    $("q-host").onclick = function () { openHostBox(); };
    $("t-host").onclick = function (ev) { ev.stopPropagation(); openHostBox(); };
    $("host-ok").onclick = submitHost;
    $("host-cancel").onclick = closeHostBox;
    $("host-pass").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); submitHost(); }
      else if (e.key === "Escape") closeHostBox();
      e.stopPropagation();
    });
    $("host-badge").onclick = function (ev) { ev.stopPropagation(); exitHost(); };
    window.addEventListener("pagehide", tvRelease);
    // tira o foco do botão, para Espaço/Enter continuarem só avançando a fala
    $("quick").addEventListener("click", function (e) { const b = e.target.closest("button"); if (b) b.blur(); });

    $("title").addEventListener("click", function (ev) { ev.stopPropagation(); if (hostMode) return; startAt(0, 0); goFullscreenLandscape(); });
    $("e-again").onclick = function () { if (hostMode) return; startAt(0, 0); goFullscreenLandscape(); };
    window.addEventListener("resize", fitStage);
    window.addEventListener("orientationchange", function () { setTimeout(fitStage, 200); });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", fitStage);
    document.addEventListener("fullscreenchange", fitStage);
    document.addEventListener("webkitfullscreenchange", fitStage);
  }

  // Tela cheia + paisagem. Precisa ser chamado dentro do toque do jogador.
  // Android/Chrome: entra em tela cheia e trava na horizontal.
  // iPhone: o Safari não deixa sites fazerem nenhum dos dois; aí vale o aviso para girar.
  // Chamar depois de startAt: pedir tela cheia gasta o toque, e a música da
  // primeira fala precisa dele para tocar.
  function goFullscreenLandscape() {
    if (!isTouch) return; // no computador, só no celular
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!req || document.fullscreenElement || document.webkitFullscreenElement) { lockLandscape(); return; }
    try {
      const p = req.call(el, { navigationUI: "hide" });
      if (p && p.then) p.then(lockLandscape, function () {}); else lockLandscape();
    } catch (e) {}
  }
  function lockLandscape() {
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
    } catch (e) {}
    setTimeout(fitStage, 300);
  }

  function toggleFS() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
  }

  function showTitle() {
    $("end").hidden = true;
    $("title").hidden = false;
  }

  function showErrors(errs) {
    if (!errs.length) return;
    const box = $("errors");
    box.innerHTML = "<strong>Problemas no script.rpy:</strong><br>" + errs.map(esc).join("<br>");
    box.hidden = false;
    console.warn(errs.join("\n"));
  }

  async function loadScript() {
    // 1) tenta ler o script.rpy de verdade (funciona no GitHub Pages / servidor local)
    try {
      const r = await fetch("game/script.rpy", { cache: "no-cache" });
      if (r.ok) return await r.text();
    } catch (e) {}
    // 2) cópia embutida (para abrir o index.html direto do disco)
    const emb = document.getElementById("embedded-script");
    if (emb && emb.textContent.trim()) return emb.textContent;
    throw new Error("Não achei game/script.rpy");
  }

  async function boot() {
    if (isTouch) {
      document.body.classList.add("touch");
      $("start-text").textContent = "Toque para iniciar";
    }
    fitStage();
    wireUI();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitStage(); });
    try {
      const text = await loadScript();
      story = parseScript(text);
      const errs = story.errors.slice();
      if (!story.hasStart) errs.unshift("Falta 'label start:' antes do começo do jogo.");
      showErrors(errs);
      if (!story.steps.some(function (s) { return s.type === "say"; })) throw new Error("Nenhuma fala encontrada no script.");
      preloadImages();
      buildPortraits();
      showTitle();
      let wasHost = false;
      // ?host=1 no link abre direto no modo Host (para o mini PC ligar já como TV)
      if (/[?&]host=1(&|$)/.test(location.search)) {
        wasHost = true;
        try { localStorage.setItem(HOST_KEY, "1"); } catch (e) {}
      }
      try { if (localStorage.getItem(HOST_KEY) === "1") wasHost = true; } catch (e) {}
      if (wasHost) enterHost();
    } catch (e) {
      showErrors([String(e.message || e)]);
    }
  }

  window.RenpyLite = { parseScript: parseScript, tokenize: tokenize, tokensToHTML: tokensToHTML };
  if (typeof document !== "undefined" && document.getElementById("stage")) boot();
})();
