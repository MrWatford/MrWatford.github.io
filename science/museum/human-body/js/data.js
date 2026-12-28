// What each part is called and what it does. Written for ages 10 to 14. id: [name, short label, system, what it does, good to know, options]
// options: r = label rank (1 shows from far away), b = look from the back, c = colour
export const LAYERS = [['bones', 'Bones', ['bones']], ['muscles', 'Muscles', ['muscles']], ['organs', 'Organs', ['organs', 'lungs']], ['blood', 'Heart and blood vessels', ['heart', 'vessels']]];
export const SYSTEMS = { bone: ['Skeletal system', 'Bones hold you up, protect soft organs, and give muscles something to pull on.', 'bones'], muscle: ['Muscular system', 'Muscles pull. They never push. Most work in pairs.', 'muscles'], breath: ['Respiratory system', 'Brings in oxygen and carries out carbon dioxide.', 'organs'], food: ['Digestive system', 'Breaks food into tiny pieces your body can use.', 'organs'], nerve: ['Nervous system', 'Senses, thinks, and sends messages.', 'organs'], urine: ['Urinary system', 'Cleans the blood and makes urine.', 'organs'], blood: ['Circulatory system', 'The heart, blood vessels, and blood. It delivers oxygen and food to every living part.', 'blood'], guard: ['Glands and defense', 'Parts that send chemical signals or help fight germs.', 'organs'] };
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
  'spinal-cord': ['Spinal cord', 'Spinal cord', 'nerve', 'Carries messages between your brain and your body.', 'It is about as wide as your little finger and runs inside the backbone.', { r: 3, b: 1, c: '#efd999' }],
  eyes: ['Eyes', 'Eyes', 'nerve', 'Take in light and send signals to your brain.', 'Your brain turns the signals into what you see.', { r: 2, c: '#f3f3ee' }],
  // breathing
  lungs: ['Lungs', 'Lungs', 'breath', 'Move oxygen from the air into your blood and take carbon dioxide out.', 'They hold hundreds of millions of tiny air sacs. The left lung is a little smaller to leave room for the heart.', { r: 1, c: '#d99a98' }],
  airways: ['Windpipe and airways', 'Windpipe', 'breath', 'Carry air to and from your lungs.', 'Inside the lungs the tubes branch again and again, like an upside-down tree.', { r: 2, c: '#cfd6c4' }],
  'voice-box': ['Voice box (larynx)', 'Voice box', 'breath', 'Makes sound when air passes the vocal folds.', 'A flap called the epiglottis covers it when you swallow, so food does not go into your windpipe.', { r: 2, c: '#c3d3cf' }],
  // digestion
  'food-tube': ['Esophagus', 'Esophagus', 'food', 'Squeezes food down to your stomach.', 'It pushes food along in waves, so you could swallow even upside down.', { r: 2, c: '#d08d7a' }],
  stomach: ['Stomach', 'Stomach', 'food', 'Mixes food with acid and juices until it is a thick soup.', 'A coat of mucus protects the stomach from its own acid.', { r: 1, c: '#d98774' }],
  liver: ['Liver', 'Liver', 'food', 'Makes bile to help digest fat, stores energy, and cleans the blood.', 'It does hundreds of jobs. It is the largest organ inside the body.', { r: 1, c: '#8c3a2f' }],
  gallbladder: ['Gallbladder', 'Gallbladder', 'food', 'Stores bile from the liver and squeezes it out when you eat.', 'It is a small bag tucked under the liver.', { r: 3, c: '#6f9a54' }],
  pancreas: ['Pancreas', 'Pancreas', 'food', 'Makes juices that digest food, and insulin, which helps your body use sugar.', 'It lies behind the stomach.', { r: 2, c: '#e0b27a' }],
  'small-intestine': ['Small intestine', 'Small intestine', 'food', 'Finishes digesting food and moves the nutrients into your blood.', 'It is called small because it is narrow. In an adult it is about 20 feet long.', { r: 1, c: '#e0a08a' }],
  'large-intestine': ['Large intestine', 'Large intestine', 'food', 'Takes water out of what is left and packs up the waste.', 'It is about 5 feet long. Helpful bacteria live here.', { r: 1, c: '#c67f6b' }],
  // cleaning
  kidneys: ['Kidneys', 'Kidneys', 'urine', 'Filter your blood and make urine from the extra water and waste.', 'Each one is about the size of a fist.', { r: 1, b: 1, c: '#93453b' }],
  ureters: ['Ureters', 'Ureters', 'urine', 'Carry urine from the kidneys to the bladder.', 'They are thin tubes about 10 to 12 inches long.', { r: 3, b: 1, c: '#e3c07b' }],
  bladder: ['Bladder', 'Bladder', 'urine', 'Holds urine until you are ready to go.', 'It stretches like a balloon and tells your brain when it is filling up.', { r: 2, c: '#d8a86a' }],
  // glands and defence
  spleen: ['Spleen', 'Spleen', 'guard', 'Filters old red blood cells and helps fight germs.', 'It sits on your left side, behind the stomach.', { r: 2, b: 1, c: '#7d3345' }],
  adrenals: ['Adrenal glands', 'Adrenal glands', 'guard', 'Make adrenaline, which gets you ready to move fast.', 'They sit on top of the kidneys like little hats.', { r: 3, b: 1, c: '#dfb35e' }],
  thymus: ['Thymus', 'Thymus', 'guard', 'Trains white blood cells to fight germs.', 'It is biggest when you are young and shrinks as you get older.', { r: 3, c: '#d8b79a' }],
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
