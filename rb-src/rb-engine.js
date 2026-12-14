/* Alawa Audio — © Alawasoft. Logiciel libre sous licence GNU GPL version 2 ou ultérieure (voir LICENSE). Aucune garantie. */
/* Moteur de lecture Alawa Audio basé sur Rubber Band (WASM).
   Classe pure, sans dépendance à l'AudioWorklet : elle tourne dans le worklet,
   dans la page (export) et sous Node (tests).
   Suppose que RubberBandInterface et RubberBandOption sont déjà définis. */

var RB_BLOCK = 128;
var RB_XFADE = 441;          /* fondu de boucle A-B : 10 ms à 44,1 kHz */
var RB_MIXLEN = 512;         /* fondu entre « 100 % direct » et Rubber Band */
/* Rubber Band change de mode (et claque) quand l'échelle de hauteur vaut exactement 1 : on reste à 1,000001 (0,002 cent). */
function rbPitch(c) { return c === 0 ? 1.000001 : Math.pow(2, c / 1200); }

function rbOptions(quality, realtime) {
  var O = RubberBandOption;
  var o = (realtime ? O.RubberBandOptionProcessRealTime : O.RubberBandOptionProcessOffline)
        | O.RubberBandOptionPitchHighQuality | O.RubberBandOptionChannelsTogether;
  o |= (quality === 'normal') ? O.RubberBandOptionEngineFaster : O.RubberBandOptionEngineFiner;
  return o;
}

function RbEngine(rb, sampleRate, quality) {
  this.rb = rb; this.sr = sampleRate; this.quality = quality || 'high';
  this.L = new Float32Array(0); this.R = this.L; this.n = 0;
  this.rate = 1; this.cents = 0;
  this.loopA = 0; this.loopB = 0; this.loopOn = false;
  this.playing = false; this.ended = false;
  this.pending = null;         /* {type:'seek'|'stop', f, play} */
  this.gain = 0; this.gainTarget = 0;
  this.mix = 1;                /* 1 = lecture directe (100 %), 0 = Rubber Band */
  this.outPos = 0; this.inPos = 0;
  this.state = 0;
  this.CH = 2; this.CAP = 2048;
  this.qL = new Float32Array(16384); this.qR = new Float32Array(16384); this.qLen = 0;
  this.discard = 0; this.inFinal = false; this.rbDone = false;
  this.ptrs = null;
  this._alloc();
  this._newState();
}

RbEngine.prototype._alloc = function () {
  var rb = this.rb, CH = this.CH, CAP = this.CAP;
  this.inBuf = []; this.outBuf = [];
  this.inArr = rb.malloc(CH * 4); this.outArr = rb.malloc(CH * 4);
  for (var c = 0; c < CH; c++) {
    var pi = rb.malloc(CAP * 4), po = rb.malloc(CAP * 4);
    this.inBuf.push(pi); this.outBuf.push(po);
    rb.memWritePtr(this.inArr + c * 4, pi); rb.memWritePtr(this.outArr + c * 4, po);
  }
};

RbEngine.prototype._newState = function () {
  var rb = this.rb;
  if (this.state) { rb.rubberband_delete(this.state); this.state = 0; }
  this.state = rb.rubberband_new(this.sr, this.CH, rbOptions(this.quality, true), 1 / this.rate, rbPitch(this.cents));
  rb.rubberband_set_max_process_size(this.state, this.CAP);
};

RbEngine.prototype.dispose = function () {
  var rb = this.rb;
  if (this.state) { rb.rubberband_delete(this.state); this.state = 0; }
  if (this.inBuf) {
    for (var c = 0; c < this.CH; c++) { rb.free(this.inBuf[c]); rb.free(this.outBuf[c]); }
    rb.free(this.inArr); rb.free(this.outArr); this.inBuf = null;
  }
};

RbEngine.prototype.load = function (L, R) {
  this.L = L; this.R = R || L; this.n = L.length;
  this.outPos = this.inPos = 0; this.playing = false; this.ended = false; this.pending = null;
  this._resetStretch();
};

