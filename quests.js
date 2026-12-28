// Every quest, grouped by weekday so each day has its own landmark on the island.
// To add one, put it at the END of its day's list. Saved weeks point at quests by position.
// [quest, hint, easy version you can do from a chair, hints for where you live (optional)]
// The quest itself is the same for everyone, wherever they are, so a crew can compare.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// What the app asks at the start: key, name
export const PLACES = [['city', 'In a city'], ['suburb', 'In the suburbs'], ['campus', 'On a campus'], ['country', 'Small town or countryside'], ['home', 'Mostly at home']];
const LIST = [
  [ // Monday: creatures
    ['Hire an animal. Give it a job title', 'Real, stuffed or drawn. They can all be hired.', 'Draw one on your hand and hire that.', { city: 'Pigeons are always looking for work.', campus: 'Campus squirrels have the experience.', country: 'A cow would make a great manager.', suburb: 'Somebody’s dog is ready for a promotion.' }],
    ['Pose as the animal you’d be', 'Or get a friend to. Say why in the caption.', 'Just do the face.'],
    ['Shoot something tiny like it’s the final boss', 'Get the camera down low and point up.', 'A crumb on your desk will do.'],
    ['Turn your hand into a creature with a backstory', 'Pen, a sock, two bottle caps for eyes. Backstory goes in the caption.', 'Two dots and a mouth on your fist.'],
    ['Film something boring like a nature documentary', 'A roommate, a kettle, a parked car. Ask people first.', 'Your own feet, in their natural habitat.'],
    ['Introduce the plant you’d trust with a secret', 'No plants around? A vegetable has heard worse.', 'Draw the plant. It still counts.', { city: 'Street trees know everything.', country: 'You have too many to choose from.' }],
    ['Copy an animal’s pose exactly', 'Name the animal in the caption so people can judge.', 'Sit like a cat for one photo.'],
    ['Find something with an attitude problem', 'A bird, a printer, a chair that wobbles.', 'Whatever annoyed you last. It’s nearby.', { city: 'A pigeon will do this for free.', campus: 'Try a goose, or a library printer.', country: 'Any goat.', suburb: 'Every street has one cat.' }],
    ['Build a creature out of laundry', 'Clean or not is your business.', 'One sock, two eyes.'],
    ['Take a prom photo with an object', 'Lamp, tree, vending machine. Commit to the pose.', 'Your water bottle has been waiting to be asked.'],
    ['Find the loneliest thing near you and name it', 'One sock. The last chip. That chair.', 'Check your bag or your drawer.'],
    ['Take a group photo where you’re the only human', 'Mugs, statues and shampoo bottles make great friends.', 'You and three pens.']
  ],
  [ // Tuesday: build something
    ['Stack the tallest tower you can off one table', 'Only what’s already on the table. It has to stand for the photo.', 'Three things is a tower.'],
    ['Build a tiny house for something homeless', 'Your keys, a grape, an AirPod. One room is fine.', 'A folded piece of paper is a roof.'],
    ['Spell a word without writing it', 'Pens, noodles, shoes, whatever bends.', 'Two letters. Make them count.'],
    ['Rebuild a famous landmark from what’s in reach', 'Nobody expects it to be good. They have to be able to guess it.', 'Two pens leaning together is the Eiffel Tower.'],
    ['Make a trophy and give it to someone who earned it', 'Say what they won it for. You can win it.', 'Any cup, held up high.'],
    ['Build yourself a throne and sit on it', 'Pillows, boxes, a stack of books you never opened.', 'Your normal chair, but sit like you own land.'],
    ['Balance something that shouldn’t balance', 'Nothing breakable, nothing over your head.', 'A pen on one finger.'],
    ['Open the world’s worst museum exhibit', 'One object, one label, zero value.', 'Put a sticky note next to something and step back.'],
    ['Make trash look like it costs $400', 'Clean background, good light, tiny price tag.', 'One wrapper on a white page.'],
    ['Set a trap for a friend with perfect bait', 'A box, a stick, and the one thing they can’t resist.', 'Just the bait, on a plate, looking suspicious.'],
    ['Make something useless look very high tech', 'Cables help. So does a serious face.', 'Plug nothing into something.'],
    ['Line up things from worst to best', 'Don’t explain the ranking.', 'Three things. Still no explanation.']
  ],
  [ // Wednesday: places
    ['Find a face in something that isn’t alive', 'Outlets, cars, buildings and backpacks are full of them.', 'Look at the nearest outlet.', { city: 'Look up at the buildings. They’re all staring.', country: 'Barns, tractors and tree bark.' }],
    ['Find the most suspicious door around', 'Tell us what’s behind it.', 'Closets and cabinets have doors.', { city: 'Alleys are full of them.', campus: 'Every old building has one nobody uses.', country: 'Sheds count double.' }],
    ['Write a rental listing for a terrible spot', 'Photo of a stairwell, $1,900 a month, no pets.', 'Under your desk. Cozy, one bath nearby.'],
    ['Find a sign that sounds like a threat', 'Crop it until it does.', 'Labels count. Read the shampoo.', { city: 'Parking signs were born for this.', country: 'Farm gates say what they mean.', campus: 'Lab doors. So many lab doors.' }],
    ['Make a normal room look haunted', 'Lights off, flashlight low, one thing slightly wrong.', 'Shine your phone up from under your chin.'],
    ['Find the worst seat around and sit in it', 'Look comfortable.', 'Sit on the edge of anything.', { campus: 'Lecture halls have a back corner for this.', country: 'A stump. A fence. A bucket.' }],
    ['Take an album cover from 1997', 'Nobody looks at the camera. Album title in the caption.', 'Lean on a wall and look away.'],
    ['Find two things that are clearly in an argument', 'Two chairs. Two cars. Tell us who started it.', 'Two shoes, not speaking.'],
    ['Find the oldest thing near you', 'Buildings, coins, trees, the milk.', 'Check the dates on the coins you have.', { city: 'Buildings often have the year on them.', country: 'That tree has seen things.', suburb: 'Look at the back of the garage.' }],
    ['Find a hiding spot and prove you fit', 'Leave exactly one clue showing.', 'A blanket is a hiding spot.'],
    ['Stand exactly where the villain would stand', 'Top of the stairs works every time.', 'A doorway, arms crossed, light behind you.'],
    ['Find a view nobody else has bothered to look at', 'Look up, look under, look behind.', 'The view from under your bed.']
  ],
  [ // Thursday: disguises
    ['Put a hat on something that’s never worn one', 'If you don’t have a hat, a bowl is a hat.', 'A bottle cap on anything small.'],
    ['Dress as someone in the crew. We’ll guess who', 'One dead giveaway is enough. Solo? Pick anyone famous.', 'Just copy their face.'],
    ['Wear one thing completely wrong and act normal', 'Pants as a scarf. Say nothing about it.', 'Sunglasses on the back of your head.'],
    ['Hide in plain sight', 'We should need a second look to find you.', 'Hide something small in a messy photo instead.'],
    ['Dress for a job you’re not qualified for', 'Job title in the caption.', 'A towel over your arm makes you a waiter.'],
    ['Wear something that clearly isn’t yours', 'Borrow it first. The worse it fits, the better.', 'A lampshade, a bowl, a very big coat.'],
    ['Make an outfit for something that isn’t a person', 'Chairs have great shoulders.', 'A napkin is a cape.'],
    ['Recreate an old photo from your camera roll', 'Same pose, same face, whatever’s around for props.', 'Pick a selfie. You’re already halfway there.'],
    ['Look like you’re in the wrong season', 'Sunglasses in the snow. Parka in the kitchen.', 'Scarf indoors. Look cold.'],
    ['Turn a blanket into high fashion', 'Model face required.', 'A towel works too.'],
    ['Make a disguise out of paper', 'You have five minutes and no budget.', 'A paper mustache is a full disguise.'],
    ['Dress like the lead in a movie nobody saw', 'Movie title in the caption.', 'Collar up, serious look, done.']
  ],
  [ // Friday: food
    ['Eat a meal where nobody eats meals', 'Bathtub, stairwell, laundry room. A snack counts.', 'Under a table with one cracker.'],
    ['Plate a cheap snack like it’s $90', 'Three chips, big plate, one leaf.', 'One chip, dead center.'],
    ['Stage a crime scene where the victim is a snack', 'Ketchup is evidence.', 'One bite missing. Who did it?'],
    ['Invent a sandwich you’d still eat, and name it', 'Take one bite so we know you meant it.', 'Two crackers and anything is a sandwich.'],
    ['Make your drink look like it gives you powers', 'Shine a flashlight up through the glass.', 'Hold your water like it’s glowing.'],
    ['Eat something with the wrong utensil', 'Cereal with a fork. Soup with a whisk.', 'Eat chips with a spoon.'],
    ['Give your food a face before you eat it', 'Then tell us its name. Then eat it anyway.', 'Two bites for eyes, one for a mouth.'],
    ['Eat something that’s all one color', 'Beige is the easy way out.', 'Take the easy way out.'],
    ['Set a candlelit dinner for one snack', 'No candle? A flashlight under a cup.', 'Turn your phone light on and dim the room.'],
    ['Fake a fancy dish with cheap food', 'Name it in French.', 'Anything on a clean plate with a French name.'],
    ['Put three snacks on a podium. Defend it', 'Expect arguments on Sunday.', 'Snacks you can see count, even in a vending machine.'],
    ['Catch a face on the first bite', 'Yours counts. Something sour helps.', 'Act like it’s the best bite of your life.']
  ],
  [ // Saturday: outside, or as close as you can get
    ['Catch the sky showing off', 'Sunset’s easy. Weird clouds and streetlights count too.', 'Any window. The sky does the rest.', { city: 'Find the strip of sky between two buildings.', country: 'You have the big version. Use all of it.' }],
    ['Find the best stick and explain why it’s the best', 'You’ll know it when you see it.', 'Pens, spoons and chopsticks are sticks.', { city: 'Parks and street trees drop good ones.', country: 'Tough competition where you are.', campus: 'Under the big old trees.' }],
    ['Touch grass in the weirdest way you can', 'Grass, snow, moss or one leaf.', 'A houseplant or a piece of lettuce is close enough.', { city: 'The square around a street tree counts.' }],
    ['Get your shadow to do something you’d never do', 'Low sun or one lamp works best.', 'Hand shadows on a wall with your phone light.'],
    ['Find a reflection that looks like another world', 'Puddles, windows, the back of a spoon.', 'Use the back of a spoon.', { city: 'Glass buildings and car doors.', country: 'Any pond, trough or puddle.' }],
    ['Find a spot where nature is winning', 'Weeds through concrete. A tree eating a fence.', 'The thing growing in the back of the fridge.', { city: 'Look at the cracks in the sidewalk.', country: 'Find an old fence or shed.', campus: 'Behind the oldest building.' }],
    ['Go one turn past where you normally stop', 'Photo of the best thing you found. Stay somewhere safe.', 'Open a drawer or a closet you never open.', { city: 'One block is plenty.', country: 'The other end of the road or the field.', campus: 'A floor or hallway you’ve never been on.', suburb: 'That street you never walk down.' }],
    ['Leave a message that’ll be gone tomorrow', 'Snow, chalk, sand, leaves, a foggy window.', 'Breathe on a mirror and write fast.'],
    ['Find a heart that nobody drew', 'Leaves, rocks, puddles, potatoes.', 'Crumpled clothes and chips hide a lot of hearts.'],
    ['Photograph the farthest thing you can see', 'Guess how far in the caption.', 'Look out the nearest window. The moon counts.'],
    ['Make where you are look like another planet', 'Tilt the camera. Name the planet.', 'Get very close to a blanket or a sponge.'],
    ['Find the smallest detail nobody notices', 'Put something next to it for scale.', 'Look closely at your own sleeve.']
  ],
  [ // Sunday: main character
    ['Make your shoe look famous', 'Spotlight, red carpet, tiny barrier. Treat it like a star.', 'One phone light, one shoe.'],
    ['Take the photo they’d use in your documentary', 'Look out a window. Regret something.', 'Stare at the wall like you know something.'],
    ['Recreate a famous painting with stuff at home', 'Towels do most of the work.', 'The Mona Lisa is just sitting. You can sit.'],
    ['Look like you just won something', 'Don’t say what.', 'Arms up. Hold it for the photo.'],
    ['Make a chore look like an action movie', 'Dishes have never been this intense.', 'Throw one sock in slow motion.'],
    ['Take a photo that needs explaining. Don’t explain', 'The crew gets to guess on Sunday night.', 'Put one normal thing somewhere it shouldn’t be.'],
    ['Hold something normal like it’s priceless', 'Two hands. No sudden moves.', 'Whatever is closest to you right now.'],
    ['Fake a vacation from wherever you are', 'Name the place in the caption.', 'Sunglasses and a drink. You’re in Greece.'],
    ['Sum up your week in one object', 'No explanation longer than five words.', 'It’s probably already on your desk.'],
    ['Make a movie poster starring you', 'Title in the caption. Critics’ quotes welcome.', 'Just look past the camera, dramatically.'],
    ['Act out the last text you got', 'Skip anything private.', 'Only the face you made.'],
    ['Make it look like you can fly', 'One small jump on flat ground. Take lots of tries.', 'Make a shoe fly instead.']
  ]
];
export const PER_DAY = LIST[0].length;
export const quest = id => { const [d, n] = String(id).split('-').map(Number), ok = LIST[d]?.[n], [text, tip, easy, near = {}] = ok || LIST[0][0]; return { id: ok ? `${d}-${n}` : '0-0', text, tip, easy, near }; };
// Every crew gets the same quest on the same date, unless somebody spent a pick on that day
// A pick that starts with ~ is one somebody wrote themselves
export const OWN = 80;
const own = pick => { const text = pick.slice(1, 1 + OWN).trim(); return { id: '~' + text, text, tip: 'Somebody in your crew wrote this one.', easy: 'Do whatever version of it you can from where you are.', near: {} }; };
export const questFor = (weekNo, day, pick) => String(pick || '').startsWith('~') && String(pick).slice(1).trim() ? own(String(pick)) : quest(/^[0-6]-\d{1,2}$/.test(pick) && +pick[0] === day ? pick : `${day}-${((weekNo % PER_DAY) + PER_DAY) % PER_DAY}`);
export const choices = (weekNo, day) => [3, 6, 10].map(k => quest(`${day}-${(((weekNo + k) % PER_DAY) + PER_DAY) % PER_DAY}`));
