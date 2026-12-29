// Every quest, grouped by weekday so each day has its own landmark on the island.
// Keep them short and normal: something you'd really do with friends, said the way you'd text it.
// To add one, put it at the END of its day's list. Saved weeks point at quests by position.
// [quest, hint, easy version you can do from a chair, hints for where you live (optional)]
// The quest itself is the same for everyone, wherever they are, so a crew can compare.
import { OLD } from './old-quests.js';
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// What the app asks at the start: key, name
export const PLACES = [['city', 'In a city'], ['suburb', 'In the suburbs'], ['campus', 'On a campus'], ['country', 'Small town or countryside'], ['home', 'Mostly at home']];
const LIST = [
  [ // Monday: faces and animals
    ['Take an animal’s work ID photo', 'Real or stuffed. Put its job in the caption.', 'Use a picture of one on your screen.'],
    ['Take the worst selfie you can', 'Low angle, bad light, no fixing it.', 'Front camera, from your lap.'],
    ['Copy an animal’s face', 'Say which animal in the caption.', 'Pick one with an easy face, like a fish.'],
    ['Recreate a meme', 'Use whatever you have around.', 'Pick one that’s just a face.'],
    ['Do an impression of a friend', 'See if they can tell it’s them. A famous person works too.', 'Copy their usual selfie.'],
    ['Post your real Monday face', 'Don’t fix your hair first.', 'You already have the face.'],
    ['Film your worst dance move', 'Six seconds is plenty.', 'Do it sitting down.'],
    ['Remake your profile pic, but worse', 'Same pose, worse everything.', 'Just copy the face.'],
    ['Take a selfie with an animal', 'A pet, a squirrel or a stuffed one.', 'One on a shirt or a screen counts.'],
    ['Make your best villain face', 'Light from below helps.', 'One raised eyebrow.'],
    ['Lip sync the last song you played', 'Film the best six seconds.', 'Stay in your seat and do the chorus.'],
    ['Take a mirror pic like it’s 2012', 'Duck face, peace sign, flash on.', 'Use your front camera if there’s no mirror.']
  ],
  [ // Tuesday: make or land something
    ['Stack the tallest tower you can', 'It has to stay up for the photo.', 'Use what’s on your desk.'],
    ['Land a trick shot', 'Take as many tries as you want. Post the one that goes in.', 'Paper ball into a cup from your chair.'],
    ['Draw a friend in 60 seconds', 'Post it no matter how it looks. You can draw yourself too.', 'Stick figures count.'],
    ['Land a bottle flip', 'Film it. Water bottle, about a third full.', 'Flip a pen and catch it.'],
    ['Draw yourself with your other hand', 'No erasing.', 'Just do your face.'],
    ['Build a fort and get in it', 'Blankets, chairs, pillows.', 'Hang a jacket over your desk.'],
    ['Make a paper plane and film the flight', 'Say how far it went.', 'Any scrap of paper works.'],
    ['Show off a useless talent', 'Whistling, a weird thumb, anything.', 'Raising one eyebrow is a talent.'],
    ['Balance as many things on you as you can', 'Nothing that breaks. Put your count in the caption.', 'See how many you can fit on one hand.'],
    ['Make a famous logo out of random stuff', 'We have to be able to guess it.', 'Pick a simple one, like Nike.'],
    ['Set up dominoes with anything but dominoes', 'Books, cases, boxes. Film them falling.', 'Five of anything.'],
    ['Learn a quick trick and film it', 'Cards, a coin or a pen.', 'Spin a pen once.']
  ],
  [ // Wednesday: wherever you are
    ['Find something that looks like a face', 'Outlets, cars and buildings are good for this.', 'Check the nearest outlet.'],
    ['Take an album cover', 'Put the album name in the caption.', 'Lean on a wall and look away.'],
    ['Show your view right now', 'No moving to a better spot.', 'You’re already looking at it.'],
    ['Find the ugliest thing near you', 'Things only, not people.', 'Look around the room you’re in.'],
    ['Find the best seat around and take it', 'Say why it’s the best.', 'Your bed counts.'],
    ['Show the messiest spot you have', 'No cleaning first.', 'Your bag or your desktop counts.'],
    ['Take a photo that looks like a horror movie', 'Turn the lights off and use a flashlight.', 'Hold your phone light under your chin.'],
    ['Find the funniest sign or label around', 'Bad translations are great.', 'Read what’s in your kitchen or bag.'],
    ['Take a photo from the weirdest angle you can', 'From the floor, from above, from inside something.', 'Put your phone on the floor and use the timer.'],
    ['Find something older than you', 'Guess the year in the caption.', 'Check the dates on some coins.'],
    ['Hide and leave one clue in the photo', 'We have to find you.', 'Hide something small in a messy photo.'],
    ['Show the best spot where you live', 'Your street, your building, your room, wherever you go most.', 'Your favorite corner of your room.']
  ],
  [ // Thursday: what you're wearing
    ['Put a hat on something that isn’t a person', 'Any hat, any thing.', 'A bowl works as a hat.'],
    ['Dress like one of your friends', 'Don’t say who. Let people guess.', 'Copy one thing they always wear.'],
    ['Post your best fit', 'Full outfit, good light.', 'Just the shoes.'],
    ['Put together the worst outfit you can', 'Only clothes you own.', 'Two things that really don’t match.'],
    ['Dress like a celebrity', 'Use only what you have.', 'Sunglasses and the right pose.'],
    ['Wear something that isn’t yours', 'Ask first.', 'Borrow a hat or a jacket.'],
    ['Recreate an old photo of you', 'Same pose, same face. Post the old one too if you can fit it.', 'Pick a selfie.'],
    ['Dress like a teacher you had', 'Don’t use their name.', 'Just do how they stood.'],
    ['Show the oldest thing you still wear', 'Say how long you’ve had it.', 'Look at the bottom of the drawer.'],
    ['Get red carpet ready in 5 minutes', 'Set a timer and stop when it goes off.', 'Fix your hair and pose.'],
    ['Dress for the wrong weather', 'Coat inside, sunglasses at night.', 'Put a scarf on.'],
    ['Dress like a character', 'Movie, show or game. Let people guess.', 'One thing they’re known for.']
  ],
  [ // Friday: food
    ['Eat somewhere you never eat', 'Floor, stairs, parked car, laundry room.', 'Sit on the floor with a snack.'],
    ['Make the best snack you can in 5 minutes', 'Post the final result.', 'Put two snacks together.'],
    ['Post your go to order', 'The thing you always get.', 'An old photo or the menu is fine.'],
    ['Make cheap food look expensive', 'Big plate, small food.', 'One chip on a clean plate.'],
    ['Try a food combo that sounds wrong', 'Rate it out of 10.', 'Dip a snack in a sauce you never use.'],
    ['Rank your top 3 snacks', 'In order, best on the left.', 'Write the list and post that.'],
    ['Eat something you haven’t had in years', 'Say how it holds up.', 'Post a picture of what it would be.'],
    ['Take a food pic good enough for a menu', 'Window light, clean table.', 'Whatever you’re eating next.'],
    ['Make something from scratch', 'Doesn’t have to be fancy.', 'Toast counts.'],
    ['Do a blind taste test', 'Eyes closed, guess what it is. Film it.', 'Two drinks or two kinds of chips.'],
    ['Film your first bite', 'Real reaction only.', 'Any snack works.'],
    ['Rate your meal like a food critic', 'Score it out of 10 and say why.', 'A snack or a drink is fine.']
  ],
  [ // Saturday: get outside if you can
    ['Get the best sky photo you can', 'Any time of day.', 'Shoot it through a window.'],
    ['Go on a walk and post the best thing you see', 'Ten minutes is enough.', 'Look out a window for a minute.'],
    ['Take a photo of just your shadow', 'Make it do something.', 'Use a lamp or your phone light.'],
    ['Touch grass and prove it', 'Snow counts in winter.', 'Any plant counts.'],
    ['Find a good reflection', 'Windows, puddles, car doors.', 'The back of a spoon.'],
    ['Do as many pushups as you can', 'Put your number in the caption. Film the last one.', 'Do them against a wall. One counts.'],
    ['Go somewhere you’ve never been', 'A street, a store, a floor of a building.', 'Open a door you never open.'],
    ['Write your name without a pen', 'Snow, sand, sticks, whatever’s there.', 'Use a foggy mirror or some snacks.'],
    ['Take a photo your friend would actually post', 'Get their good side. Alone? Use the timer on yourself.', 'Take one good selfie.'],
    ['Find the coolest car or bike around', 'Don’t get the plate in it.', 'One you can see out the window.'],
    ['Get a photo at the top of a jump', 'Flat ground. Use burst or a video.', 'Toss something and catch it mid air.'],
    ['Zoom all the way in and let people guess', 'Say what it is later in the comments.', 'Anything on your desk.']
  ],
  [ // Sunday: main character
    ['Make your shoes look expensive', 'Shoot them like an ad.', 'One shoe and your phone light.'],
    ['Take a photo that looks like a movie scene', 'Put the movie title in the caption.', 'Look out a window.'],
    ['Recreate a famous photo or painting', 'Use whatever you have.', 'The Mona Lisa is just sitting there.'],
    ['Fake a vacation photo', 'Say where you are in the caption.', 'Sunglasses and a drink.'],
    ['Post the best photo from your week', 'Straight from your camera roll.', 'It’s already on your phone.'],
    ['Take a photo that makes people ask questions', 'Don’t explain it.', 'Put something where it shouldn’t be.'],
    ['Show one thing that sums up your week', 'One object, no long story.', 'It’s probably near you.'],
    ['Make a movie poster of yourself', 'Add the title with the text tool.', 'Any selfie plus a title.'],
    ['Act out the last text you sent', 'Skip anything private.', 'Just the face you made.'],
    ['Get a perfectly timed photo', 'Splash, throw, drop, jump.', 'Drop a pen and catch it mid air.'],
    ['Celebrate like you just won', 'Film the whole reaction.', 'Arms up for one photo.'],
    ['Show how you spend your Sunday', 'The real version.', 'Whatever you’re doing right now.']
  ]
];
export const PER_DAY = LIST[0].length;
// The old set has numbers 0 to 11 in each day, so these start at 12
const FIRST = OLD[0].length, START = 2973 * 7 + 1; // Tuesday, December 29, 2026
export const quest = id => { const [d, n] = String(id).split('-').map(Number), hit = OLD[d]?.[n] || LIST[d]?.[n - FIRST], [text, tip, easy, near = {}] = hit || LIST[0][0]; return { id: hit ? `${d}-${n}` : `0-${FIRST}`, text, tip, easy, near }; };
const nth = (day, k) => `${day}-${FIRST + ((k % PER_DAY) + PER_DAY) % PER_DAY}`;
// A pick that starts with ~ is one somebody wrote themselves
export const OWN = 80;
const own = pick => { const text = pick.slice(1, 1 + OWN).trim(); return { id: '~' + text, text, tip: 'You or someone in your crew wrote this one.', easy: 'Do whatever version of it you can from where you are.', near: {} }; };
// Every crew gets the same quest on the same date, unless somebody spent a pick on that day
export const questFor = (weekNo, day, pick) => {
  if (String(pick || '').startsWith('~') && String(pick).slice(1).trim()) return own(String(pick));
  if (/^[0-6]-\d{1,2}$/.test(pick) && +pick[0] === day) return quest(pick);
  return quest(weekNo * 7 + day < START ? `${day}-${((weekNo % FIRST) + FIRST) % FIRST}` : nth(day, weekNo));
};
export const choices = (weekNo, day) => [3, 6, 10].map(k => quest(nth(day, weekNo + k)));