RbEngine.prototype._bypass = function () { return this.rate === 1 && this.cents === 0; };

/* remise à zéro de Rubber Band à la position outPos */
RbEngine.prototype._resetStretch = function () {
  var rb = this.rb;
  rb.rubberband_reset(this.state);
  this.qLen = 0; this.inFinal = false; this.rbDone = false;
  this.inPos = Math.round(this.outPos);
  this.discard = rb.rubberband_get_start_delay(this.state);
  this.padLeft = rb.rubberband_get_preferred_start_pad(this.state);
};

/* ---- lecture de la source, avec fondu enchaîné de boucle ---- */
RbEngine.prototype._loopValid = function () { return this.loopOn && this.loopB > this.loopA; };
RbEngine.prototype._xf = function () {
  return Math.max(0, Math.min(RB_XFADE, (this.loopB - this.loopA) >> 1));
};
RbEngine.prototype._src = function (p, arr, xf) {
  if (p < 0 || p >= this.n) return 0;
  var v = arr[p];
  if (xf > 0) {
    var B = this.loopB, k = p - (B - xf);
    if (k >= 0 && p < B) {
      var q = this.loopA - xf + k, b = q >= 0 ? arr[q] : 0, w = (k + 0.5) / xf * Math.PI / 2;
      v = v * Math.cos(w) + b * Math.sin(w);
    }
  }
  return v;
};

/* ---- alimentation de Rubber Band ---- */
RbEngine.prototype._feed = function (m) {
  var rb = this.rb, st = this.state, c, i;
  var valid = this._loopValid(), xf = valid ? this._xf() : 0;
  var a0 = new Float32Array(m), a1 = new Float32Array(m);
  var final = 0;
  if (this.padLeft > 0) {
    var z = Math.min(m, this.padLeft); this.padLeft -= z;
    /* z zéros déjà présents */
    for (i = z; i < m; i++) this._take(a0, a1, i, valid, xf);
  } else {
    for (i = 0; i < m; i++) this._take(a0, a1, i, valid, xf);
  }
  if (!valid && this.inPos >= this.n) { this.inFinal = true; final = 1; }
  rb.memWrite(this.inBuf[0], a0); rb.memWrite(this.inBuf[1], a1);
  rb.rubberband_process(st, this.inArr, m, final);
};
RbEngine.prototype._take = function (a0, a1, i, valid, xf) {
  var p = this.inPos;
  if (valid && p >= this.loopB) { p = this.inPos = this.loopA; }
  if (!valid && p >= this.n) { a0[i] = 0; a1[i] = 0; return; }
  a0[i] = this._src(p, this.L, xf); a1[i] = this._src(p, this.R, xf);
  this.inPos = p + 1;
};

RbEngine.prototype._pull = function (want) {
  var rb = this.rb, st = this.state, guard = 0;
  while (this.qLen < want && guard++ < 96 && !this.rbDone) {
    var av = rb.rubberband_available(st);
    if (av < 0) { this.rbDone = true; break; }
    if (av > 0) {
      var take = Math.min(av, this.CAP, this.qL.length - this.qLen);
      if (take <= 0) break;
      var got = rb.rubberband_retrieve(st, this.outArr, take);
      var o0 = rb.memReadF32(this.outBuf[0], got), o1 = rb.memReadF32(this.outBuf[1], got);
      var s = 0;
      if (this.discard > 0) { s = Math.min(this.discard, got); this.discard -= s; }
      for (var i = s; i < got; i++) { this.qL[this.qLen] = o0[i]; this.qR[this.qLen] = o1[i]; this.qLen++; }
      continue;
    }
    if (this.inFinal) { this.rbDone = true; break; }
    var req = rb.rubberband_get_samples_required(st);
    var m = Math.min(this.CAP, Math.max(req, 64));
    this._feed(m);
  }
};

