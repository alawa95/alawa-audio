/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* AudioWorkletProcessor : lecteur Rubber Band. Reçoit ses ordres par port.postMessage. */
class RbProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.eng = null; this.rb = null; this.dead = false; this.gen = 0; this.count = 0;
    this.chain = Promise.resolve();
    this.port.onmessage = (e) => { const m = e.data; this.chain = this.chain.then(() => this.handle(m)).catch((err) => this.port.postMessage({ t: 'error', msg: String(err && err.message || err) })); };
  }
  async handle(m) {
    const e = this.eng;
    switch (m.t) {
      case 'init': {
        const mod = await WebAssembly.compile(m.wasm);
        this.rb = await RubberBandInterface.initialize(mod);
        this.eng = new RbEngine(this.rb, sampleRate, m.quality);
        this.eng.setRate(m.rate); this.eng.setCents(m.cents);
        this.port.postMessage({ t: 'ready' });
        break;
      }
      case 'load': e.load(m.l, m.r); break;
      case 'start': this.gen = m.gen; e.start(m.pos); break;
      case 'stop': this.gen = m.gen; e.stop(); break;
      case 'rate': e.setRate(m.v); break;
      case 'cents': e.setCents(m.v); break;
      case 'loop': e.setLoop(m.a, m.b, m.on); break;
      case 'quality': e.setQuality(m.v); break;
      case 'dispose': if (e) e.dispose(); this.eng = null; this.dead = true; break;
    }
  }
  process(inputs, outputs) {
    if (this.dead) return false;
    const e = this.eng, out = outputs[0];
    if (!e || !out || !out[0]) return true;
    const L = out[0], R = out[1] || out[0];
    e.render(L, R);
    if ((this.count++ & 1) === 0 || e.ended) {
      this.port.postMessage({ t: 'pos', pos: e.positionSeconds(), time: currentTime, playing: e.playing, ended: e.ended, gen: this.gen });
      if (e.ended) e.ended = false;
    }
    return true;
  }
}
registerProcessor('rb-processor', RbProcessor);
