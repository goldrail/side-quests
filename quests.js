// Every quest, sorted by where a crew is, so a campus crew gets campus quests and a city crew gets city ones.
// Everybody in a crew still gets the same quest, so you can compare.
// [quest, hint, version for when you can't do it or aren't there]
// Write them the way you'd text them. Good ones have something to win, something to pull off or something to show people.
// To add one, put it at the END of its list. Saved picks point at quests by position.
import { OLD } from './old-quests.js';
import TEXT from './campuses.js';
import { monday, weekNo, weekday } from './time.js';
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// What the app asks about you, and about a crew: key, name
export const PLACES = [['campus', 'On a campus'], ['city', 'In a city'], ['suburb', 'In the suburbs'], ['country', 'Small town or countryside'], ['home', 'Mostly at home']];
export const SPOTS = [...PLACES.slice(0, 4), ['mix', 'We’re all over the place']];
// Schools with their own quests, from campuses.js. Each one also gets a few about its mascot, its rival and itself
const EASY = ['Not there right now? Recreate it with whatever’s around you.', 'Away from campus? Use something at home as a stand in.', 'Can’t get there? Find a photo of it and copy that.', 'Not on campus? Act it out from the couch.'];
const about = (name, mascot, rival) => [
  [`Do your best impression of ${mascot}`, 'Your crew scores it out of 10.', 'Just the face.'],
  [`Say one nice thing about ${rival}`, 'Six seconds. No laughing.', 'Write it down like it hurts.'],
  [`Make people guess ${name} from one photo`, 'No logos, no names. Make it hard.', 'Use something in your room.'],
  [`Give ${rival} a one star review`, 'Funny, not mean.', 'One sentence is enough.'],
  [`Draw the ${name} logo from memory`, 'Thirty seconds and no checking.', 'Use your finger on your phone.'],
  [`Make a six second ad for ${name}`, 'Sell it. Lying a little is fine.', 'Just the slogan.']
];
export const SCHOOLS = Object.fromEntries(TEXT.trim().split('\n\n').map(b => {
  const [head, ...rows] = b.split('\n'), [key, name, town, domain, mascot, rival] = head.split('|'), own = rows.map((r, i) => { const [text, tip, easy] = r.split('|'); return [text, tip, easy || EASY[i % 4]]; }), more = about(name, mascot, rival);
  // Two of its own, then one of the others, until both run out
  const list = []; while (own.length || more.length) list.push(...own.splice(0, 2), ...more.splice(0, 1)); return [key, { key, name, town, domain, list }];
}));
export const schoolAt = domain => Object.values(SCHOOLS).find(s => s.domain === domain);
export const findSchools = q => { const w = String(q).toLowerCase().replace(/[^a-z0-9& ]/g, ' ').split(/\s+/).filter(Boolean); return Object.values(SCHOOLS).filter(s => { const t = ` ${s.name} ${s.town} ${s.domain} ${s.key}`.toLowerCase(); return w.every(x => t.includes(' ' + x) || (x.length > 3 && t.includes(x))); }); };
// Somebody who's mostly at home doesn't mean their crew is
export const crewSpot = k => (k === 'home' ? 'mix' : k);
export const placeName = k => (SCHOOLS[k] ? `At ${SCHOOLS[k].name}` : { mix: 'All over the place' }[k] || PLACES.find(p => p[0] === k)?.[1] || '');

