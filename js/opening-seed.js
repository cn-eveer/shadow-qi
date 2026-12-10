'use strict';
/* The opening films real CPU-vs-CPU fights. While one of its game steps runs (OP.sim), the fighters' choices come from the movie's own seeded
   stream (opRand), so a fight is the same wherever and whenever it plays. Only the fighters' choices use it: sounds and particles keep the browser's. */
{ const base = CPU.prototype.read;
  CPU.prototype.read = function (f, frame, o) {
    if (!OP.sim) return base.call(this, f, frame, o);
    const m = Math.random; Math.random = opRand;
    try { return base.call(this, f, frame, o); } finally { Math.random = m; }
  }; }
