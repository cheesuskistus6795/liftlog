"use strict";
/* The main muscle of every exercise. MUSCLES is also the order of the overview. Corrections live in S.muscle. */
const MUSCLES=['Chest','Shoulders','Rear delts','Triceps','Back','Traps','Biceps','Lower back','Glutes','Quads','Hamstrings','Adductors','Abductors','Calves','Abs','Other'];
const MUSCLE_OF=Object.fromEntries(Object.entries({
 'Chest':'pushups epress d8 d4 fly incline-push-ups knee-push-ups seated-chest-press-machine cable-chest-press dumbbell-bench-press incline-dumbbell-press incline-barbell-press decline-push-ups cable-fly dumbbell-fly push-ups',
 'Shoulders':'lat2 dumbbell-lateral-raise cable-lateral-raise band-lateral-raise',
 'Rear delts':'trx rfly cable-face-pull band-pull-apart cable-rear-delt-fly dumbbell-rear-delt-raise',
 'Triceps':'dips trih trib diamond-push-ups assisted-dip-machine bench-dips close-grip-push-ups overhead-dumbbell-extension',
 'Back':'pullup crow latpd b4 assisted-pull-up-machine band-assisted-pull-up one-arm-dumbbell-row trx-row inverted-row',
 'Traps':'neck dumbbell-shrug barbell-shrug dumbbell-upright-row',
 'Biceps':'ebic ezc cbic dumbbell-curl',
 'Lower back':'lowb back-extension-machine superman-hold',
 'Glutes':'kick thrust cable-kickback hip-thrust bodyweight-donkey-kick barbell-hip-thrust glute-bridge cable-pull-through',
 'Quads':'lpress lext hack-squat-machine goblet-squat walking-lunges sissy-squat bulgarian-split-squat step-ups',
 'Hamstrings':'lcurl stability-ball-leg-curl nordic-curl dumbbell-leg-curl romanian-deadlift',
 'Adductors':'addu cable-adduction sumo-squat copenhagen-plank',
 'Abductors':'abdu cable-abduction band-lateral-walk side-lying-leg-raise',
 'Calves':'calfm seated-calf-raise leg-press-calf-raise single-leg-calf-raise',
 'Abs':'lraise wheel crunch hanging-knee-raise captain-s-chair-leg-raise lying-leg-raise plank cable-crunch bicycle-crunch machine-crunch',
}).flatMap(([m,ids])=>ids.split(' ').map(i=>[i,m])));
const muscleOf=id=>has(S.muscle,id)?S.muscle[id]:has(MUSCLE_OF,id)?MUSCLE_OF[id]:'Other';
const okMuscle=o=>isObj(o)&&Object.entries(o).every(([k,v])=>isKey(k)&&MUSCLES.includes(v));
const byMuscle=(a,b)=>MUSCLES.indexOf(muscleOf(a))-MUSCLES.indexOf(muscleOf(b))||exName(a).localeCompare(exName(b),LOC());
/* sets at the start: 3; warm-ups 1; the inclined leg press 4, because it is progressive */
const START_SETS={pushups:1,lpress:4};
const startSets=ex=>has(START_SETS,ex)?START_SETS[ex]:3;
