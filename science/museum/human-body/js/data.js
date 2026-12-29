// What each part is called and what it does. Written for ages 10 to 14. id: [name, short label, system, what it does, good to know, options]
// options: r = label rank (1 shows from far away), b = look from the back, c = colour
export const LAYERS = [['bones', 'Bones', ['bones']], ['muscles', 'Muscles', ['muscles']], ['nerves', 'Brain and nerves', ['nerves']], ['blood', 'Heart and blood', ['heart', 'vessels']], ['breath', 'Breathing', ['lungs', 'voice']], ['food', 'Digestion', ['food', 'liver']], ['urine', 'Kidneys', ['urine']], ['glands', 'Glands', ['glands']], ['defense', 'Defense', ['defense']], ['skin', 'Skin', ['figure']]];
// system: [name, what it does, layer, menu name, menu color, something to try, layers shown with it]
export const SYSTEMS = {
  bone: ['Skeletal system', 'Bones hold you up, protect soft organs, and give muscles something to pull on.', 'bones', 'Bones', '#e8dcc0', 'Feel the point of your elbow. That is the end of a bone called the ulna.'],
  muscle: ['Muscular system', 'Muscles pull. They never push. Most work in pairs.', 'muscles', 'Muscles', '#c8483d', 'Put a hand on your upper arm and bend your elbow. Feel the biceps get short and firm.', ['muscles', 'bones']],
  nerve: ['Nervous system', 'Your brain, spinal cord, and nerves. They sense, think, and send messages.', 'nerves', 'Brain and nerves', '#ffd766', 'Close your eyes and touch your nose. Nerves tell your brain where your hand is.'],
  blood: ['Circulatory system', 'The heart, blood vessels, and blood. It delivers oxygen and food to every living part.', 'blood', 'Heart and blood', '#ef4b40', 'Make a fist. Your heart is about that size.'],
  breath: ['Respiratory system', 'Brings in oxygen and carries out carbon dioxide.', 'breath', 'Breathing', '#f0a9a4', 'Put your hands on your ribs and take a slow breath. Feel your ribs move out.'],
  food: ['Digestive system', 'Breaks food into tiny pieces your body can use.', 'food', 'Digestion', '#e08a5c', 'Think about a food you love. Your mouth may start to water before you even eat.'],
  urine: ['Urinary system', 'Cleans the blood and makes urine from extra water and waste.', 'urine', 'Kidneys', '#c9a03f', 'Put your hands on your back, just under your lowest ribs. Your kidneys are near there.'],
  gland: ['Endocrine system', 'Glands make hormones. Hormones are chemical messages that travel in your blood.', 'glands', 'Glands', '#c79bff', 'Remember a time something startled you and your heart pounded? A hormone called adrenaline did that.'],
  guard: ['Lymphatic and immune system', 'Drains extra fluid from your body and fights germs.', 'defense', 'Defense', '#7fdc8e', 'Wash your hands with soap. It gives your defense system less work to do.'],
  skin: ['Skin, hair, and nails', 'Covers you, keeps germs out and water in, helps you cool off, and lets you feel.', 'skin', 'Skin', '#dba27e', 'Look closely at a fingertip. The ridges help you feel and grip. No one else has your pattern.']
};
const B = '#e8dcc0', M = '#a23b33';
const P = {
  // bones
  skull: ['Skull', 'Skull', 'bone', 'Protects your brain and gives your face its shape.', 'It is not one bone. Most of the bones of the skull are locked together along wiggly seams called sutures.', { r: 1 }],
  jaw: ['Jawbone (mandible)', 'Jawbone', 'bone', 'Moves when you chew and talk.', 'It is the largest bone of the face, and it holds your lower teeth.', { r: 2 }],
  teeth: ['Teeth', 'Teeth', 'food', 'Cut, tear, and grind food so it is easier to swallow.', 'The white coating, enamel, is the hardest material in your body. Teeth are not bones.', { r: 3, c: '#f5f1e4' }],
  'neck-bone': ['Hyoid bone', 'Hyoid', 'bone', 'Holds up your tongue so you can swallow and talk.', 'It does not touch any other bone. Muscles and ligaments hold it in place.', { r: 3 }],
  spine: ['Backbone (vertebrae)', 'Backbone', 'bone', 'Holds you upright and protects your spinal cord.', 'It is a stack of small bones, so you can bend and twist.', { r: 1, b: 1 }],
  disc: ['Spinal discs', 'Discs', 'bone', 'Cushion the bones of your back.', 'They squeeze a little during the day. Most people are slightly taller in the morning.', { r: 3, b: 1, c: '#a9c3cf' }],
  sacrum: ['Sacrum and tailbone', 'Sacrum', 'bone', 'Joins your backbone to your hips.', 'The sacrum starts as five separate bones that join together as you grow up.', { r: 3, b: 1 }],
  ribs: ['Ribs', 'Ribs', 'bone', 'Make a cage around your heart and lungs and move when you breathe.', 'Most people have 12 pairs. Men and women have the same number.', { r: 1 }],
  'rib-cartilage': ['Rib cartilage', 'Rib cartilage', 'bone', 'Connects most ribs to the breastbone with bendable material.', 'Because it bends, your chest can grow bigger when you breathe in.', { r: 3, c: '#b9cdd2' }],
  breastbone: ['Breastbone (sternum)', 'Breastbone', 'bone', 'Protects the heart and holds the front of the rib cage together.', 'You can feel it in the middle of your chest.', { r: 2 }],
  collarbone: ['Collarbone (clavicle)', 'Collarbone', 'bone', 'Holds your shoulder out to the side.', 'It is the only long bone in your body that lies nearly flat, side to side.', { r: 2 }],
  'shoulder-blade': ['Shoulder blade (scapula)', 'Shoulder blade', 'bone', 'Gives your arm a place to attach and helps it swing in almost every direction.', 'It is held on mostly by muscles, so it slides over your ribs.', { r: 1, b: 1 }],
  'upper-arm': ['Upper arm bone (humerus)', 'Humerus', 'bone', 'Connects your shoulder to your elbow.', 'The "funny bone" tingle is really a nerve that runs behind this bone at the elbow.', { r: 1 }],
  radius: ['Radius', 'Radius', 'bone', 'The forearm bone on your thumb side. It turns when you turn your hand over.', 'When you turn your palm down, the radius crosses over the ulna.', { r: 2 }],
  ulna: ['Ulna', 'Ulna', 'bone', 'The forearm bone on your little-finger side. It makes the point of your elbow.', 'It works like the hinge on a door.', { r: 2 }],
  wrist: ['Wrist bones (carpals)', 'Wrist bones', 'bone', 'Let your hand bend and tilt.', 'There are eight small bones in each wrist.', { r: 3 }],
  hand: ['Hand and finger bones', 'Hand bones', 'bone', 'Let you grip, point, write, and type.', 'Each hand has 27 bones, counting the wrist. Your two hands hold about a quarter of all your bones.', { r: 2 }],
  hip: ['Hip bones (pelvis)', 'Hip bone', 'bone', 'Hold up your upper body and connect it to your legs.', 'The round sockets hold the tops of your thigh bones.', { r: 1 }],
  thigh: ['Thigh bone (femur)', 'Femur', 'bone', 'Holds up your weight when you stand, walk, and jump.', 'It is the longest and strongest bone in the body.', { r: 1 }],
  kneecap: ['Kneecap (patella)', 'Kneecap', 'bone', 'Protects the front of the knee and helps your thigh muscles straighten your leg.', 'It sits inside a tendon, so it slides when you bend your knee.', { r: 2 }],
  shin: ['Shinbone (tibia)', 'Shinbone', 'bone', 'Carries most of the weight in your lower leg.', 'You can feel its front edge just under the skin.', { r: 1 }],
  fibula: ['Fibula', 'Fibula', 'bone', 'A thin bone beside the shinbone. It gives muscles a place to attach and steadies the ankle.', 'The bump on the outside of your ankle is the end of this bone.', { r: 2 }],
  ankle: ['Ankle and heel bones (tarsals)', 'Heel and ankle', 'bone', 'Carry your weight from your leg to the ground.', 'The heel bone is the largest bone in the foot.', { r: 3 }],
  foot: ['Foot and toe bones', 'Foot bones', 'bone', 'Make a springy arch that helps you balance and push off.', 'Each foot has 26 bones, counting the ankle and heel.', { r: 2 }],
  // muscles
  biceps: ['Biceps', 'Biceps', 'muscle', 'Bends your elbow and helps turn your palm up.', 'When the biceps pulls, the triceps relaxes. They are partners.', { r: 1 }],
  triceps: ['Triceps', 'Triceps', 'muscle', 'Straightens your elbow.', 'You use it for push-ups.', { r: 1, b: 1 }],
  deltoid: ['Shoulder muscle (deltoid)', 'Deltoid', 'muscle', 'Lifts your arm out to the side.', 'It wraps the shoulder like a cap.', { r: 1 }],
  chest: ['Chest muscles (pectorals)', 'Pectorals', 'muscle', 'Pull your arms in toward the front of your body.', 'You use them to hug or to throw a ball.', { r: 1 }],
  abs: ['Belly muscle (rectus abdominis)', 'Abdominals', 'muscle', 'Bends your body forward and helps you sit up.', 'It is one long pair of muscles crossed by bands. The bands make the "six-pack" look.', { r: 1 }],
  sides: ['Side muscles (obliques)', 'Obliques', 'muscle', 'Twist and bend your body.', 'The layers run in different directions, a little like plywood.', { r: 2 }],
  trapezius: ['Trapezius', 'Trapezius', 'muscle', 'Lifts and pulls back your shoulders.', 'You use it to shrug.', { r: 1, b: 1 }],
  lats: ['Wide back muscles (latissimus dorsi)', 'Lats', 'muscle', 'Pull your arms down and back.', 'Swimmers and climbers depend on them.', { r: 1, b: 1 }],
  shoulder: ['Deep shoulder muscles', 'Deep shoulder', 'muscle', 'Hold the ball of your arm bone in its shallow socket and steady the shoulder blade.', 'Four of them are called the rotator cuff.', { r: 3, b: 1 }],
  forearm: ['Forearm muscles', 'Forearm muscles', 'muscle', 'Move your wrist and most of your finger motion.', 'Wiggle your fingers and watch your forearm. Long tendons work like puppet strings.', { r: 1 }],
  'hand-m': ['Hand muscles', 'Hand muscles', 'muscle', 'Make small, careful movements, like writing.', 'Special muscles at the base of the thumb let it touch your other fingers.', { r: 3 }],
  glutes: ['Buttock muscles (gluteals)', 'Gluteals', 'muscle', 'Straighten your hips when you stand up, climb stairs, or run.', 'The biggest one, the gluteus maximus, is the largest muscle in the body.', { r: 1, b: 1 }],
  'hip-m': ['Hip muscles', 'Hip muscles', 'muscle', 'Lift and turn your thigh.', 'One of them connects your lower backbone to your thigh bone.', { r: 3 }],
  quads: ['Front thigh muscles (quadriceps)', 'Quadriceps', 'muscle', 'Straighten your knee.', '"Quad" means four. Four muscles join at the kneecap.', { r: 1 }],
  'thigh-m': ['Inner thigh muscles', 'Inner thigh', 'muscle', 'Pull your legs together and help you balance.', 'The sartorius, a long strap across the thigh, is the longest muscle in the body.', { r: 2 }],
  hamstrings: ['Hamstrings', 'Hamstrings', 'muscle', 'Bend your knee and pull your leg back.', 'You can feel their tendons behind your knee.', { r: 1, b: 1 }],
  calf: ['Calf muscles', 'Calf', 'muscle', 'Lift your heel so you can walk, run, and stand on tiptoe.', 'They join the heel through the Achilles tendon, the thickest tendon in the body.', { r: 1, b: 1 }],
  'shin-m': ['Shin muscles', 'Shin muscles', 'muscle', 'Lift your toes and steady your foot.', 'They keep your toes from dragging when you walk.', { r: 1 }],
  'foot-m': ['Foot muscles', 'Foot muscles', 'muscle', 'Hold up your arch and move your toes.', 'They work the whole time you stand.', { r: 3 }],
  'neck-m': ['Neck muscles', 'Neck muscles', 'muscle', 'Hold up and turn your head, and help you swallow.', 'An adult head weighs about 10 to 11 pounds.', { r: 2 }],
  'back-m': ['Deep back muscles', 'Deep back', 'muscle', 'Keep you standing straight.', 'They work all day, even when you sit.', { r: 3, b: 1 }],
  'rib-m': ['Rib muscles (intercostals)', 'Rib muscles', 'muscle', 'Lift your ribs so your chest can grow when you breathe in.', 'They fill the spaces between the ribs.', { r: 3 }],
  diaphragm: ['Diaphragm', 'Diaphragm', 'muscle', 'Pulls down to draw air into your lungs.', 'This dome-shaped muscle does most of the work of quiet breathing. Hiccups are when it jerks.', { r: 2 }],
  // nervous
  brain: ['Brain', 'Brain', 'nerve', 'Thinks, remembers, feels, and controls your body.', 'An adult brain weighs about 3 pounds and uses about one-fifth of the body’s energy at rest.', { r: 1, c: '#d9a7a0' }],
  cerebellum: ['Cerebellum', 'Cerebellum', 'nerve', 'Helps you balance and move smoothly.', 'Its name means "little brain." You use it to ride a bike or catch a ball.', { r: 2, b: 1, c: '#c98a86' }],
  brainstem: ['Brainstem', 'Brainstem', 'nerve', 'Runs your breathing and heartbeat without you thinking about it.', 'It joins the brain to the spinal cord, and it keeps working while you sleep.', { r: 2, c: '#e8c08d' }],
  'spinal-cord': ['Spinal cord', 'Spinal cord', 'nerve', 'Carries messages between your brain and your body.', 'It is about as wide as your little finger and runs inside the backbone.', { r: 1, b: 1, c: '#ffd766' }],
  'arm-nerves': ['Arm and hand nerves', 'Arm nerves', 'nerve', 'Carry touch from your skin and tell your arm and hand to move.', 'One runs right behind your elbow. Bump it and you feel a "funny bone" tingle.', { r: 1, c: '#ffd766' }],
  'leg-nerves': ['Leg and foot nerves', 'Leg nerves', 'nerve', 'Tell your legs to move and let your feet feel the ground.', 'The sciatic nerve is the thickest nerve in the body, about as wide as your finger.', { r: 1, c: '#ffd766' }],
  'rib-nerves': ['Rib nerves', 'Rib nerves', 'nerve', 'Help your chest move when you breathe and let you feel your sides.', 'One runs under every rib on each side.', { r: 2, c: '#ffd766' }],
  vagus: ['Vagus nerve', 'Vagus nerve', 'nerve', 'Helps your brain slow your heart and run your stomach.', 'Vagus means "wandering." It wanders from your brain all the way down to your belly.', { r: 2, c: '#ffb84d' }],
  eyes: ['Eyes', 'Eyes', 'nerve', 'Take in light and send signals to your brain.', 'Your brain turns the signals into what you see.', { r: 2, c: '#f3f3ee' }],
  optic: ['Optic nerves', 'Optic nerves', 'nerve', 'Carry signals from your eyes to your brain.', 'The two nerves meet and partly cross behind your eyes.', { r: 3, c: '#ffd766' }],
  ears: ['Ears', 'Ears', 'nerve', 'Catch sound, and help you keep your balance.', 'The part you see is a funnel. The part that hears is deep inside your head.', { r: 2, c: '#d8a88c' }],
  // breathing
  lungs: ['Lungs', 'Lungs', 'breath', 'Move oxygen from the air into your blood and take carbon dioxide out.', 'They hold more than 100 million tiny air sacs. The left lung is a little smaller to leave room for the heart.', { r: 1, c: '#d99a98' }],
  airways: ['Windpipe and airways', 'Windpipe', 'breath', 'Carry air to and from your lungs.', 'Inside the lungs the tubes branch again and again, like an upside-down tree.', { r: 2, c: '#cfd6c4' }],
  'voice-box': ['Voice box (larynx)', 'Voice box', 'breath', 'Makes sound when air passes the vocal folds.', 'A flap called the epiglottis covers it when you swallow, so food does not go into your windpipe.', { r: 2, c: '#c3d3cf' }],
  // digestion
  tongue: ['Tongue', 'Tongue', 'food', 'Tastes food and pushes it back so you can swallow.', 'It is made of several muscles, so it can move in almost any direction.', { r: 2, c: '#cf6a6a' }],
  spit: ['Saliva glands', 'Saliva glands', 'food', 'Make spit, called saliva. It wets food and starts to break it down.', 'Your mouth makes about a quart or more every day.', { r: 3, c: '#e6b68f' }],
  'food-tube': ['Esophagus', 'Esophagus', 'food', 'Squeezes food down to your stomach.', 'It pushes food along in waves, so you could swallow even upside down.', { r: 2, c: '#d08d7a' }],
  stomach: ['Stomach', 'Stomach', 'food', 'Mixes food with acid and juices until it is a thick soup.', 'A coat of mucus protects the stomach from its own acid.', { r: 1, c: '#d98774' }],
  liver: ['Liver', 'Liver', 'food', 'Makes bile to help digest fat, stores energy, and cleans the blood.', 'It does hundreds of jobs. It is the largest organ inside the body.', { r: 1, c: '#8c3a2f' }],
  gallbladder: ['Gallbladder', 'Gallbladder', 'food', 'Stores bile from the liver and squeezes it out when you eat.', 'It is a small bag tucked under the liver.', { r: 3, c: '#6f9a54' }],
  pancreas: ['Pancreas', 'Pancreas', 'food', 'Makes juices that digest food, and insulin, which helps your body use sugar.', 'It lies behind the stomach.', { r: 2, c: '#e0b27a' }],
  'small-intestine': ['Small intestine', 'Small intestine', 'food', 'Finishes digesting food and moves the nutrients into your blood.', 'It is called small because it is narrow. In a living adult it is about 10 feet long.', { r: 1, c: '#e0a08a' }],
  'large-intestine': ['Large intestine', 'Large intestine', 'food', 'Takes water out of what is left and packs up the waste.', 'It is about 5 feet long. Helpful bacteria live here.', { r: 1, c: '#c67f6b' }],
  appendix: ['Appendix', 'Appendix', 'food', 'A small tube with defense cells. It may also store helpful bacteria.', 'It is about as long as your finger.', { r: 3, c: '#d98f86' }],
  // cleaning
  kidneys: ['Kidneys', 'Kidneys', 'urine', 'Filter your blood and make urine from the extra water and waste.', 'Each one is about the size of a fist.', { r: 1, b: 1, c: '#93453b' }],
  ureters: ['Ureters', 'Ureters', 'urine', 'Carry urine from the kidneys to the bladder.', 'They are thin tubes about 10 to 12 inches long.', { r: 3, b: 1, c: '#e3c07b' }],
  bladder: ['Bladder', 'Bladder', 'urine', 'Holds urine until you are ready to go.', 'It stretches like a balloon and tells your brain when it is filling up.', { r: 2, c: '#d8a86a' }],
  // glands
  hypothalamus: ['Hypothalamus', 'Hypothalamus', 'gland', 'Keeps your body in balance. It helps control hunger, thirst, and temperature.', 'It is only about the size of an almond.', { r: 2, c: '#8fd0ff' }],
  pituitary: ['Pituitary gland', 'Pituitary', 'gland', 'Makes growth hormone and sends orders to other glands.', 'It is about the size of a pea and hangs just under your brain.', { r: 1, c: '#ff9ecb' }],
  pineal: ['Pineal gland', 'Pineal gland', 'gland', 'Makes a hormone that helps you get sleepy at night.', 'It is about as big as a grain of rice.', { r: 2, b: 1, c: '#b7a4ff' }],
  thyroid: ['Thyroid gland', 'Thyroid', 'gland', 'Sets how fast your body uses energy.', 'It is shaped like a butterfly and wraps around your windpipe.', { r: 1, c: '#d98cff' }],
  adrenals: ['Adrenal glands', 'Adrenal glands', 'gland', 'Make adrenaline, which gets you ready to move fast.', 'They sit on top of the kidneys like little hats.', { r: 1, b: 1, c: '#dfb35e' }],
  islets: ['Pancreas (hormone part)', 'Pancreas', 'gland', 'Makes insulin, which moves sugar from your blood into your cells.', 'The pancreas has two jobs. It also makes juices that digest food.', { r: 1, c: '#c79bff' }],
  // defense
  'lymph-nodes': ['Lymph nodes', 'Lymph nodes', 'guard', 'Small filters that trap germs so white blood cells can fight them.', 'You have hundreds. The ones in your neck can swell when you are sick.', { r: 1, c: '#9df0a2' }],
  'lymph-vessels': ['Lymph vessels', 'Lymph vessels', 'guard', 'Collect extra fluid and carry it back to your blood.', 'They have no heart to pump them. Your moving muscles squeeze the fluid along.', { r: 1, c: '#5fbf74' }],
  spleen: ['Spleen', 'Spleen', 'guard', 'Filters old red blood cells and helps fight germs.', 'It sits on your left side, behind the stomach.', { r: 1, b: 1, c: '#8f4a63' }],
  thymus: ['Thymus', 'Thymus', 'guard', 'Trains white blood cells to fight germs.', 'It is biggest when you are young and shrinks as you get older.', { r: 1, c: '#d8b79a' }],
  tonsils: ['Tonsils', 'Tonsils', 'guard', 'Help catch germs that come in through your mouth and nose.', 'They are at the back of your throat, one on each side.', { r: 2, c: '#f0938c' }],
  // skin
  skin: ['Skin', 'Skin', 'skin', 'Keeps germs out and water in, and helps you stay the right temperature.', 'It is the largest organ of all. The outside layer replaces itself about once a month.', { r: 1, c: '#c99a7c' }],
  // blood
  ventricles: ['Heart (ventricles)', 'Heart', 'blood', 'The two strong lower chambers pump blood to your lungs and to the rest of your body.', 'Your heart is about the size of your fist and beats about 100,000 times a day.', { r: 1, c: '#a8322b', heart: 1 }],
  'left-atrium': ['Left atrium', 'Left atrium', 'blood', 'Collects oxygen-rich blood coming back from the lungs.', 'It is at the back of the heart.', { r: 3, b: 1, c: '#b8473d', heart: 1 }],
  'right-atrium': ['Right atrium', 'Right atrium', 'blood', 'Collects oxygen-poor blood coming back from the body.', 'A natural pacemaker in its wall starts each heartbeat.', { r: 3, c: '#a24a4a', heart: 1 }],
  'heart-arteries': ['Heart’s own arteries (coronary)', 'Coronary arteries', 'blood', 'Bring oxygen to the heart muscle itself.', 'The heart cannot use the blood it pumps through its chambers. It needs its own supply.', { r: 3, c: '#e0574a', heart: 1 }],
  'heart-veins': ['Heart’s own veins', 'Heart veins', 'blood', 'Carry used blood away from the heart muscle.', 'They empty back into the right atrium.', { r: 3, b: 1, c: '#4a62a8', heart: 1 }],
  aorta: ['Aorta', 'Aorta', 'blood', 'Carries oxygen-rich blood from the heart to the whole body.', 'It is the largest artery, about as wide as a garden hose.', { r: 1, c: '#cf3a33' }],
  'upper-vein': ['Superior vena cava', 'Superior vena cava', 'blood', 'Brings blood back from your head and arms.', '"Superior" means upper.', { r: 2, c: '#3f5da8' }],
  'lower-vein': ['Inferior vena cava', 'Inferior vena cava', 'blood', 'Brings blood back from your legs and belly.', 'It is the widest vein in the body.', { r: 2, c: '#3f5da8' }],
  'lung-artery': ['Pulmonary arteries', 'Pulmonary arteries', 'blood', 'Carry oxygen-poor blood from the heart to the lungs.', 'Arteries carry blood away from the heart. These carry oxygen-poor blood, so they are colored blue here.', { r: 3, c: '#4a66b4' }],
  'lung-veins': ['Pulmonary veins', 'Pulmonary veins', 'blood', 'Bring oxygen-rich blood from the lungs back to the heart.', 'They are the only large veins that carry oxygen-rich blood in a child or adult.', { r: 3, b: 1, c: '#cf3a33' }],
  arteries: ['Arteries', 'Arteries', 'blood', 'Carry blood away from the heart.', 'Their walls are thick and stretchy. The push you feel at your wrist is your pulse.', { r: 2, c: '#cf3a33' }],
  veins: ['Veins', 'Veins', 'blood', 'Carry blood back to the heart.', 'Many have one-way valves. Blood is never really blue. In oxygen-poor blood it is dark red.', { r: 2, c: '#3f5da8' }]
};
export const PARTS = Object.fromEntries(Object.entries(P).map(([id, [name, short, sys, what, fact, o = {}]]) => [id, { id, name, short, sys, what, fact, rank: o.r || 3, back: !!o.b, heart: !!o.heart, layer: id === 'teeth' ? 'bones' : SYSTEMS[sys][2], color: o.c || (sys === 'bone' ? B : M) }]));
export const FINDER = ['skull', 'brain', 'ventricles', 'lungs', 'liver', 'stomach', 'small-intestine', 'large-intestine', 'ribs', 'thigh', 'kneecap', 'upper-arm', 'spine', 'shin', 'hip', 'kidneys', 'jaw', 'collarbone'];
export const TOUR = [['skull', 'Your skull is a hard case for your brain.'], ['brain', 'Your brain sends and gets messages all day and all night.'], ['lungs', 'Your lungs bring in oxygen from the air.'], ['ventricles', 'Your heart pumps blood to every part of you.'], ['stomach', 'Your stomach mixes food into a thick soup.'], ['small-intestine', 'Your small intestine moves food’s nutrients into your blood.'], ['kidneys', 'Your kidneys clean your blood.'], ['thigh', 'Your thigh bone is the longest bone you have.']];

