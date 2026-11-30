"use strict";
/* Default plan. It refers to exercises by ID only. */
const DEFAULT_PLAN=[
{id:"push",name:{"en":"Push","de":"Push","fr":"Push"},slots:[
  {"ex":"pushups","sets":1,"reps":"25–50","rest":60,"alts":["incline-push-ups","knee-push-ups","diamond-push-ups"]},
  {"ex":"epress","sets":3,"reps":"10","rest":90,"alts":["seated-chest-press-machine","cable-chest-press","dumbbell-bench-press"]},
  {"ex":"dips","sets":3,"reps":"10","rest":90,"alts":["assisted-dip-machine","bench-dips","close-grip-push-ups"]},
  {"ex":"d8","sets":3,"reps":"10","rest":90,"alts":["incline-dumbbell-press","incline-barbell-press","decline-push-ups"]},
  {"ex":"trih","sets":3,"reps":"10","rest":60,"alts":["trib","overhead-dumbbell-extension","bench-dips"]},
  {"ex":"d4","sets":3,"reps":"10","rest":90,"alts":["epress","cable-chest-press","dumbbell-bench-press"]},
  {"ex":"lat2","sets":3,"reps":"10","rest":60,"alts":["dumbbell-lateral-raise","cable-lateral-raise","band-lateral-raise"]},
  {"ex":"trib","sets":3,"reps":"10","rest":60,"alts":["trih","overhead-dumbbell-extension","close-grip-push-ups"]},
  {"ex":"fly","sets":3,"reps":"10","rest":60,"alts":["cable-fly","dumbbell-fly","push-ups"]}
]},
{id:"pull",name:{"en":"Pull","de":"Pull","fr":"Pull"},slots:[
  {"ex":"pullup","sets":3,"reps":"10","rest":90,"alts":["latpd","assisted-pull-up-machine","band-assisted-pull-up"]},
  {"ex":"crow","sets":3,"reps":"10","rest":90,"alts":["b4","one-arm-dumbbell-row","trx-row"]},
  {"ex":"latpd","sets":3,"reps":"10","rest":90,"alts":["pullup","assisted-pull-up-machine","band-assisted-pull-up"]},
  {"ex":"lowb","sets":3,"reps":"10","rest":60,"alts":["back-extension-machine","romanian-deadlift","superman-hold"]},
  {"ex":"ebic","sets":3,"reps":"10","rest":60,"alts":["ezc","cbic","dumbbell-curl"]},
  {"ex":"b4","sets":3,"reps":"10","rest":90,"alts":["crow","one-arm-dumbbell-row","trx-row"]},
  {"ex":"neck","sets":3,"reps":"10","rest":90,"alts":["dumbbell-shrug","barbell-shrug","dumbbell-upright-row"]},
  {"ex":"ezc","sets":3,"reps":"10","rest":60,"alts":["cbic","dumbbell-curl","ebic"]},
  {"ex":"trx","sets":3,"reps":"10","rest":60,"alts":["cable-face-pull","band-pull-apart","inverted-row"]},
  {"ex":"rfly","sets":3,"reps":"10","rest":60,"alts":["cable-rear-delt-fly","dumbbell-rear-delt-raise","band-pull-apart"]},
  {"ex":"cbic","sets":3,"reps":"10","rest":60,"alts":["ezc","dumbbell-curl","ebic"]}
]},
{id:"legs",name:{"en":"Legs","de":"Beine","fr":"Jambes"},slots:[
  {"ex":"kick","sets":3,"reps":"10","rest":60,"alts":["cable-kickback","hip-thrust","bodyweight-donkey-kick"]},
  {"ex":"lpress","sets":4,"reps":"10","rest":120,"alts":["hack-squat-machine","goblet-squat","walking-lunges"]},
  {"ex":"lcurl","sets":3,"reps":"10","rest":60,"alts":["stability-ball-leg-curl","nordic-curl","dumbbell-leg-curl"]},
  {"ex":"thrust","sets":3,"reps":"10","rest":90,"alts":["barbell-hip-thrust","glute-bridge","cable-pull-through"]},
  {"ex":"calfm","sets":3,"reps":"10","rest":45,"alts":["seated-calf-raise","leg-press-calf-raise","single-leg-calf-raise"]},
  {"ex":"lext","sets":3,"reps":"10","rest":60,"alts":["sissy-squat","bulgarian-split-squat","step-ups"]},
  {"ex":"addu","sets":3,"reps":"10","rest":60,"alts":["cable-adduction","sumo-squat","copenhagen-plank"]},
  {"ex":"abdu","sets":3,"reps":"10","rest":60,"alts":["cable-abduction","band-lateral-walk","side-lying-leg-raise"]},
  {"ex":"lraise","sets":3,"reps":"25","rest":45,"alts":["hanging-knee-raise","captain-s-chair-leg-raise","lying-leg-raise"]},
  {"ex":"wheel","sets":3,"reps":"10","rest":45,"alts":["plank","cable-crunch","hanging-knee-raise"]},
  {"ex":"crunch","sets":3,"reps":"15","rest":45,"alts":["cable-crunch","bicycle-crunch","machine-crunch"]}
]}
];
const SEED=[]; // deliberately empty: personal weights must not be published

