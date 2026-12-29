# Side quests

**One dumb real life quest a day with your friends. Post it, see how everyone else did it, and vote on Sunday.**

### [Open Side quests](https://goldrail.github.io/side-quests/)

Nothing to install. It runs in your browser, and you can add it to your phone's home screen like an app.

Your crew gets the same quest every morning, picked for where you live. On a campus that might be "take a LinkedIn photo somewhere it doesn't belong", and in a small town "rate the gas station like it's a destination". You do it, take a photo or a short clip, edit it like a story and post it. Your crew sees it right away. On Sunday night you all vote on who went hardest that week.

<p>
  <img src="docs/images/quest.png" width="24%" alt="Today's quest, Make your shoes look expensive, under a small 3D island">
  <img src="docs/images/editor.png" width="24%" alt="The editor, with text, a sticker and a neon drawing on a photo">
  <img src="docs/images/feed.png" width="24%" alt="The feed, with today's posts">
  <img src="docs/images/profile.png" width="24%" alt="A profile with a banner, a ring, stats and a calendar">
</p>

*Screenshots use the demo's pretend crew.*

## Why it works

- **It gets you off your phone.** A quest takes a few minutes, and it happens in real life.
- **Everyone does the same thing.** Five friends given one silly instruction come back with five different photos.
- **A friend posting is a reason to open it.** You see their version, and yours is still missing.
- **Picking beats rating.** You choose between two photos at a time, the way Beli ranks restaurants, until the week has a winner.

## How a week goes

1. **Monday to Sunday:** a new quest every day. They fit where your crew is: campus, city, suburb or small town. Over 100 schools have their own, about their real landmarks, traditions and rivals. Crews spread all over get ones that work anywhere. Each has a hint and an easy version for when you can't get there. Every day someone finishes adds a landmark to your crew's 3D island, in plain white.
2. **Sunday, 8 PM:** the island fills with color and the vote opens. Which went harder? You get a recap card to share.
3. **Visit rivals:** crews that add each other can tour each other's islands and see what other people posted.

## What's in it

- **The editor:** move, zoom, turn and flip your photo or clip, add text in five fonts, stickers and drawings, and change it with nine filters and seven adjustments. It has undo, and it works with touch, a mouse or a keyboard
- **Clips:** pick the best 6 seconds of any video
- **Feed:** everyone's posts, newest first, with likes and comments
- **Campuses:** prove you go to a school with its Google account, then see what everyone there is posting, climb the campus leaderboard and find people to add. Works for schools that use Google accounts
- **Profiles:** a banner, a ring, a title and a bio, with your stats, badges, recent posts and a calendar of your last 18 weeks
- **Things to unlock:** 12 banners, 9 rings, 13 titles and 9 sea colors, from finishing quests, keeping streaks, leveling up and winning weeks
- **Leaderboard** for you and your friends, this week or all time
- **Friends:** add people by username or link, and accept, decline, remove or block
- **Crews:** up to 12 people, joined by invite link or from your friends list. You can be in more than one
- **Solo mode:** no crew needed. You get the same daily quest, your own island and one quest swap a day, and on Sunday you pick your own best. Only you can see solo posts unless you share one with your campus
- **Streaks:** every 7 days in a row saves you a day off, so one missed day doesn't end it
- **XP:** 40 per quest, or 20 if you do it late. Some days hide a bonus of up to 40. Leveling up lets you pick tomorrow's quest for everyone, or write your own
- **Hints that fit where you live:** a city, a suburb, a campus, the countryside or mostly at home. Nobody else can see your answer
- **Settings** for light and dark, sound, confetti, vibration, movement, reminders and saving copies
- **Nudges** for friends who haven't done today's
- **Google login**, or a demo that needs no account

## Your photos

- Your crew sees a post as soon as you share it. Rival crews you've both added can see it once the week ends. No other user can, and the database itself enforces that. Whoever runs the database can see what is saved.
- Anything posted before live posting arrived was promised a Sunday reveal, so it stays locked until then.
- Your campus only sees a post if you turn that on for that post, and it gets a smaller still picture. You can take it back down any time. Anyone there can report a post, and three reports take it down for good.
- Joining a campus saves the school's name and a scrambled account number, so one school account can't be used twice. Your school email isn't saved.
- You can fix the caption, redo a post or delete it. Deleting your account deletes your photos, friends, streak and username.
- Editing happens on your device. Only the finished version is uploaded, without hidden details like where it was taken.

## Where it stands

Google login, friends, crews and shared photos run on Firebase's free plan. The demo works without an account. A phone app with real notifications would come after this.

## Run it

There's no build step.

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### Use your own Firebase project

The site already has one. To run your own copy:

1. Make a project at [console.firebase.google.com](https://console.firebase.google.com).
2. In **Authentication**, turn on **Google**, and add your site's address under **Settings > Authorized domains**.
3. Make a **Firestore** database, then paste [`firebase/firestore.rules`](firebase/firestore.rules) into its **Rules** tab and publish.
4. Add a web app in the project settings, and paste its config into [`firebase-config.js`](firebase-config.js). Those values are meant to be public. The rules are what protect people's data.

### Tests

```sh
npm install
npm test             # weeks, time zones and quests
npm run test:rules   # who can see and change what (needs Java)
npm run practice     # a local database, then open http://127.0.0.1:8000/?practice
```

## How it's built

Plain HTML, CSS and JavaScript, with [three.js](https://threejs.org) for the island and Firebase for accounts and photos.

| File | What it does |
|---|---|
| `app.js` | Every screen |
| `island.js` | The 3D island |
| `campuses.js` | Every school and its own quests, as plain text |
| `quests.js` | The quests for each place and which day each one lands on. `old-quests.js` keeps the earlier sets, so older posts still show the right one |
| `time.js`, `progress.js` | Weeks and time zones, then XP, bonuses, badges and streaks |
| `cloud.js` | The real thing: login, friends, crews and photos |
| `demo.js`, `shots.js` | The pretend crew and their pictures |
| `editor.js` | The story editor |
| `photo.js` | Opening photos, recording clips and drawing the recap card |
| `campus.js` | School names, and which school an email belongs to |
| `looks.js` | Banners, rings, titles and the calendar |
| `firebase/firestore.rules` | Who can see and change what |
| `sw.js` | Opens the app without internet |
| `lib/` | three.js and Firebase, kept here so nothing loads from elsewhere |

To update Firebase, run `npx esbuild lib/entry.js --bundle --minify --format=esm --outfile=lib/firebase.js`.
