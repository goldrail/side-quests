// Every quest, grouped by weekday so each day has its own landmark on the island.
// To add one, put it at the END of its day's list. Saved weeks point at quests by position.
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LIST = [
  [ // Monday: creatures
    ['Hire an animal. Give it a job title', 'Squirrels, pigeons and stuffed animals can all be hired.'],
    ['Get a friend to pose as the animal they’d be', 'Let them pick. The pick is half the fun.'],
    ['Shoot something tiny like it’s the final boss', 'Get the camera on the floor and point up.'],
    ['Turn your hand into a creature with a backstory', 'Pen, a sock, two bottle caps for eyes. Backstory goes in the caption.'],
    ['Film-star your friend like a nature documentary', 'Ask first, then have them act like you’re not there.'],
    ['Introduce the plant you’d trust with a secret', 'No plants around? A tree outside has heard worse.'],
    ['Copy an animal’s pose exactly', 'Name the animal in the caption so people can judge.'],
    ['Find a bird with an attitude problem', 'No birds? Any animal that clearly doesn’t respect you.'],
    ['Build a creature out of laundry', 'Clean or not is your business.'],
    ['Take a prom photo with an object', 'Lamp, tree, vending machine. Commit to the pose.'],
    ['Find the loneliest thing in the room and name it', 'One sock. The last chip. That chair.'],
    ['Take a group photo where you’re the only human', 'Mugs, statues and shampoo bottles make great friends.']
  ],
  [ // Tuesday: build something
    ['Stack the tallest tower you can off one table', 'Only what’s already on the table. It has to stand for the photo.'],
    ['Build a tiny house for something homeless', 'Your keys, a grape, an AirPod. One room is fine.'],
    ['Spell a word without writing it', 'Pens, noodles, shoes, people lying on the floor.'],
    ['Rebuild a famous landmark from what’s in reach', 'Nobody expects it to be good. They have to be able to guess it.'],
    ['Make a trophy and give it to someone who earned it', 'Say what they won it for.'],
    ['Build yourself a throne and sit on it', 'Pillows, boxes, a stack of textbooks you never opened.'],
    ['Balance something that shouldn’t balance', 'Nothing breakable, nothing over your head.'],
    ['Open the world’s worst museum exhibit', 'One object, one label, zero value.'],
    ['Make trash look like it costs $400', 'Clean background, good light, tiny price tag.'],
    ['Set a trap for a friend with perfect bait', 'A box, a stick, and the one thing they can’t resist.'],
    ['Make something useless look very high tech', 'Cables help. So does a serious face.'],
    ['Line up ten things from worst to best', 'Don’t explain the ranking.']
  ],
  [ // Wednesday: places
    ['Find a face in something that isn’t alive', 'Outlets, cars, buildings and backpacks are full of them.'],
    ['Find the most suspicious door on your route', 'Tell us what’s behind it.'],
    ['Write a rental listing for a terrible spot', 'Photo of a stairwell, $1,900 a month, no pets.'],
    ['Find a sign that sounds like a threat', 'Crop it until it does.'],
    ['Make a normal room look haunted', 'Lights off, flashlight low, one thing slightly wrong.'],
    ['Find the worst seat in the building and sit in it', 'Look comfortable.'],
    ['Take an album cover from 1997', 'Nobody looks at the camera. Album title in the caption.'],
    ['Find two things that are clearly in an argument', 'Two chairs. Two cars. Tell us who started it.'],
    ['Find something older than everyone in the crew', 'Buildings, coins, trees, the milk.'],
    ['Find a hiding spot and prove you fit', 'Leave exactly one clue showing.'],
    ['Stand exactly where the villain would stand', 'Top of the stairs works every time.'],
    ['Find a view nobody else has bothered to look at', 'Look up, look under, look behind.']
  ],
  [ // Thursday: disguises
    ['Put a hat on something that’s never worn one', 'If you don’t have a hat, a bowl is a hat.'],
    ['Dress as someone in the crew. We’ll guess who', 'One dead giveaway is enough.'],
    ['Wear one thing completely wrong and act normal', 'Pants as a scarf. Say nothing about it.'],
    ['Hide in plain sight', 'We should need a second look to find you.'],
    ['Dress for a job you’re not qualified for', 'Job title in the caption.'],
    ['Swap one piece of clothing with someone', 'The worse it fits, the better.'],
    ['Make an outfit for something that isn’t a person', 'Fire extinguishers have great shoulders.'],
    ['Recreate an old photo from your camera roll', 'Same pose, same face, whatever’s around for props.'],
    ['Look like you’re in the wrong season', 'Sunglasses in the snow. Parka in the kitchen.'],
    ['Turn a blanket into high fashion', 'Model face required.'],
    ['Make a disguise out of paper', 'You have five minutes and no budget.'],
    ['Dress like the lead in a movie nobody saw', 'Movie title in the caption.']
  ],
  [ // Friday: food
    ['Eat a meal where nobody eats meals', 'Bathtub, stairwell, laundry room. A snack counts.'],
    ['Plate a cheap snack like it’s $90', 'Three chips, big plate, one leaf.'],
    ['Stage a crime scene where the victim is a snack', 'Ketchup is evidence.'],
    ['Invent a sandwich you’d still eat, and name it', 'Take one bite so we know you meant it.'],
    ['Make your drink look like it gives you powers', 'Shine a flashlight up through the glass.'],
    ['Eat something with the wrong utensil', 'Cereal with a fork. Soup with a whisk.'],
    ['Give your food a face before you eat it', 'Then tell us its name. Then eat it anyway.'],
    ['Eat something that’s all one color', 'Beige is the easy way out.'],
    ['Set a candlelit dinner for one snack', 'No candle? A flashlight under a cup.'],
    ['Fake a fancy dish with cheap food', 'Name it in French.'],
    ['Put three snacks on a podium. Defend it', 'Expect arguments on Sunday.'],
    ['Catch someone’s face on the first bite', 'Ask them first. Something sour helps.']
  ],
  [ // Saturday: outside
    ['Catch the sky showing off', 'Sunset’s easy. Weird clouds and streetlights count too.'],
    ['Find the best stick and explain why it’s the best', 'You’ll know it when you see it.'],
    ['Touch grass in the weirdest way you can', 'Grass, snow, moss or one leaf.'],
    ['Get your shadow to do something you’d never do', 'Low sun or one lamp works best.'],
    ['Find a reflection that looks like another world', 'Puddles, windows, the back of a spoon.'],
    ['Find a spot where nature is winning', 'Weeds through concrete. A tree eating a fence.'],
    ['Walk ten minutes in a direction you never go', 'Photo of the best thing you found.'],
    ['Leave a message that’ll be gone tomorrow', 'Snow, chalk, sand, leaves, a foggy window.'],
    ['Find a heart that nobody drew', 'Leaves, rocks, puddles, potatoes.'],
    ['Photograph the farthest thing you can see', 'Guess how far in the caption.'],
    ['Make outside look like another planet', 'Tilt the camera. Name the planet.'],
    ['Find the smallest living thing you can', 'Put something next to it for scale.']
  ],
  [ // Sunday: main character
    ['Make your shoe look famous', 'Spotlight, red carpet, tiny barrier. Treat it like a star.'],
    ['Take the photo they’d use in your documentary', 'Look out a window. Regret something.'],
    ['Recreate a famous painting with stuff at home', 'Towels do most of the work.'],
    ['Look like you just won something', 'Don’t say what.'],
    ['Make a chore look like an action movie', 'Dishes have never been this intense.'],
    ['Take a photo that needs explaining. Don’t explain', 'The crew gets to guess on Sunday night.'],
    ['Hold something normal like it’s priceless', 'Two hands. No sudden moves.'],
    ['Fake a vacation from wherever you are', 'Location tag in the caption.'],
    ['Sum up your week in one object', 'No explanation longer than five words.'],
    ['Make a movie poster starring you', 'Title in the caption. Critics’ quotes welcome.'],
    ['Act out the last text you got', 'Skip anything private.'],
    ['Make it look like you can fly', 'One small jump, burst mode, flat ground.']
  ]
];
export const PER_DAY = LIST[0].length;
export const quest = id => { const [d, n] = String(id).split('-').map(Number), q = LIST[d]?.[n]; return q ? { id: `${d}-${n}`, text: q[0], tip: q[1] } : { id: '0-0', text: LIST[0][0][0], tip: LIST[0][0][1] }; };
// Every crew gets the same quest on the same date, unless somebody spent a pick on that day
export const questFor = (weekNo, day, pick) => quest(/^[0-6]-\d{1,2}$/.test(pick) && +pick[0] === day ? pick : `${day}-${((weekNo % PER_DAY) + PER_DAY) % PER_DAY}`);
export const choices = (weekNo, day) => [3, 6, 10].map(k => quest(`${day}-${(((weekNo + k) % PER_DAY) + PER_DAY) % PER_DAY}`));
