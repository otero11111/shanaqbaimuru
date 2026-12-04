// Grito de agonia com glitch (3 s), sintetizado na hora, sem arquivo de áudio.
// Usado pelo engine.js (no roteiro: play sound grito) e pela página grito.html.
//
// Como funciona:
//   1. Uma "voz" sintética: pulsos de glote (dente de serra suavizado) com a altura subindo
//      de ~200 Hz até ~520 Hz, tremendo, falhando e caindo no final, mais ar (ruído).
//      (Bem mais agudo que isso a vogal some e soa como "Iii".)
//   2. Três filtros de formante dão a vogal aberta "Aaa" (F1 alto, F2 perto do F1, F3 fraco).
//   3. Distorção (tanh) para a garganta rasgada, e um passa-baixa para tirar o chiado agudo.
//   4. Glitch digital em pedaços de 25 a 90 ms: gagueira (repete o pedaço), bitcrush,
//      trecho ao contrário, queda de oitava, buraco de silêncio e zumbido digital.
//   5. Estática por cima: chiado que acompanha o grito, rajadas de estática e estalos.
//      O ruído (rouquidão + estática) entra e sai: há trechos limpos entre os ruidosos.
// O resultado é um AudioBuffer mono. Cada chamada sorteia um grito um pouco diferente;
// passe uma semente (número) para repetir sempre o mesmo.
(function () {
  const DUR = 3.0;
  const NOISE = 1.0;  // quantidade de ruído (rouquidão + estática). 0 = sem, 1 = padrão, 2 = muito

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  // Ressonador de formante (biquad passa-banda, ganho 0 dB no pico)
  function Formant(sr) {
    let b0 = 0, b2 = 0, a1 = 0, a2 = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return {
      set: function (f, q) {
        const w = 2 * Math.PI * Math.min(f, sr * 0.45) / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al;
        b0 = al / a0; b2 = -al / a0; a1 = -2 * Math.cos(w) / a0; a2 = (1 - al) / a0;
      },
      run: function (x) {
        const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = x; y2 = y1; y1 = y;
        return y;
      }
    };
  }

  function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }

  // Altura (Hz) ao longo do grito: ataque subindo, sustentação estrangulada, quebra e queda.
  function pitchAt(t, r) {
    if (t < 0.18) return lerp(200, 470, Math.pow(t / 0.18, 0.6));
    if (t < 1.9) return lerp(470, 520, (t - 0.18) / 1.7);
    if (t < 2.25) return lerp(520, 360, (t - 1.9) / 0.35);
    return lerp(360, 130, Math.pow((t - 2.25) / 0.75, 0.7));
  }

  function render(sr, seed) {
    const r = rng(seed == null ? (Math.random() * 4294967296) >>> 0 : seed);
    const n = Math.floor(sr * DUR);

    // Máscara do ruído: trechos limpos alternando com trechos ruidosos (0 = limpo, 1 = ruído).
    // Troca rápida (5 ms), para soar como interferência entrando e saindo.
    const mask = new Float32Array(n);
    {
      let on = r() < 0.5, k = 0, m = on ? 1 : 0;
      const ramp = 1 / (sr * 0.005);
      while (k < n) {
        const len = Math.floor(sr * (on ? 0.15 + r() * 0.3 : 0.2 + r() * 0.35));
        for (let e = Math.min(n, k + len); k < e; k++) {
          m += on ? Math.min(ramp, 1 - m) : -Math.min(ramp, m);
          mask[k] = m;
        }
        on = !on;
      }
    }
    const out = new Float32Array(n);

    // ---- 1 a 3: voz ----
    const F = [Formant(sr), Formant(sr), Formant(sr)];
    let phase = 0, jit = 0, jitT = 0, wob = 0;
    let crackUntil = -1, crackMul = 1;
    let sobPhase = 0;
    let lp = 0;  // passa-baixa do ruído de ar
    let tone = 0, hp = 0, hp2 = 0, hp3 = 0;  // passa-baixa depois da distorção
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      // tremor da voz: vibrato irregular + "jitter" sorteado a cada ~15 ms
      if (i >= jitT) { jit = (r() - 0.5) * 0.06; jitT = i + Math.floor(sr * (0.008 + r() * 0.02)); }
      wob += (jit - wob) * 0.002;
      const vib = 1 + 0.035 * Math.sin(2 * Math.PI * (5.5 + t * 2) * t) + wob;
      // quebras de voz (a voz "estala" uma oitava acima/abaixo por um instante)
      if (t > 0.4 && i > crackUntil && r() < 2.2 / sr) {
        crackUntil = i + Math.floor(sr * (0.04 + r() * 0.09));
        crackMul = r() < 0.5 ? 1.45 : 0.6;
      }
      const f0 = pitchAt(t, r) * vib * (i < crackUntil ? crackMul : 1);
      phase += f0 / sr;
      if (phase >= 1) phase -= 1;
      // pulso de glote: serra com fechamento rápido
      const glot = phase < 0.75 ? phase / 0.75 : 1 - (phase - 0.75) / 0.25;
      let src = (glot * 2 - 1);
      // ar/rasgado: ruído, mais forte no fim (voz falhando)
      lp += ((r() * 2 - 1) - lp) * 0.35;
      // o ruído pulsa junto com a glote, o que soa como garganta rasgando (rouquidão)
      // nos trechos limpos fica só um pouco de ar (como antes)
      const breath = lerp(lerp(0.25, 0.5, mask[i] * NOISE), lerp(0.9, 1.0, mask[i]), (t - 1.8) / 1.0) * lerp(1, NOISE, mask[i]);
      src = src * (1 - Math.min(0.6, breath * 0.4)) + lp * breath * (0.5 + glot);

      // vogal "Aaa" o tempo todo, só escurecendo um pouco quando a voz morre
      if ((i & 31) === 0) {
        const v = Math.max(0, Math.min(1, (t - 1.9) / 0.9));
        F[0].set(lerp(950, 760, v) * (1 + wob), 4);
        F[1].set(lerp(1250, 1100, v), 6);
        F[2].set(lerp(2650, 2500, v), 8);
      }
      // mais ganho quando a voz desce (com a altura baixa os formantes pegam menos harmônicos)
      const boost = lerp(1, 2.5, (t - 1.9) / 0.8);
      let y = (F[0].run(src) * 1.0 + F[1].run(src) * 0.8 + F[2].run(src) * 0.12) * boost;
      // passa-alta (~450 Hz) para a fundamental não engolir a vogal
      hp += (y - hp) * 0.06; y -= hp;

      // soluço de agonia: o volume pulsa de forma irregular depois do ataque
      sobPhase += (7 + 4 * Math.sin(t * 1.3)) / sr;
      const sob = t > 0.6 ? 0.75 + 0.25 * Math.sin(2 * Math.PI * sobPhase) : 1;

      // envelope geral
      let env;
      if (t < 0.06) env = t / 0.06;
      else if (t < 2.1) env = 1;
      else env = Math.pow(1 - (t - 2.1) / 0.9, 0.8);

      // distorção (garganta rasgando), mais forte no ápice
      const drive = 2.5 + 4 * Math.sin(Math.PI * Math.min(1, t / 2.2));
      const d = Math.tanh(y * drive);
      tone += (d - tone) * 0.4;  // passa-baixa (~3,5 kHz a 44,1 kHz)
      // passa-alta depois da distorção também (ela recria a fundamental)
      hp2 += (tone - hp2) * 0.07; const h1 = tone - hp2;
      hp3 += (h1 - hp3) * 0.07;
      out[i] = (h1 - hp3) * env * sob;
    }

    // ---- 4: glitch em pedaços ----
    const res = new Float32Array(n);
    let i = 0, buzzPh = 0;
    while (i < n) {
      const len = Math.floor(sr * (0.025 + r() * 0.065));
      const end = Math.min(n, i + len);
      const t = i / sr;
      const amt = 0.25 + 0.45 * Math.min(1, t / 2.0);  // o glitch piora com o tempo
      const roll = r();
      if (t < 0.12 || roll > amt) {
        // pedaço limpo
        for (let k = i; k < end; k++) res[k] = out[k];
      } else {
        const kind = Math.floor(r() * 6);
        if (kind === 0 && i > len) {
          // gagueira: repete um pedacinho anterior
          const sl = Math.floor(sr * (0.012 + r() * 0.025)), from = i - sl;
          for (let k = i; k < end; k++) res[k] = out[from + ((k - i) % sl)];
        } else if (kind === 1) {
          // bitcrush + sample-and-hold
          const bits = 2 + Math.floor(r() * 3), steps = Math.pow(2, bits), hold = 6 + Math.floor(r() * 24);
          let h = 0;
          for (let k = i; k < end; k++) {
            if ((k - i) % hold === 0) h = Math.round(out[k] * steps) / steps;
            res[k] = h;
          }
        } else if (kind === 2) {
          // ao contrário
          for (let k = i; k < end; k++) res[k] = out[end - 1 - (k - i)];
        } else if (kind === 3) {
          // queda de oitava (lê na metade da velocidade; para cima viraria "Iii")
          for (let k = i; k < end; k++) res[k] = out[i + ((k - i) >> 1)];
        } else if (kind === 4) {
          // buraco curto: corta o som com um estalinho
          const gap = i + Math.floor(sr * (0.01 + r() * 0.025));
          for (let k = i; k < end; k++) res[k] = k === i ? 0.6 : (k < gap ? 0 : out[k]);
        } else {
          // zumbido digital por cima (onda quadrada aguda)
          const bf = 900 + r() * 2600;
          for (let k = i; k < end; k++) {
            buzzPh += bf / sr; if (buzzPh >= 1) buzzPh -= 1;
            res[k] = out[k] * 0.6 + (buzzPh < 0.5 ? 0.25 : -0.25) * Math.min(1, Math.abs(out[k]) * 3);
          }
        }
        // micro-fade nas bordas do pedaço glitchado, mas só às vezes (os estalos fazem parte)
        if (r() < 0.5) for (let k = 0; k < 24 && i + k < end; k++) res[i + k] *= k / 24;
      }
      i = end;
    }

    // ---- 5: estática por cima ----
    // chiado que segue o volume do grito, rajadas de estática de TV e estalos soltos
    let env2 = 0, hiss = 0, burstEnd = -1, burstAmp = 0;
    for (let k = 0; k < n; k++) {
      const a = Math.abs(res[k]);
      env2 += (a - env2) * (a > env2 ? 0.01 : 0.0005);
      const w = r() * 2 - 1;
      const hi = w - hiss; hiss = w;  // ruído puxado para o agudo
      if (k > burstEnd && mask[k] > 0.5 && r() < 6 * NOISE / sr) {
        burstEnd = k + Math.floor(sr * (0.02 + r() * 0.07));
        burstAmp = 0.25 + r() * 0.35;
      }
      let st = hi * env2 * 0.35 * NOISE;
      if (k < burstEnd) st += w * burstAmp * NOISE * (0.4 + env2);
      if (r() < 45 * NOISE / sr) st += (r() < 0.5 ? -1 : 1) * (0.15 + r() * 0.25);
      st *= mask[k];
      res[k] = Math.tanh((res[k] + st) * 1.4);  // satura um pouco, para os estalos não abaixarem o resto
    }
    // fim limpo: corta o rabo para não estalar
    for (let k = 0; k < 400; k++) res[n - 1 - k] *= k / 400;

    // normaliza
    let peak = 0;
    for (let k = 0; k < n; k++) peak = Math.max(peak, Math.abs(res[k]));
    if (peak > 0) for (let k = 0; k < n; k++) res[k] *= 0.9 / peak;
    return res;
  }

  function makeBuffer(ctx, seed) {
    const data = render(ctx.sampleRate, seed);
    const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
    buf.getChannelData(0).set(data);
    return buf;
  }

  // Toca o grito. Devolve o AudioBufferSourceNode (dá para chamar .stop()).
  function play(ctx, opts) {
    opts = opts || {};
    const src = ctx.createBufferSource();
    src.buffer = opts.buffer || makeBuffer(ctx, opts.seed);
    const g = ctx.createGain();
    g.gain.value = opts.volume == null ? 0.8 : opts.volume;
    src.connect(g); g.connect(opts.destination || ctx.destination);
    src.start();
    return src;
  }

  window.GritoGlitch = { DURATION: DUR, render: render, makeBuffer: makeBuffer, play: play };
})();