// "Watch it work": short shows. Each step is [part to look at, words, dots start, dots end]. Dots are 0..1 along the path.
export const WATCH = {
  nerve: { color: '#fff2a8', path: 'nerve', steps: [['arm-nerves', 'You touch an ice cube. Nerves in your finger feel the cold.', 0, .12, 'hand'], ['arm-nerves', 'The message races up your arm. The fastest nerve messages go over 200 miles an hour!', .08, .8], ['spinal-cord', 'It turns up the spinal cord, like a car getting on the highway.', .72, .94, 'neck'], ['brain', 'Your brain says, "That is cold!" All of this takes less time than a blink.', .85, 1], ['arm-nerves', 'Your brain sends a message back down: "Let go!"', 1, 0]] },
  breath: { color: '#bff4ff', path: ['voice-box', 'airways', 'lungs'], breathe: 1, steps: [['voice-box', 'You breathe in. Air goes past your voice box.', 0, .4], ['airways', 'It goes down your windpipe and into smaller and smaller tubes.', .2, .8], ['lungs', 'Your lungs fill. Oxygen moves into your blood.', .5, 1], ['lungs', 'You breathe out. Carbon dioxide leaves your body.', 1, 0]] },
  food: { color: '#ffd9a0', path: ['tongue', 'food-tube', 'stomach', 'small-intestine', 'large-intestine'], steps: [['tongue', 'You chew a bite of apple. Your tongue pushes it back.', 0, .1], ['food-tube', 'The esophagus squeezes it down. This takes just a few seconds.', .02, .4], ['stomach', 'Your stomach mixes it with acid for a few hours.', .36, .52], ['small-intestine', 'In the small intestine, the good parts move into your blood.', .5, .78], ['large-intestine', 'The large intestine takes back water and packs up what is left.', .76, 1]] },
  urine: { color: '#ffe58a', path: ['kidneys', 'ureters', 'bladder'], steps: [['kidneys', 'Blood flows into your kidneys. They take out waste and extra water.', 0, .2], ['ureters', 'The urine moves down two thin tubes.', .1, .85], ['bladder', 'It waits in your bladder until you are ready to go.', .7, 1]] },
  gland: { color: '#f3c8ff', path: ['hypothalamus', 'pituitary', 'thyroid', 'adrenals'], steps: [['hypothalamus', 'You hear a loud bang! Your hypothalamus sounds the alarm.', 0, .2], ['pituitary', 'The pituitary gland sends a chemical message into your blood.', .04, .5], ['adrenals', 'Your adrenal glands get the message and make more hormones.', .3, 1], ['adrenals', 'Now your heart beats faster and your muscles are ready to run.', .9, 1]] },
  guard: { color: '#caffce', path: ['leg', 'belly', 'chest'], steps: [['lymph-vessels', 'Extra fluid leaks out of your blood vessels. Lymph vessels pick it up.', 0, .5], ['lymph-nodes', 'The fluid goes through lymph nodes. They catch germs.', .3, .8], ['spleen', 'Your spleen checks your blood for germs, too.', .5, .75], ['thymus', 'The clean fluid goes back into your blood near your heart.', .7, 1]] }
};
