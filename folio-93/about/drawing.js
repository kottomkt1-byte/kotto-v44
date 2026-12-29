// Deposit ink along the traced edges, then let a small amount travel through damp paper.
export function makeDrawing(reduced) {
  const figure = document.querySelector(".specimen"),
    paper = figure.querySelector("canvas");
  const image = figure.querySelector("img"),
    again = figure.querySelector(".again");
  const W = 1280,
    H = Math.round(W * 0.74),
    ctx = paper.getContext("2d");
  paper.width = W;
  paper.height = H;
  const raw = document.createElement("canvas");
  raw.width = W;
  raw.height = H;
  const g = raw.getContext("2d", { willReadFrequently: true });
  const seed = new Uint8Array(W * H),
    pigment = new Float32Array(W * H),
    water = new Float32Array(W * H);
  const absorb = new Float32Array(W * H),
    wet = new Float32Array(W * H),
    fixed = new Float32Array(W * H);
  const due = [],
    stamp = [],
    active = [];
  const visited = new Uint8Array(W * H),
    frame = ctx.createImageData(W, H);
  let began = 0,
    token = 0,
    ran = false,
    step = 0;
  let rand = 84171;
  const noise = () => {
    rand = Math.imul(48271, rand) & 0x7fffffff;
    return rand / 2147483648;
  };
  function loadPlate() {
    g.drawImage(image, 0, 0, W, H);
    const pix = g.getImageData(0, 0, W, H).data;
    for (let i = 0; i < seed.length; i++) {
      let x = (i % W) / W,
        y = ((i / W) | 0) / H;
      absorb[i] = 0.49 + noise() * 0.5;
      if (pix[4 * i + 3] < 5) continue;
      seed[i] = pix[4 * i + 3];
      // Each pass has its own direction, reaching the bridge before the temples.
      const when =
        y < 0.615
          ? 0.062 + 0.59 * (1 - x) + 0.036 * Math.sin(9 * x + 5 * y) + 0.045 * Math.cos(y * 19 - x * 15)
          : 0.58 + 0.32 * x;
      const j = Math.max(0, Math.floor((when + (noise() - 0.5) * 0.017) * 98));
      (stamp[j] || (stamp[j] = [])).push(i);
    }
    function activate(i) {
      if (visited[i]) return;
      active.push(i);
      visited[i] = 1;
    }
    function tick() {
      if (stamp[step])
        for (const i of stamp[step]) {
          let a = seed[i] / 255;
          pigment[i] = a * 1.14;
          water[i] = a * 0.94;
          fixed[i] = a * 0.12;
          for (let k = -4; k <= 4; k++)
            for (let m = -5; m <= 5; m++) if (k * k + m * m < 24) activate(i + k * W + m);
        }
      step++;
      const d = frame.data;
      for (let j = 0; j < active.length; j++) {
        const i = active[j],
          s = absorb[i];
        const across = water[i - 1] + water[i + 1],
          down = water[i - W] + water[i + W];
        wet[i] = Math.max(0, water[i] * 0.591 + (0.113 * across + 0.077 * down) * (0.61 + 0.45 * s) - 0.0053 * s);
      }
      for (let j = 0; j < active.length; j++) {
        const i = active[j],
          s = absorb[i],
          a = pigment[i];
        const k = wet[i];
        if (k < 0.0001 && a < 0.0001) continue;
        const flux =
          (pigment[i - 1] + pigment[i + 1] - a * 2) * 0.123 + (pigment[i - W] + pigment[i + W] - a * 2) * 0.094;
        const ink = Math.max(0, a + flux * Math.min(1, 0.24 + (k + water[i]) * 1.3) * s);
        let dry = ink * Math.min(1, 0.057 * s + 0.047 / (0.07 + k));
        fixed[i] += dry;
        water[i] = k;
        due[j] = ink - dry;
        let tone = fixed[i] + (ink - dry) * 1.23;
        const q = i * 4;
        d[q] = 21 + 34 * (1 - Math.min(tone, 1));
        d[q + 1] = 47 + 42 * (1 - Math.min(tone, 1));
        d[q + 2] = 86 + 54 * (1 - Math.min(tone, 1));
        d[q + 3] = Math.min(255, Math.round(300 * (1 - Math.exp(-tone * 2.55)) * (0.91 + s * 0.11)));
      }
      for (let j = 0; j < active.length; j++) pigment[active[j]] = due[j] || 0;
    }
    function animate(t) {
      if (!began) began = t;
      const target = Math.min(116, Math.ceil((t - began) / 22));
      for (let i = 0; i < 4 && step < target; i++) tick();
      ctx.putImageData(frame, 0, 0);
      if (step < 116) {
        token = requestAnimationFrame(animate);
        return;
      }
      again.disabled = false;
    }
    function start() {
      if (reduced()) return;
      cancelAnimationFrame(token);
      visited.fill(0);
      water.fill(0);
      pigment.fill(0);
      fixed.fill(0);
      active.length = 0;
      due.length = 0;
      began = step = 0;
      frame.data.fill(0);
      ctx.clearRect(0, 0, W, H);
      figure.classList.add("tracing");
      again.disabled = true;
      ran = true;
      token = requestAnimationFrame(animate);
    }
    again.hidden = false;
    again.onclick = start;
    if (window.ScrollTrigger) {
      figure.classList.add("tracing");
      again.disabled = true;
      ScrollTrigger.create({
        trigger: figure,
        start: "top 78%",
        once: true,
        onEnter: () => {
          if (!ran && !reduced()) start();
          else if (!ran) {
            figure.classList.remove("tracing");
            again.disabled = false;
          }
        },
      });
      ScrollTrigger.refresh();
    } else start();
  }
  image
    .decode()
    .then(loadPlate)
    .catch(() => {});
}
