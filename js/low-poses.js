'use strict';
/* ================= low blows strike low, mid blows strike at the chest =================
   The crouching jabs of Kuro, Tetsu, Aldric and Kappa are 下段 (low), but their fists were thrown at waist height; Aldric's Heavy Thrust is 中段 but the blade went out at head height.
   Their strike poses are changed so the limb that throws the blow is where the height says (the boxes follow the limbs). Loaded last. */
Object.assign(POSES.pk_cpunch_r4_0, { t: 74, a1u: 15, a1l: 60 });
Object.assign(POSES.tsdU, { t: 84, a1u: 56.1, a1l: 42.5 });
Object.assign(POSES.alCrJab, { t: 76, a2u: 48, a2l: -10 });
Object.assign(POSES.kpCrJab, { t: 72, a1u: 50, a1l: 10 });
Object.assign(POSES.alThrust, { a1u: 67, a1l: 85 });
// Tanaka's rising blows: Rising Halo and Pitchfork Rise (上段) carry the fist up to the head; Holy Ascension (中段) to the chest. Cloven Stomp (下段) is a stomp at the shins.
POSES.taRiseHi = { ...POSES.uppercut, a1u: 110, a1l: 118 };
POSES.taRiseMid = { ...POSES.uppercut, a1u: 110, a1l: 98 };
Object.assign(POSES.taHeel, { t: 0, l1u: 44, l1l: 42 });
Object.assign(POSES.kuLowFang, { t: 72, a1u: 42, a1l: 30 }); // (Kuro's Snake Rising Fang: the fist at the shins, as 下段 says)
Object.assign(POSES.alTrip, { t: 62, a2u: 68, a2l: -16 }); // (Aldric's Shield Trip: the shield at their feet)
Object.assign(POSES.taTrip, { t: 78, a1u: 30, a1l: 10 }); // (Tanaka's Briefcase Trip: the case along the floor)
