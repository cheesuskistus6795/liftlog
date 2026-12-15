"use strict";
/* The main muscle of every exercise. MUSCLES is also the order of the overview. Corrections live in S.muscle. */
const MUSCLES=['Chest','Shoulders','Rear delts','Triceps','Back','Traps','Biceps','Lower back','Glutes','Quads','Hamstrings','Adductors','Abductors','Calves','Abs','Other'];
const MUSCLE_OF=Object.fromEntries(Object.entries({
 'Chest':'smith-incline-press smith-bench-press pushups epress d8 d4 fly incline-push-ups knee-push-ups seated-chest-press-machine cable-chest-press dumbbell-bench-press incline-dumbbell-press incline-barbell-press decline-push-ups cable-fly dumbbell-fly cable-fly-up cable-fly-down decline-dumbbell-press incline-dumbbell-fly decline-dumbbell-fly barbell-bench-press decline-barbell-press',
 'Shoulders':'kettlebell-press smith-shoulder-press machine-shoulder-press lat2 dumbbell-lateral-raise cable-lateral-raise band-lateral-raise cable-front-raise dumbbell-shoulder-press dumbbell-front-raise barbell-overhead-press',
 'Rear delts':'trx rfly cable-face-pull band-pull-apart cable-rear-delt-fly dumbbell-rear-delt-raise',
 'Triceps':'machine-triceps-extension dips trih trib diamond-push-ups assisted-dip-machine bench-dips close-grip-push-ups overhead-dumbbell-extension rope-pushdown cable-overhead-extension dumbbell-kickback close-grip-bench-press sz-skullcrusher sz-overhead-extension',
 'Back':'kettlebell-row chin-up machine-pullover t-bar-row smith-row pullup crow latpd b4 assisted-pull-up-machine band-assisted-pull-up one-arm-dumbbell-row trx-row inverted-row kneeling-cable-row straight-arm-pulldown one-arm-pulldown one-arm-cable-row barbell-row',
 'Traps':'neck dumbbell-shrug barbell-shrug dumbbell-upright-row barbell-upright-row sz-upright-row',
 'Biceps':'machine-preacher-curl ebic ezc cbic dumbbell-curl cable-hammer-curl dual-cable-curl hammer-curl concentration-curl sz-underhand-curl sz-preacher-curl cable-reverse-curl dumbbell-reverse-curl sz-preacher-reverse',
 'Lower back':'lowb back-extension-machine superman-hold deadlift',
 'Glutes':'kettlebell-deadlift kettlebell-swing kick thrust cable-kickback hip-thrust bodyweight-donkey-kick barbell-hip-thrust glute-bridge cable-pull-through',
 'Quads':'kettlebell-squat smith-lunges smith-squat lpress lext hack-squat-machine goblet-squat walking-lunges sissy-squat bulgarian-split-squat step-ups barbell-squat front-squat barbell-lunges',
 'Hamstrings':'lying-leg-curl lcurl stability-ball-leg-curl nordic-curl dumbbell-leg-curl romanian-deadlift dumbbell-rdl good-morning',
 'Adductors':'addu cable-adduction sumo-squat copenhagen-plank',
 'Abductors':'abdu cable-abduction band-lateral-walk side-lying-leg-raise',
 'Calves':'standing-calf-raise smith-calf-raise calfm seated-calf-raise leg-press-calf-raise single-leg-calf-raise barbell-calf-raise',
 'Abs':'lraise wheel crunch hanging-knee-raise lying-leg-raise plank cable-crunch bicycle-crunch machine-crunch',
}).flatMap(([m,ids])=>ids.split(' ').map(i=>[i,m])));
const muscleOf=id=>has(S.muscle,id)?S.muscle[id]:has(MUSCLE_OF,id)?MUSCLE_OF[id]:'Other';
const okMuscle=o=>isObj(o)&&Object.entries(o).every(([k,v])=>isKey(k)&&MUSCLES.includes(v));
const byMuscle=(a,b)=>MUSCLES.indexOf(muscleOf(a))-MUSCLES.indexOf(muscleOf(b))||exName(a).localeCompare(exName(b),LOC());
/* sets at the start: 3; the inclined leg press 4, because it is progressive */
const START_SETS={lpress:4};
/* v13: an own exercise marked as warm-up starts with 2 sets, whatever the goal */
const isWarm=ex=>has(S.own,ex)&&S.own[ex].warm===true;
const startSets=ex=>isWarm(ex)?2:has(START_SETS,ex)?START_SETS[ex]:3;