/* ---- commandes ---- */
RbEngine.prototype.setRate = function (r) {
  r = Math.max(0.1, Math.min(4, r));
  var was = this._bypass(); this.rate = r;
  this.rb.rubberband_set_time_ratio(this.state, 1 / r);
  this._afterParam(was);
};
RbEngine.prototype.setCents = function (c) {
  var was = this._bypass(); this.cents = c;
  this.rb.rubberband_set_pitch_scale(this.state, rbPitch(c));
  this._afterParam(was);
};
RbEngine.prototype._afterParam = function (was) {
  if (!was && this._bypass()) this.outPos = Math.round(this.outPos);   /* entrée en lecture directe */
};
RbEngine.prototype.setLoop = function (aSec, bSec, on) {
  this.loopA = Math.round(aSec * this.sr); this.loopB = Math.round(bSec * this.sr); this.loopOn = !!on;
  if (this._loopValid() && this.playing && (this.inPos > this.loopB || this.outPos > this.loopB) && !this.pending) {
    this.pending = { type: 'seek', f: this.loopA, play: true };   /* déjà passé B : retour à A */
  }
};
RbEngine.prototype.start = function (posSec) {
  var f = Math.max(0, Math.min(this.n, Math.round(posSec * this.sr)));
  if (this.playing) this.pending = { type: 'seek', f: f, play: true };
  else { this._doSeek(f); this.playing = true; this.gain = 0; }
};
RbEngine.prototype.stop = function () {
  if (this.playing) this.pending = { type: 'stop' };
};
RbEngine.prototype.setQuality = function (q) {
  if (q === this.quality) return;
  this.quality = q; this._newState();
  this.rb.rubberband_set_time_ratio(this.state, 1 / this.rate);
  this.rb.rubberband_set_pitch_scale(this.state, rbPitch(this.cents));
  if (this.playing) this.pending = { type: 'seek', f: Math.round(this.outPos), play: true };
  else this._resetStretch();
};
RbEngine.prototype._doSeek = function (f) {
  this.outPos = f; this.ended = false; this.mix = this._bypass() ? 1 : 0; this._resetStretch();
};
RbEngine.prototype.positionSeconds = function () { return Math.min(this.outPos, this.n) / this.sr; };

/* ---- rendu d'un bloc ---- */
RbEngine.prototype.render = function (oL, oR) {
  var N = oL.length, i;
  var fadeOut = false;
  if (this.pending) {                      /* fondu sortant, puis action au bloc suivant */
    if (this.pending.type === 'stop') { fadeOut = true; }
    else if (this.pending.type === 'seek') { fadeOut = true; }
  }
  if (!this.playing) { for (i = 0; i < N; i++) { oL[i] = 0; oR[i] = 0; } return; }

  var bypass = this._bypass();
  this._pull(N);
  var valid = this._loopValid(), xf = valid ? this._xf() : 0;
  var mixT = bypass ? 1 : 0, step = 1 / RB_MIXLEN;
  var gStep = 1 / N, g = this.gain;
  var qi = 0;
  for (i = 0; i < N; i++) {
    /* position directe (arrondie) */
    var p = Math.floor(this.outPos + 0.5);
    var dl = 0, dr = 0;
    if (this.mix > 0 && p < this.n) { dl = this._src(p, this.L, xf); dr = this._src(p, this.R, xf); }
    var rl = 0, rr = 0;
    if (this.mix < 1) {
      if (qi < this.qLen) { rl = this.qL[qi]; rr = this.qR[qi]; }
      qi++;
    } else qi++;
    if (this.mix < mixT) this.mix = Math.min(mixT, this.mix + step);
    else if (this.mix > mixT) this.mix = Math.max(mixT, this.mix - step);
    var m = this.mix;
    var l = dl * m + rl * (1 - m), r = dr * m + rr * (1 - m);
    if (fadeOut) { g = Math.max(0, g - gStep); } else if (g < 1) { g = Math.min(1, g + gStep); }
    oL[i] = l * g; oR[i] = r * g;
    this.outPos += this.rate;
    if (valid && this.outPos >= this.loopB) this.outPos -= (this.loopB - this.loopA);
  }
  /* consommer la file : toujours avancer d'un bloc, même en lecture directe, pour rester aligné */
  var used = Math.min(qi, this.qLen);
  if (used > 0) { this.qL.copyWithin(0, used, this.qLen); this.qR.copyWithin(0, used, this.qLen); this.qLen -= used; }
  this.gain = g;
  if (fadeOut) {
    var pd = this.pending; this.pending = null; this.gain = 0;
    if (pd.type === 'stop') { this.playing = false; }
    else { this._doSeek(pd.f); this.playing = true; }
    return;
  }
  if (!valid && (this.outPos >= this.n || (this.rbDone && this.qLen === 0 && !bypass))) {
    this.outPos = this.n; this.playing = false; this.ended = true;
  }
};

