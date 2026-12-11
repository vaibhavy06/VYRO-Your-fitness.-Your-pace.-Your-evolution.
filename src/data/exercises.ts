export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'arms'
  | 'shoulders'
  | 'legs'
  | 'core'
  | 'cardio'
  | 'mobility';

export type Equipment = 'none' | 'dumbbell' | 'barbell' | 'bench' | 'pullup_bar' | 'band' | 'mat';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExerciseKind = 'reps' | 'timed';

export interface Exercise {
  id: string;
  name: string;
  muscle: MuscleGroup;
  secondary: MuscleGroup[];
  equipment: Equipment[];
  difficulty: Difficulty;
  kind: ExerciseKind;
  instructions: string[];
  breathing: string;
  mistakes: string[];
  safety: string[];
  icon: string; // lucide icon name key
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  none: 'Bodyweight',
  dumbbell: 'Dumbbells',
  barbell: 'Barbell',
  bench: 'Bench',
  pullup_bar: 'Pull-up bar',
  band: 'Resistance band',
  mat: 'Mat',
};

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  arms: 'Arms',
  shoulders: 'Shoulders',
  legs: 'Legs',
  core: 'Core',
  cardio: 'Cardio',
  mobility: 'Mobility',
};

const ex = (e: Exercise) => e;

