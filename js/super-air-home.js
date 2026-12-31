/* Air supers close in on the opponent (1.7.16, owner: 'some air Lv2/Lv3 supers do not go toward the opponent').
   Most air supers only hovered or dived 4 px/F, so from a normal gap they whiffed. Every air super (id ends in 'Air', super, not Mirai: her
   own script `mirai-supers.js` does it) now flies toward the opponent at up to SAH_V px/F until SAH_GAP px short of them, through its first
   SAH_UNTIL frames after the start (kept up between hits). Fixed range: it never goes further than SAH_MAX px from where it started. */
const SAH_ON = true, SAH_V = 14, SAH_GAP = 100, SAH_MAX = 330, SAH_H = 30;
if (SAH_ON && typeof kuroSeq === 'function') {
  const base = kuroSeq;
  kuroSeq = function (id, f) {
    const mv = base.apply(this, arguments);
    if (!mv || !f || !mv.super || !/Air$/.test(String(id)) || f.key === 'mirai' || mv.sahDone) return mv;
    mv.sahDone = true; const of = mv.onFrame, last = () => (mv.kHits && mv.kHits.length ? mv.kHits[mv.kHits.length - 1].su : 0);
    mv.onFrame = (f2, o2, mf) => {
      const x0 = f2.x; if (of) of(f2, o2, mf); const own = D1_ON ? Math.abs(f2.x - x0) : 0; // (his own dive counts: 14 px a frame in all)
      if (f2.sahX0 == null || mf <= 1) f2.sahX0 = f2.x;
      const near = id === 'tLv2Air' ? 62 : SAH_GAP, dir = Math.sign(o2.x - f2.x) || f2.facing, gap = Math.abs(o2.x - f2.x);
      if (mf >= 2 && mf < last() - 2 && gap > near && Math.abs(f2.x - f2.sahX0) < SAH_MAX) f2.x = clamp(f2.x + dir * Math.min(Math.max(0, SAH_V - own), gap - near), WALL_L, WALL_R);
      if (id === 'tLv2Air' && mf >= 2 && o2.y <= 12 && f2.y > SAH_H && mf < mv.kHits[0].su) f2.y = Math.max(SAH_H, f2.y - (f2.y - SAH_H) / Math.max(1, mv.kHits[0].su - 1 - mf)); // (his comet kick is down on the mark when its blow lands)
      else if (mf >= 2 && mf < last() - 2 && o2.y <= 12 && f2.y > SAH_H) f2.y = Math.max(SAH_H, f2.y - 12); // (a hovering super comes down to body height, the boxes are relative to her feet)
    };
    return mv;
  };
}