/* ---- rendu hors ligne (export WAV) : même Rubber Band, mode « offline » ---- */
RbEngine.renderOffline = async function (rb, L, R, sr, rate, cents, quality, onProgress) {
  var CH = 2, CAP = 2048, n = L.length;
  var st = rb.rubberband_new(sr, CH, rbOptions(quality, false), 1 / rate, Math.pow(2, cents / 1200));
  rb.rubberband_set_max_process_size(st, CAP);
  rb.rubberband_set_expected_input_duration(st, n);
  var inArr = rb.malloc(CH * 4), outArr = rb.malloc(CH * 4), pi = [], po = [], c;
  for (c = 0; c < CH; c++) {
    pi.push(rb.malloc(CAP * 4)); po.push(rb.malloc(CAP * 4));
    rb.memWritePtr(inArr + c * 4, pi[c]); rb.memWritePtr(outArr + c * 4, po[c]);
  }
  var chans = [L, R || L];
  var total = Math.max(1, Math.round(n / rate)), outL = new Float32Array(total + CAP), outR = new Float32Array(total + CAP), w = 0;
  var yieldNow = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
  function feed(fn, pos, m, final) {
    rb.memWrite(pi[0], chans[0].subarray(pos, pos + m)); rb.memWrite(pi[1], chans[1].subarray(pos, pos + m));
    fn.call(rb, st, inArr, m, final);
  }
  function drain() {
    for (;;) {
      var av = rb.rubberband_available(st);
      if (av <= 0) return av;
      var take = Math.min(av, CAP, outL.length - w);
      if (take <= 0) return 0;
      var got = rb.rubberband_retrieve(st, outArr, take);
      outL.set(rb.memReadF32(po[0], got), w); outR.set(rb.memReadF32(po[1], got), w); w += got;
    }
  }
  var pos, m, k = 0;
  for (pos = 0; pos < n; pos += m) {            /* 1) étude de tout le morceau */
    m = Math.min(CAP, n - pos);
    feed(rb.rubberband_study, pos, m, pos + m >= n ? 1 : 0);
    if ((++k & 31) === 0) { if (onProgress) onProgress(0.4 * pos / n); await yieldNow(); }
  }
  k = 0;
  for (pos = 0; pos < n; pos += m) {            /* 2) traitement */
    m = Math.min(CAP, n - pos);
    feed(rb.rubberband_process, pos, m, pos + m >= n ? 1 : 0);
    drain();
    if ((++k & 15) === 0) { if (onProgress) onProgress(0.4 + 0.6 * pos / n); await yieldNow(); }
  }
  var guard = 0;
  while (guard++ < 1000 && drain() >= 0 && w < total) {
    if (rb.rubberband_available(st) < 0) break;
    await yieldNow();
  }
  rb.rubberband_delete(st);
  for (c = 0; c < CH; c++) { rb.free(pi[c]); rb.free(po[c]); }
  rb.free(inArr); rb.free(outArr);
  return [outL.slice(0, total), outR.slice(0, total)];
};