const SETS = {
  a: { name: '', list: [ // anywhere
    ['Let a friend pick your pose', 'No saying no. Post what they picked.', 'Copy the pose from the last photo they sent.'],
    ['Land a trick shot', 'Unlimited tries. Post the one that goes in.', 'Paper ball into a cup from your chair.'],
    ['Say one thing nobody will agree with', 'Write it on the photo. Stand by it on Sunday.', 'Your worst food opinion counts.'],
    ['Text someone a compliment and post what they said', 'Ask them first, and cover the name.', 'Just post the compliment.'],
    ['Draw a friend in 30 seconds', 'Set a timer. Post it however it comes out.', 'Draw yourself with your eyes closed.'],
    ['Lip sync a song your friends hate', 'Film it like a music video.', 'Do the chorus without standing up.'],
    ['Post your screen time. No lying', 'Highest one in the crew has to explain.', 'Just your top app.'],
    ['Try to make somebody laugh in 6 seconds', 'Film them, not you. Ask first.', 'Send us your best shot instead.'],
    ['Recreate a photo of a friend', 'Same pose, same face. Put them side by side if you can.', 'Copy their profile pic.'],
    ['Take the worst photo of yourself you’d still post', 'Low angle, flash on.', 'Front camera from your lap.'],
    ['Eat the weirdest combo in your kitchen', 'Film the first bite. Only stuff you can eat.', 'Dip one snack in the wrong sauce.'],
    ['Do an impression of someone in the crew', 'Don’t say who. They have to guess.', 'Just their face.'],
    ['Show the last thing you bought and defend it', 'You have one sentence.', 'Groceries count.'],
    ['Flip a coin. Heads you dance, tails you sing', 'Film the flip too.', 'Six seconds of either.'],
    ['Make the best fit from only the floor of your room', 'Whatever’s down there is what you’re wearing.', 'One item from the floor, styled well.'],
    ['Post the 7th photo in your camera roll', 'Skip it if it’s private and go to the 8th.', 'Tell us about it instead.'],
    ['Pull off a slow motion hero walk', 'Get someone to film. Sunglasses help.', 'Turn around in your chair very slowly.'],
    ['Do as many pushups as you can', 'Number in the caption. Most in the crew wins.', 'Against a wall. One still counts.'],
    ['Give your friend a job interview', 'Post their worst answer. Ask first.', 'Interview yourself.'],
    ['Cook something and get it rated', 'Someone else gives the score.', 'Toast. Rate it yourself.'],
    ['Post a photo that looks illegal but isn’t', 'It really has to be fine.', 'Hold a stapler like you’re in a heist.'],
    ['Do your best celebration', 'Pretend you just hit the game winner.', 'Arms up, eyes closed.'],
    ['Go one hour without your phone, then post what you did', 'Say if you cheated.', 'Try fifteen minutes.'],
    ['Explain a movie badly', 'One photo or clip. People guess it.', 'Write a terrible one line summary.'],
    ['Find out who has the best handshake', 'Make one up with someone and film it.', 'Do both hands yourself.'],
    ['Win at something against someone', 'Rock paper scissors, a race, a stare off. Post proof.', 'Beat an app.'],
    ['Show the oldest thing in your notes app you can share', 'No context allowed.', 'Your last grocery list is fine.'],
    ['Learn a dance in 10 minutes and film it', 'One take.', 'Just the arms.'],
    ['Let someone else write your caption', 'Post any photo and use exactly what they say.', 'Let autocorrect write it.'],
    ['Do a dramatic reading of a boring text', 'Like it’s the end of a movie.', 'Read a shampoo bottle.'],
    ['Dress as another person in the crew', 'They get to rate it.', 'One thing they always wear.'],
    ['Build something that stands up on its own', 'Tallest one wins. No glue.', 'Stack what’s on your desk.'],
    ['Post your honest face when your alarm goes off', 'Recreate it if you have to.', 'You remember the face.'],
    ['Find something in your room you forgot you had', 'Tell us where it was.', 'Check one drawer.'],
    ['Take a fake paparazzi photo', 'Hand up, looking annoyed.', 'Grocery bag, sunglasses, done.'],
    ['Challenge someone to a staring contest', 'Film the end.', 'Use a mirror.'],
    ['Guess what your friend is doing, then check', 'Post your guess and the answer.', 'Guess what they ate.'],
    ['Make an ad for something you own', 'Six seconds. Sell it hard.', 'Hold it up and smile.'],
    ['Get a photo at the top of a jump', 'Flat ground. Highest one wins.', 'Throw something and catch it mid air.'],
    ['Finish a plate, a level or a chore on camera', 'Celebrate way too much.', 'Make your bed and bow.'],
    ['Do a bottle flip on the first try', 'Post it even if you miss.', 'Flip a pen.'],
    ['Zoom all the way in and make people guess', 'Answer goes in the comments.', 'Anything on your desk.']
  ] },
  c: { name: 'Campus', list: [
    ['Take a LinkedIn photo somewhere it doesn’t belong', 'Laundry room, dining hall, stairwell. Look employed.', 'Not on campus? Your kitchen works.'],
    ['Make a dish from three dining hall stations', 'Name it. Then you have to eat it.', 'Three things from your own fridge.'],
    ['Give a speech to an empty lecture hall', 'Six seconds. End it with a bow.', 'Give it to an empty room at home.'],
    ['Do a campus tour and get everything wrong', 'Point at a building and make up its history.', 'Give a fake tour of your house.'],
    ['Rate a campus bathroom', 'Empty ones only. Score out of 10 and one complaint.', 'Rate the one at home.'],
    ['Take a photo that belongs in the college brochure', 'Laugh at a laptop under a tree with people you just met.', 'Laugh at a laptop on your couch.'],
    ['Show what you actually do in the library', 'Screen, snacks and all.', 'Show what you do instead of homework.'],
    ['Act out your major in one photo', 'People have to guess it.', 'Act out a class you hated.'],
    ['Go into a building you’ve never been in', 'Unlocked doors only. Show the best thing inside.', 'A store or street you’ve never been to.'],
    ['Leave class like you just won a court case', 'Get a friend to film it. Wait till you’re outside.', 'Leave your room that way.'],
    ['Find the most unhinged flyer on campus', 'Block out any phone numbers.', 'The strangest ad on your phone.'],
    ['Score something free today', 'Food, a pen, a shirt. Best free thing wins.', 'Show the best free thing you own.'],
    ['Copy a campus statue exactly', 'Stand next to it. Don’t climb it.', 'Look one up and copy it.'],
    ['Start a hallway game', 'Paper toss, sock bowling, whatever. Post the final.', 'Play it solo in your own hallway.'],
    ['Prank your roommate with something harmless', 'You have to clean it up.', 'Move one thing and see if anyone notices.'],
    ['Overdress for class', 'Suit, dress, whatever. Report what people said.', 'Overdress for your couch.'],
    ['Find the best nap spot on campus', 'Demonstrate.', 'Demonstrate at home.'],
    ['Explain what you learned today in 6 seconds', 'You can’t look at your notes.', 'Anything you learned this week.'],
    ['Dump out your backpack and show everything', 'No taking anything out first.', 'Do your junk drawer.'],
    ['Make the best drink the dining hall lets you make', 'Name it and rate it.', 'Mix two drinks you have.'],
    ['Eat with someone you’ve never eaten with', 'Get a selfie if they’re down.', 'Call someone while you eat.'],
    ['Find the best thing written on a desk', 'Don’t add to it. Hide any names.', 'Your best notebook doodle.'],
    ['Find the fastest way between two far buildings', 'Time it. Post your time.', 'Time your fridge to your bed.'],
    ['Review your dorm like it’s a hotel', 'Stars, one good thing, one warning.', 'Review your childhood bedroom.'],
    ['Wear every piece of school merch you own at once', 'Borrowing is allowed.', 'One piece, but be loud about it.'],
    ['Find a study spot nobody else knows about', 'Give one clue, not the location.', 'Your best spot at home.'],
    ['Get a photo with your school’s mascot or logo', 'Weirdest one wins.', 'Draw it from memory.'],
    ['Do a late night food run', 'Show what you got and what time it is.', 'Raid your own fridge.'],
    ['Crash your friend’s study session', 'Post their face when you show up. Ask first.', 'Call them instead.'],
    ['Show your notes from your worst class', 'Say what class. Don’t say the professor.', 'Show an old one.'],
    ['Play a sport with the wrong equipment', 'Textbook ping pong. Sock basketball.', 'Sock into a bin. Best of three.'],
    ['Trade something with someone on your floor', 'Show what you started with and what you got.', 'Trade with somebody at home.'],
    ['Film your walk to class like a movie trailer', 'Pick the genre and say it in the caption.', 'Film your walk to the kitchen.'],
    ['Find the best view on campus', 'Somewhere you’re allowed to be.', 'Best view near you.'],
    ['Show the longest line on campus', 'Say what it’s for. Skip people’s faces.', 'The longest you’ve waited for something.'],
    ['Look like a professor', 'Then teach us one thing.', 'Glasses and a mug will do it.']
  ] },
  t: { name: 'City', list: [
    ['Find the best $5 thing within three blocks', 'Food or an object. Best deal wins.', 'The best cheap thing you already own.'],
    ['Walk like you’re late to something important', 'Coffee, coat, phone. Film it.', 'Pace around your room like that.'],
    ['Find the weirdest thing for sale near you', 'Don’t buy it. Or do.', 'The weirdest thing for sale online.'],
    ['Get off one stop early and show what’s there', 'Bus, train or just walking.', 'Walk one block you usually skip.'],
    ['Rank a slice, a taco or a bagel near you', 'Score out of 10. Defend it.', 'Rank whatever you’re eating.'],
    ['Find the tiniest car or dog on your block', 'Ask before you post someone’s dog.', 'The tiniest thing in your room.'],
    ['Take an album cover on your street', 'Title goes on the photo.', 'Do it in your hallway.'],
    ['Find the best graffiti or mural near you', 'Pose like you made it.', 'Find one online and copy the pose.'],
    ['Spot the most confident pigeon', 'Give it a name and a record.', 'Any bird out the window.'],
    ['Pretend to be a tourist where you live', 'Point at something normal and act amazed.', 'Do it in your own kitchen.'],
    ['Find a sign that makes no sense', 'Read it out loud on video.', 'Read a weird label.'],
    ['Get the best view you can without paying', 'Somewhere open to the public.', 'Best view from a window.'],
    ['Find the most expensive thing you can stand next to', 'Look like you own it. Don’t touch it.', 'The most expensive thing at home.'],
    ['Do a street interview with a friend', 'One question. Post the best answer.', 'Interview yourself.'],
    ['Find a store with a very specific purpose', 'Guess how it stays open.', 'Invent one and name it.'],
    ['Race a friend one block', 'Sidewalk only, no crossing. Loser posts it.', 'Race the microwave.'],
    ['Order something you can’t pronounce', 'Rate it after.', 'Try to say it on video.'],
    ['Show the worst parking job around', 'Hide the plate.', 'Park something small badly.'],
    ['Find a quiet place in a loud part of town', 'Ten seconds of peace, filmed.', 'The quietest corner at home.'],
    ['Make a stoop, bench or bus stop look like a photoshoot', 'Full pose. Don’t block anyone.', 'Use your doorway.'],
    ['Find your street’s best smell', 'You can’t post it, so describe it really well.', 'Best smell in the kitchen.'],
    ['Copy a mannequin in a window', 'Same pose, from the sidewalk.', 'Copy one online.'],
    ['Get the city at night in one photo', 'Go with someone.', 'Shoot it from a window.'],
    ['Find a shortcut only locals know', 'Show one piece of it.', 'Your shortcut to the fridge.']
  ] },
  s: { name: 'Suburb', list: [
    ['Get a full fit from the clearance rack', 'Try it on, photo, put it back.', 'Worst fit from your own closet.'],
    ['Have a photoshoot in a store aisle', 'Pick the most boring aisle. Be quick about it.', 'Use your pantry.'],
    ['Shoot a parking lot like it’s a music video', 'Empty one, no cars moving.', 'Your driveway or hallway.'],
    ['Find the best decorated house on your street', 'Shoot it from the sidewalk.', 'Decorate one thing at home.'],
    ['Find the most suspicious lawn decoration', 'From the sidewalk. Give it a name.', 'The most suspicious thing in your garage.'],
    ['Review a gas station snack like it’s fine dining', 'Five stars or none.', 'Any snack you have.'],
    ['Sit in the cart return and contemplate life', 'Stay out of the way of cars.', 'The laundry room works.'],
    ['Go back to a playground and see what you still fit on', 'Not when kids are using it.', 'Your old bike or a tiny chair.'],
    ['Take a prom photo in front of someone’s garage', 'Yours or a friend’s. Full prom hands.', 'Any wall at home.'],
    ['Find the best basketball hoop near you and hit a shot', 'Post the make. Say how many misses.', 'Sock into a laundry basket.'],
    ['Meet the most famous pet on your street', 'Ask the owner.', 'Your pet, or a stuffed one.'],
    ['Do a drive thru order only by impression', 'Passenger only. Be nice to the worker.', 'Order dinner at home that way.'],
    ['Find something in the garage nobody can explain', 'Guess what it does.', 'Try a closet.'],
    ['Ride a bike like it’s a motorcycle', 'Helmet on, no traffic. Get it on video.', 'A chair works.'],
    ['Make your backyard look like a resort', 'Drink, sunglasses, lie down.', 'The bathtub is a pool.'],
    ['Remake a photo from when you were a kid here', 'Same spot if you can.', 'Same face is enough.'],
    ['Find the house you’d buy and say why', 'From the sidewalk. Don’t post the address.', 'Find one online.'],
    ['Host the smallest party ever', 'Two people, one snack, full effort.', 'You and a snack.'],
    ['Film a nature documentary about your neighborhood', 'Lawnmowers, minivans, geese. Skip people’s faces.', 'About your own house.'],
    ['Play a sport in the wrong place', 'Hallway golf, driveway bowling.', 'Paper toss counts.'],
    ['Find the best sunset spot in town', 'Be there on time.', 'The best window you have.'],
    ['Buy the weirdest drink at the store', 'Rate it on camera.', 'Mix your own.'],
    ['Leave a neighbor or friend something nice', 'Show what you left.', 'Leave it for someone at home.'],
    ['Explain your town’s drama in one sentence', 'No names.', 'Your house’s drama is fine.']
  ] },
  r: { name: 'Small town', list: [
    ['Give a tour of downtown in 6 seconds', 'If it takes less than that, even better.', 'A tour of your room.'],
    ['Rate the gas station like it’s a destination', 'Best snack, worst snack, overall score.', 'Rate your fridge.'],
    ['Get a selfie with a farm animal', 'From your side of the fence. Ask if it’s not yours.', 'Any animal, even a picture.'],
    ['Find the biggest truck in town', 'Stand next to it for scale. Hide the plate.', 'The biggest thing in your garage.'],
    ['Skip a rock and count the bounces', 'Most bounces wins.', 'Slide a coin across a table.'],
    ['Show the one place everybody goes', 'Say what you always get.', 'Your own usual spot.'],
    ['Find the best climbing tree and stand under it', 'Look like you’re thinking about it.', 'Best tree you can see.'],
    ['Yell something into a big open space', 'Film it. Keep it clean.', 'Yell it into a pillow.'],
    ['Find the oldest sign in town', 'Guess the year.', 'The oldest thing at home.'],
    ['Make a dirt road look like a movie', 'Off to the side, no cars coming.', 'Your driveway.'],
    ['Win a cornhole, horseshoe or toss game', 'Post the winning throw.', 'Toss a sock in a bucket.'],
    ['Get the best stars photo you can', 'Turn off every light. Rest your phone on something.', 'The moon counts.'],
    ['Show us the local legend', 'A building, a dog, a sandwich. Tell the story.', 'The legend of your house.'],
    ['Dress like you’re from the big city', 'Then stand in a field.', 'Stand in the yard.'],
    ['Get the whole view with nobody in it', 'Emptiest photo wins.', 'Your emptiest room.'],
    ['Wave at every car for 5 minutes', 'Stay off the road. Post how many waved back.', 'Wave out a window.'],
    ['Find something rusty and guess its story', 'Don’t pick it up.', 'The most beat up thing you own.'],
    ['Have a picnic somewhere it makes no sense', 'Tailgate, hay bale, middle of the yard.', 'On your bedroom floor.'],
    ['Do the local animal’s call', 'Film it. See if anything answers.', 'Do it to a pet.'],
    ['Find a field and do your best touchdown', 'Yours, or one you’re allowed in.', 'Do it in the hallway.'],
    ['Show the farthest you can see', 'Guess the miles.', 'Out the window.'],
    ['Race something slow', 'A duck, a tractor, your grandpa.', 'Race the microwave.'],
    ['Find the best mud puddle', 'Jump over it. Post it either way.', 'Any puddle, or the bathtub.'],
    ['Explain what there is to do here', 'Make it sound amazing.', 'About your house.']
  ] }
};
export const ALL = SETS;
// Before December 30, 2026, quests came from old-quests.js and were the same everywhere
const START = 2973 * 7 + 2, SET = 12;
const make = (id, [text, tip, easy], from = '') => ({ id, text, tip, easy, from });
export const quest = id => {
  const s = String(id), old = /^([0-6])-(\d{1,2})$/.exec(s), own = /^([a-z]+)-?(\d{1,3})$/.exec(s), set = own && (s.includes('-') ? SCHOOLS : SETS)[own[1]], hit = old ? OLD[old[1]][old[2]] : set?.list[own[2]];
  return hit ? make(s, hit, set ? set.name : '') : null;
};
// Which lists a place uses, day by day. Every few days there's one that works anywhere
// S is the crew's own school
const MIX = { campus: 'cca', city: 'tta', suburb: 'ssa', country: 'rra' };
function nth(n, place) {
  const mix = SCHOOLS[place] ? 'ScSa' : MIX[place] || 'a', set = mix[n % mix.length], per = [...mix].filter(x => x === set).length, before = [...mix.slice(0, n % mix.length)].filter(x => x === set).length;
  const k = Math.floor(n / mix.length) * per + before; return set === 'S' ? `${place}-${k % SCHOOLS[place].list.length}` : set + k % SETS[set].list.length;
}
// A pick that starts with ~ is one somebody wrote themselves
export const OWN = 80;
const wrote = pick => { const text = pick.slice(1, 1 + OWN).trim(); return text && make('~' + text, [text, 'You or someone in your crew wrote this one.', 'Do whatever version of it you can from where you are.']); };
// Same crew place and same date always gives the same quest, unless somebody spent a pick on that day
export function questFor(week, day, pick, place) {
  const p = String(pick || ''), n = week * 7 + day - START, chosen = p[0] === '~' ? wrote(p) : p && (/^\d/.test(p) ? p[0] === String(day) : true) && quest(p);
  if (chosen) return chosen;
  return quest(n < 0 ? `${day}-${((week % SET) + SET) % SET + (n === -1 ? SET : 0)}` : nth(n, place));
}
// A crew can move, so its place is saved with the date it started. Older days keep the quest they had
export const placeOn = (c, date) => { const p = c?.place || {}, k = Object.keys(p).filter(d => d <= date).sort().pop(); return k ? String(p[k]) : ''; };
export const questOn = (c, date) => questFor(weekNo(monday(date)), weekday(date), c?.picks?.[date], placeOn(c, date));
// Three others to choose from, none of them today's or coming up soon
export function choices(date, place, not = '') {
  const out = [], n = weekNo(monday(date)) * 7 + weekday(date) - START; for (let k = 17; out.length < 3 && k < 400; k += 13) { const id = nth(Math.max(0, n) + k, place); if (id !== not && !out.includes(id)) out.push(id); } return out.map(quest);
}
