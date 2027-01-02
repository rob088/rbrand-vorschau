export function createAmbient(){
  let ctx = null;
  let master = null;
  let started = false;
  let muted = false;
  const nodes = [];

  function ensure(){
    if(ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp);
    comp.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, type, gain, dest){
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const f = ctx.createBiquadFilter();
    o.type = type;
    o.frequency.value = freq;
    f.type = "lowpass";
    f.frequency.value = 900;
    g.gain.value = gain;
    o.connect(f);
    f.connect(g);
    g.connect(dest);
    o.start();
    nodes.push(o);
    return { o, g, f };
  }

  function noiseBed(){
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for(let i = 0; i < len; i++){
      last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
      data[i] = last;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 420;
    f.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.value = 0.045;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start();
    nodes.push(src);
  }

  async function start(){
    const c = ensure();
    if(!c) return false;
    if(c.state === "suspended") await c.resume();
    if(started) {
      master.gain.setTargetAtTime(muted ? 0 : 0.22, c.currentTime, 0.4);
      return true;
    }
    started = true;
    const pad = ctx.createGain();
    pad.gain.value = 1;
    pad.connect(master);
    tone(110, "sine", 0.07, pad);
    tone(164.8, "sine", 0.045, pad);
    tone(220, "triangle", 0.02, pad);
    tone(329.6, "sine", 0.012, pad);
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoG.gain.value = 0.015;
    lfo.connect(lfoG);
    lfoG.connect(pad.gain);
    lfo.start();
    nodes.push(lfo);
    noiseBed();
    master.gain.setTargetAtTime(muted ? 0 : 0.22, c.currentTime, 1.2);
    return true;
  }

  function setMuted(v){
    muted = !!v;
    if(master && ctx) master.gain.setTargetAtTime(muted ? 0 : (started ? 0.22 : 0), ctx.currentTime, 0.25);
  }

  function isMuted(){ return muted; }
  function isStarted(){ return started; }

  return { start, setMuted, isMuted, isStarted };
}