export const EXERCISES: Exercise[] = [
  // ---------- CHEST ----------
  ex({
    id: 'pushup', name: 'Push-ups', muscle: 'chest', secondary: ['arms', 'shoulders', 'core'],
    equipment: ['none'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Start in a high plank with hands under shoulders.', 'Lower your chest toward the floor, elbows ~45° from body.', 'Push back up until arms are straight.'],
    breathing: 'Inhale on the way down, exhale as you push up.',
    mistakes: ['Sagging hips or flaring elbows excessively.', 'Partial range of motion.'],
    safety: ['Stop if you feel sharp wrist or shoulder pain.', 'Modify on knees if needed.'],
    icon: 'person-standing',
  }),
  ex({
    id: 'incline_pushup', name: 'Incline Push-ups', muscle: 'chest', secondary: ['arms', 'shoulders'],
    equipment: ['bench'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Place hands on a raised surface (bench, step).', 'Keep a straight line head to heels.', 'Lower chest to the edge of the surface and press back up.'],
    breathing: 'Inhale lowering, exhale pressing.',
    mistakes: ['Letting hips sag.', 'Hands too close together.'],
    safety: ['Choose a height that keeps your wrists comfortable.'],
    icon: 'arrow-up-from-line',
  }),
  ex({
    id: 'db_press', name: 'Dumbbell Press', muscle: 'chest', secondary: ['shoulders', 'arms'],
    equipment: ['dumbbell', 'bench'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Lie on a flat bench holding dumbbells at chest level.', 'Press up until arms are extended, without clanking weights.', 'Lower with control to chest level.'],
    breathing: 'Exhale as you press, inhale as you lower.',
    mistakes: ['Bouncing weights off chest.', 'Flared elbows at 90° under load.'],
    safety: ['Use a spotter for heavy sets.', 'Keep wrists stacked over elbows.'],
    icon: 'dumbbell',
  }),
  ex({
    id: 'chest_fly', name: 'Chest Fly', muscle: 'chest', secondary: [],
    equipment: ['dumbbell', 'bench'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Lie on a bench, dumbbells above chest, palms facing.', 'With a soft elbow bend, arc arms out to the sides.', 'Squeeze chest to bring weights back together.'],
    breathing: 'Inhale opening, exhale squeezing.',
    mistakes: ['Bending elbows too much (turns it into a press).', 'Using momentum.'],
    safety: ['Use light weight — the pecs, not momentum, should move the load.'],
    icon: 'bird',
  }),
  ex({
    id: 'diamond_pushup', name: 'Diamond Push-ups', muscle: 'chest', secondary: ['arms', 'triceps' as MuscleGroup].filter(Boolean) as MuscleGroup[],
    equipment: ['none'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Place hands together forming a diamond under your chest.', 'Keep elbows close to your body.', 'Lower until chest nearly touches hands, press up.'],
    breathing: 'Inhale down, exhale up.',
    mistakes: ['Hips sagging.', 'Hands drifting apart.'],
    safety: ['Wrist discomfort? Use fists instead of flat palms.'],
    icon: 'triangle',
  }),
  // ---------- BACK ----------
  ex({
    id: 'pullup', name: 'Pull-ups', muscle: 'back', secondary: ['arms', 'shoulders'],
    equipment: ['pullup_bar'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Hang from the bar, palms away, arms fully extended.', 'Pull chest toward the bar, driving elbows down.', 'Lower with control to a dead hang.'],
    breathing: 'Exhale pulling, inhale lowering.',
    mistakes: ['Kipping or swinging.', 'Not reaching full extension at the bottom.'],
    safety: ['Use an assist band or negatives if you cannot complete a rep with good form.'],
    icon: 'arrow-up-narrow-wide',
  }),
  ex({
    id: 'lat_pulldown', name: 'Lat Pulldown', muscle: 'back', secondary: ['arms'],
    equipment: ['pullup_bar'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Sit at the machine, grip bar wider than shoulders.', 'Pull bar to upper chest, squeezing shoulder blades.', 'Return slowly without letting weight stack touch.'],
    breathing: 'Exhale pulling down, inhale releasing.',
    mistakes: ['Pulling behind the neck.', 'Using torso momentum.'],
    safety: ['Keep chest lifted; avoid excessive lean-back.'],
    icon: 'arrow-down-to-line',
  }),
  ex({
    id: 'seated_row', name: 'Seated Row', muscle: 'back', secondary: ['arms'],
    equipment: ['pullup_bar'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Sit tall, grip the handle, arms extended.', 'Pull handle to your lower ribs, squeezing shoulder blades.', 'Extend arms back with control.'],
    breathing: 'Exhale pulling, inhale releasing.',
    mistakes: ['Rocking the torso excessively.', 'Shrugging shoulders.'],
    safety: ['Keep lower back supported by the pad.'],
    icon: 'rows-3',
  }),
  ex({
    id: 'db_row', name: 'Single-Arm Dumbbell Row', muscle: 'back', secondary: ['arms'],
    equipment: ['dumbbell', 'bench'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Brace one hand and knee on a bench, back flat.', 'Row the dumbbell to your hip, elbow close to body.', 'Lower fully, then repeat. Switch sides.'],
    breathing: 'Exhale rowing, inhale lowering.',
    mistakes: ['Twisting torso to lift more weight.', 'Not stretching at the bottom.'],
    safety: ['Keep neck neutral — do not crane it up.'],
    icon: 'move-diagonal',
  }),
  // ---------- ARMS ----------
  ex({
    id: 'bicep_curl', name: 'Bicep Curls', muscle: 'arms', secondary: [],
    equipment: ['dumbbell'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Stand tall, dumbbells at your sides, palms forward.', 'Curl weights to shoulders without swinging.', 'Lower with control to full extension.'],
    breathing: 'Exhale curling, inhale lowering.',
    mistakes: ['Swinging the torso for momentum.', 'Elbows drifting forward.'],
    safety: ['Avoid hyperextending the lower back under heavy loads.'],
    icon: 'dumbbell',
  }),
  ex({
    id: 'hammer_curl', name: 'Hammer Curls', muscle: 'arms', secondary: [],
    equipment: ['dumbbell'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Hold dumbbells with neutral (thumbs-up) grip.', 'Curl to shoulder height keeping wrists straight.', 'Lower slowly.'],
    breathing: 'Exhale curl, inhale lower.',
    mistakes: ['Rotating the wrist mid-rep.', 'Partial range of motion.'],
    safety: ['Keep elbows pinned at your sides.'],
    icon: 'dumbbell',
  }),
  ex({
    id: 'tricep_ext', name: 'Overhead Tricep Extension', muscle: 'arms', secondary: [],
    equipment: ['dumbbell'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Hold one dumbbell overhead with both hands, elbows pointing up.', 'Lower the weight behind your head, upper arms still.', 'Extend arms back to start.'],
    breathing: 'Inhale lowering, exhale extending.',
    mistakes: ['Flaring elbows outward.', 'Arching the lower back.'],
    safety: ['Use a weight you can control behind the head safely.'],
    icon: 'arrow-up-from-line',
  }),
  ex({
    id: 'tricep_dip', name: 'Tricep Dips', muscle: 'arms', secondary: ['chest', 'shoulders'],
    equipment: ['bench'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Grip a bench behind you, legs extended or bent.', 'Lower body until upper arms are ~parallel to floor.', 'Press back up.'],
    breathing: 'Inhale lowering, exhale pressing.',
    mistakes: ['Going too deep and stressing shoulders.', 'Shrugging toward ears.'],
    safety: ['Keep shoulders down; stop if shoulder pain occurs.'],
    icon: 'arrow-down-up',
  }),
  // ---------- SHOULDERS ----------
  ex({
    id: 'shoulder_press', name: 'Shoulder Press', muscle: 'shoulders', secondary: ['arms'],
    equipment: ['dumbbell'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Sit or stand with dumbbells at shoulder height.', 'Press overhead until arms extend, biceps near ears.', 'Lower with control.'],
    breathing: 'Exhale pressing, inhale lowering.',
    mistakes: ['Leaning back excessively.', 'Pressing weights forward of the head line.'],
    safety: ['Keep core braced; do not arch the spine.'],
    icon: 'arrow-up',
  }),
  ex({
    id: 'lateral_raise', name: 'Lateral Raises', muscle: 'shoulders', secondary: [],
    equipment: ['dumbbell'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Stand with dumbbells at your sides, slight elbow bend.', 'Raise arms out to shoulder height.', 'Lower slowly without swinging.'],
    breathing: 'Exhale raising, inhale lowering.',
    mistakes: ['Using momentum / shrugging.', 'Raising above shoulder height.'],
    safety: ['Light weight — control beats load here.'],
    icon: 'move-horizontal',
  }),
  ex({
    id: 'front_raise', name: 'Front Raises', muscle: 'shoulders', secondary: [],
    equipment: ['dumbbell'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Hold dumbbells in front of thighs.', 'Raise one or both arms to shoulder height.', 'Lower with control.'],
    breathing: 'Exhale raise, inhale lower.',
    mistakes: ['Swinging the weights.', 'Leaning backward.'],
    safety: ['Keep wrists neutral.'],
    icon: 'arrow-up-from-line',
  }),
  // ---------- LEGS ----------
  ex({
    id: 'squat', name: 'Squats', muscle: 'legs', secondary: ['core', 'glutes' as MuscleGroup].filter(Boolean) as MuscleGroup[],
    equipment: ['none'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Stand feet shoulder-width, toes slightly out.', 'Hinge hips back and down, chest up, knees tracking toes.', 'Drive through heels to stand.'],
    breathing: 'Inhale descending, exhale ascending.',
    mistakes: ['Knees caving inward.', 'Heels lifting off the floor.'],
    safety: ['Go only as deep as you can keep a neutral spine.'],
    icon: 'person-standing',
  }),
  ex({
    id: 'lunge', name: 'Lunges', muscle: 'legs', secondary: ['glutes' as MuscleGroup, 'core'].filter(Boolean) as MuscleGroup[],
    equipment: ['none'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Step forward into a lunge, both knees ~90°.', 'Keep torso upright, front knee over ankle.', 'Push back to start. Alternate legs.'],
    breathing: 'Inhale stepping, exhale pushing back.',
    mistakes: ['Front knee collapsing inward.', 'Taking too large a step and straining the hip.'],
    safety: ['Hold a support if balance is an issue.'],
    icon: 'footprints',
  }),
  ex({
    id: 'leg_press', name: 'Leg Press', muscle: 'legs', secondary: ['glutes' as MuscleGroup].filter(Boolean) as MuscleGroup[],
    equipment: ['bench'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Sit in the machine, feet on the platform shoulder-width.', 'Lower the platform until knees ~90°, then press away.', 'Do not lock knees at the top.'],
    breathing: 'Inhale lowering, exhale pressing.',
    mistakes: ['Lifting hips off the seat.', 'Partial range of motion.'],
    safety: ['Never fully lock out knees under heavy load.'],
    icon: 'arrow-down-to-line',
  }),
  ex({
    id: 'calf_raise', name: 'Calf Raises', muscle: 'legs', secondary: [],
    equipment: ['none'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Stand on the edge of a step or flat ground.', 'Rise onto the balls of your feet as high as possible.', 'Lower heels below the step for a full stretch.'],
    breathing: 'Exhale rising, inhale lowering.',
    mistakes: ['Bouncing at the bottom.', 'Not achieving full range of motion.'],
    safety: ['Hold a wall for balance if needed.'],
    icon: 'chevrons-up',
  }),
  ex({
    id: 'glute_bridge', name: 'Glute Bridges', muscle: 'legs', secondary: ['core'].filter(Boolean) as MuscleGroup[],
    equipment: ['mat'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Lie on your back, knees bent, feet flat.', 'Drive hips up until body forms a straight line.', 'Squeeze glutes at the top, lower with control.'],
    breathing: 'Exhale lifting, inhale lowering.',
    mistakes: ['Hyperextending the lower back at the top.', 'Feet too close to the body.'],
    safety: ['Keep ribs down to avoid lower-back arching.'],
    icon: 'triangle',
  }),
  // ---------- CORE ----------
  ex({
    id: 'plank', name: 'Plank', muscle: 'core', secondary: ['shoulders', 'back'],
    equipment: ['mat'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Forearms on the floor, elbows under shoulders.', 'Body in a straight line head to heels.', 'Brace core and hold without letting hips sag.'],
    breathing: 'Breathe steadily and deeply throughout the hold.',
    mistakes: ['Letting hips sag or pike up.', 'Holding breath.'],
    safety: ['Drop to knees if lower-back discomfort appears.'],
    icon: 'minus',
  }),
  ex({
    id: 'crunch', name: 'Crunches', muscle: 'core', secondary: [],
    equipment: ['mat'], difficulty: 'beginner', kind: 'reps',
    instructions: ['Lie on your back, knees bent, hands behind head (not pulling).', 'Curl shoulders off the floor using abs.', 'Lower slowly.'],
    breathing: 'Exhale curling up, inhale lowering.',
    mistakes: ['Pulling on the neck.', 'Using hip flexors to lift.'],
    safety: ['Keep lower back in contact with the floor.'],
    icon: 'circle-dot',
  }),
  ex({
    id: 'leg_raise', name: 'Leg Raises', muscle: 'core', secondary: [],
    equipment: ['mat'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Lie on your back, legs straight, hands under hips.', 'Raise legs to 90° without bending knees.', 'Lower slowly without touching the floor.'],
    breathing: 'Exhale raising, inhale lowering.',
    mistakes: ['Bending knees to make it easier.', 'Arching the lower back.'],
    safety: ['Bend knees slightly if you feel low-back strain.'],
    icon: 'arrow-up-down',
  }),
  ex({
    id: 'bicycle_crunch', name: 'Bicycle Crunches', muscle: 'core', secondary: [],
    equipment: ['mat'], difficulty: 'intermediate', kind: 'reps',
    instructions: ['Lie on back, hands behind head, legs in tabletop.', 'Twist to bring opposite elbow to knee while extending the other leg.', 'Alternate sides in a pedaling motion.'],
    breathing: 'Exhale on each twist.',
    mistakes: ['Pulling the neck.', 'Going too fast and losing control.'],
    safety: ['Keep lower back pressed to the floor.'],
    icon: 'refresh-cw',
  }),
  // ---------- CARDIO ----------
  ex({
    id: 'jumping_jacks', name: 'Jumping Jacks', muscle: 'cardio', secondary: ['legs', 'shoulders'],
    equipment: ['none'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Start feet together, arms at sides.', 'Jump feet out while raising arms overhead.', 'Jump back to start. Maintain a steady rhythm.'],
    breathing: 'Steady rhythmic breathing through the nose or mouth.',
    mistakes: ['Locking knees on landing.', 'Going too fast too soon.'],
    safety: ['Low-impact option: step side-to-side without jumping.'],
    icon: 'activity',
  }),
  ex({
    id: 'high_knees', name: 'High Knees', muscle: 'cardio', secondary: ['legs'],
    equipment: ['none'], difficulty: 'intermediate', kind: 'timed',
    instructions: ['Run in place driving knees to hip height.', 'Stay on the balls of your feet.', 'Pump arms in rhythm.'],
    breathing: 'Deep rhythmic breaths.',
    mistakes: ['Leaning too far back.', 'Not lifting knees high enough to be effective.'],
    safety: ['Reduce pace if you lose form or feel dizzy.'],
    icon: 'zap',
  }),
  ex({
    id: 'mountain_climbers', name: 'Mountain Climbers', muscle: 'cardio', secondary: ['core'],
    equipment: ['mat'], difficulty: 'intermediate', kind: 'timed',
    instructions: ['Start in a high plank position.', 'Drive one knee toward your chest, then switch.', 'Keep hips level and core tight throughout.'],
    breathing: 'Steady breaths; exhale with each knee drive.',
    mistakes: ['Letting hips rise or sag.', 'Feet too close to hands.'],
    safety: ['Slow the pace if shoulders fatigue.'],
    icon: 'flame',
  }),
  ex({
    id: 'burpees', name: 'Burpees', muscle: 'cardio', secondary: ['chest', 'legs', 'core'],
    equipment: ['none'], difficulty: 'advanced', kind: 'reps',
    instructions: ['Squat down, hands to floor, jump feet back to plank.', 'Perform a push-up (optional).', 'Jump feet forward and explode upward with a jump.'],
    breathing: 'Exhale on the jump and push-up, inhale on the way down.',
    mistakes: ['Sagging hips in the plank portion.', 'Landing stiff-legged.'],
    safety: ['Step back instead of jumping if you have knee issues.', 'This is high-impact — build up gradually.'],
    icon: 'rocket',
  }),
  // ---------- MOBILITY ----------
  ex({
    id: 'cat_cow', name: 'Cat-Cow Stretch', muscle: 'mobility', secondary: ['back', 'core'],
    equipment: ['mat'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Start on all fours, hands under shoulders, knees under hips.', 'Inhale: arch back, lift chest and tailbone (cow).', 'Exhale: round spine, tuck chin (cat). Flow slowly.'],
    breathing: 'Inhale in cow, exhale in cat.',
    mistakes: ['Moving too fast.', 'Letting shoulders shrug.'],
    safety: ['Move within a pain-free range.'],
    icon: 'waves',
  }),
  ex({
    id: 'hip_opener', name: 'Hip Flexor Stretch', muscle: 'mobility', secondary: ['legs'],
    equipment: ['mat'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Half-kneel with one knee on the floor, other foot forward.', 'Tuck pelvis slightly and shift weight forward gently.', 'Hold, then switch sides.'],
    breathing: 'Breathe slowly and deeply; exhale to deepen the stretch slightly.',
    mistakes: ['Arching the lower back.', 'Forcing the stretch.'],
    safety: ['Use a cushion under the back knee if needed.'],
    icon: 'person-standing',
  }),
  ex({
    id: 'shoulder_dislocate', name: 'Shoulder Circles', muscle: 'mobility', secondary: ['shoulders'],
    equipment: ['none'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Stand tall, arms extended to the sides at shoulder height.', 'Make small controlled circles forward, then backward.', 'Keep shoulders relaxed away from ears.'],
    breathing: 'Easy breathing throughout.',
    mistakes: ['Shrugging or rushing the circles.', 'Arching the back.'],
    safety: ['Reduce range if you feel pinching.'],
    icon: 'rotate-cw',
  }),
  ex({
    id: 'hamstring_stretch', name: 'Hamstring Stretch', muscle: 'mobility', secondary: ['legs'],
    equipment: ['mat'], difficulty: 'beginner', kind: 'timed',
    instructions: ['Sit with one leg extended, other bent with foot to inner thigh.', 'Hinge forward from the hips keeping back flat.', 'Hold, then switch legs.'],
    breathing: 'Exhale as you hinge forward; breathe into the stretch.',
    mistakes: ['Rounding the back to reach further.', 'Bouncing.'],
    safety: ['Stretch to mild tension, never pain.'],
    icon: 'move-vertical',
  }),
];

export const exerciseById = (id: string) => EXERCISES.find((e) => e.id === id);
