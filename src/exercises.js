// Add an exercise: copy a line, give it a unique id, and (optionally) a pose in figures.jsx.
// type: 'strength' (sets x reps x weight) | 'hold' (sets x seconds) | 'cardio' (time/distance/effort)
export const GROUPS = [
  { id: 'strength', label: 'Joint-Friendly Strength', icon: 'shield' },
  { id: 'cardio',   label: 'Cardio & Machines',       icon: 'bolt' },
  { id: 'outdoor',  label: 'Outdoor & Home',          icon: 'dpad' },
];

const x = (id, name, group, type, swaps, safe, steps) => ({ id, name, group, type, swaps, safe, steps });

export const EXERCISES = [
  x('legpress','Leg Press (no lockout)','strength','strength',['boxsquat','glutebridge','hamcurl'],
    'Stop just short of straight knees. Only go as deep as your lower back stays flat on the pad.',
    ['Sit with hips and lower back pressed into the pad.','Feet shoulder-width, mid-to-high on the platform.','Lower for 3 seconds until knees are near 90°, or less if they complain.','Press through your whole foot. Keep a soft bend at the top.']),
  x('csrow','Chest-Supported Row','strength','strength',['cablerow','pulldown','facepull'],
    'The pad takes the load off your lower back. Don’t shrug.',
    ['Set the bench to a low incline and lie chest-down.','Let the dumbbells hang with palms facing each other.','Draw elbows toward your hips and pause.','Lower slowly without letting shoulders roll forward hard.']),
  x('dbpress','Neutral-Grip DB Press','strength','strength',['csrow','extrot','plank'],
    'Palms face each other and elbows stay about 30–45° from your body. Stop if the shoulder pinches.',
    ['Lie on a flat or low-incline bench, feet planted.','Hold dumbbells over your chest, palms facing in.','Lower until upper arms are just about level with your torso.','Press up smoothly without clanking the weights.']),
  x('glutebridge','Glute Bridge','strength','strength',['deadbug','legpress','hamcurl'],
    'Squeeze glutes to lift. Don’t arch your lower back.',
    ['Lie on your back, knees bent, feet flat near your hips.','Gently brace your stomach.','Drive through heels until shoulders, hips and knees line up.','Pause 1–2 seconds and lower slowly.']),
  x('pulldown','Lat Pulldown','strength','strength',['cablerow','csrow','facepull'],
    'Pull to the front only, never behind the neck. Use a neutral or shoulder-width grip.',
    ['Lock thighs under the pad and sit tall.','Lean back very slightly.','Pull elbows down toward your ribs until the handle reaches upper chest.','Return under control without yanking the shoulder at the top.']),
  x('cablerow','Seated Cable Row','strength','strength',['csrow','pulldown','facepull'],
    'Torso stays still. No rocking from the lower back.',
    ['Sit with knees soft and feet braced.','Sit tall with arms long.','Pull the handle to your lower ribs, elbows close.','Squeeze shoulder blades, then reach forward slowly.']),
  x('facepull','Cable Face Pulls','strength','strength',['extrot','csrow','cablerow'],
    'Light weight, smooth reps. This is shoulder care, not a max lift.',
    ['Set a rope at about face height.','Step back with arms straight.','Pull toward your nose, separating the rope ends, elbows at or just below shoulder height.','Pause and return slowly.']),
  x('boxsquat','Goblet / Box Squat','strength','strength',['legpress','glutebridge','hamcurl'],
    'The box sets your depth. Raise it if knees or back object.',
    ['Stand in front of a box, holding one dumbbell at your chest.','Feet shoulder-width, toes slightly out.','Sit hips back and down until you lightly touch the box.','Stand by pushing the floor away, knees tracking over toes.']),
  x('hamcurl','Hamstring Curl','strength','strength',['glutebridge','legpress','birddog'],
    'Keep hips down and move slowly, especially on the way back.',
    ['Line your knees up with the machine pivot.','Place the pad just above your heels.','Curl as far as is comfortable and pause.','Take 3 seconds to return.']),
  x('extrot','DB Shoulder External Rotation','strength','strength',['facepull','birddog','csrow'],
    'Very light weight. Pain-free range only.',
    ['Lie on your side, working arm on top.','Pin your elbow to your side, bent 90°, with a folded towel under it.','Rotate the forearm up toward the ceiling.','Lower over 3 seconds.']),
  x('deadbug','Dead Bugs','strength','strength',['birddog','plank','glutebridge'],
    'Lower back stays gently on the floor. Shorten the reach if it lifts, or move legs only if the shoulder is flaring.',
    ['Lie on your back, arms up, hips and knees at 90°.','Breathe out and brace.','Slowly extend the opposite arm and leg.','Return and switch sides.']),
  x('plank','Plank / Incline Plank','strength','hold',['deadbug','birddog','glutebridge'],
    'Use the incline version (hands or forearms on a bench) if shoulders or back feel it.',
    ['Forearms down, elbows under shoulders.','Step feet back to make a straight line.','Squeeze glutes and brace your stomach.','Breathe; stop before your hips sag.']),
  x('birddog','Bird-Dog','strength','strength',['deadbug','plank','glutebridge'],
    'Pad your knees. Keep hips level.',
    ['Start on hands and knees.','Brace gently.','Reach the opposite arm and leg long, no higher than your torso.','Hold 2 seconds and switch.']),
  x('incline','Incline Treadmill Walk','cardio','cardio',['elliptical','bike','walkpad'],
    'Start at a low incline and don’t hang on the rails.',
    ['Warm up flat for 3 minutes.','Raise the incline to 3–8%.','Walk with a short, comfortable stride.','Cool down flat.']),
  x('bike','Stationary Bike','cardio','cardio',['recumbent','elliptical','outbike'],
    'Raise the seat so the knee is only slightly bent at the bottom.',
    ['Set seat height to about hip level when standing.','Start with light resistance.','Pedal smoothly, about 70–90 rpm.','Keep shoulders relaxed.']),
  x('recumbent','Recumbent Bike','cardio','cardio',['bike','elliptical','incline'],
    'Back support makes this a good pick on sore-back days.',
    ['Slide the seat so knees stay slightly bent at full reach.','Sit back against the pad.','Pedal at a steady, easy resistance.','Keep a pace where you can talk.']),
  x('elliptical','Elliptical','cardio','cardio',['bike','incline','recumbent'],
    'Use the fixed handles if moving handles bother your shoulder.',
    ['Step on and find your balance.','Keep feet flat on the pedals.','Stand tall and move smoothly.','Add resistance gradually.']),
  x('rower','Rowing Machine','cardio','cardio',['elliptical','bike','recumbent'],
    'Keep it easy. Skip it on days your back, knees or shoulder are flaring.',
    ['Strap in and set a low damper.','Drive with legs first, then lean back a little, then pull.','Recover in reverse: arms, body, legs.','Keep your back long, never rounded.']),
  x('outwalk','Outdoor Walk','outdoor','cardio',['walkpad','incline','outbike'],
    'Supportive shoes and flatter routes are kinder to knees.',
    ['Start easy for 5 minutes.','Walk tall with relaxed arms.','Pick up to a brisk but talkable pace.','Ease off at the end.']),
  x('walkpad','Walking Pad Walk','outdoor','cardio',['outwalk','incline','mobility'],
    'Great when you can’t get to the gym.',
    ['Clear the area around the pad.','Start at a slow speed.','Build to a comfortable pace, looking ahead.','Slow down before stepping off.']),
  x('outbike','Bike Ride (Outdoor)','outdoor','cardio',['bike','outwalk','recumbent'],
    'Use easy gears on hills to spare your knees.',
    ['Check tyres, brakes and helmet.','Set the saddle so knees stay slightly bent.','Spin in a light gear.','Keep elbows soft to unload the shoulder.']),
  x('mobility','Stretching / Mobility Flow','outdoor','cardio',['walkpad','birddog','deadbug'],
    'Gentle range only. No forcing and no bouncing.',
    ['Cat-cow, 8 slow reps.','Half-kneeling hip flexor stretch on a cushion, 30s a side.','Hamstring stretch with a strap or towel, 30s a side.','Easy pendulum arm circles for the shoulder.']),
];
// Photos: yuhonas/free-exercise-db (public domain), pinned to one commit so links don't shift.
// [folder, frame shown in the thumbnail]. No entry = retro icon instead.
const DB = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises/';
const PHOTOS = {
  legpress: ['Leg_Press', 0], csrow: ['Dumbbell_Incline_Row', 0], dbpress: ['Dumbbell_Bench_Press_with_Neutral_Grip', 0],
  glutebridge: ['Butt_Lift_Bridge', 1], pulldown: ['V-Bar_Pulldown', 0], cablerow: ['Seated_Cable_Rows', 0],
  facepull: ['Face_Pull', 1], boxsquat: ['Goblet_Squat', 1], hamcurl: ['Lying_Leg_Curls', 0],
  extrot: ['External_Rotation', 1], deadbug: ['Dead_Bug', 0], plank: ['Plank', 1],
  incline: ['Walking_Treadmill', 0], bike: ['Bicycling_Stationary', 0], recumbent: ['Recumbent_Bike', 0],
  elliptical: ['Elliptical_Trainer', 1], rower: ['Rowing_Stationary', 0], walkpad: ['Walking_Treadmill', 0],
  outbike: ['Bicycling', 0], mobility: ['Cat_Stretch', 0],
};
EXERCISES.forEach((e) => {
  const [dir, frame] = PHOTOS[e.id] || [];
  e.image = dir ? `${DB}${dir}/${frame}.jpg` : null;
});

export const BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));
