# Side quests

**One dumb real life quest a day with your friends. Nobody sees anyone's photo until Sunday at 8.**

### [Open Side quests](https://goldrail.github.io/side-quests/)

Nothing to install. It runs in your browser, and you can add it to your phone's home screen like an app.

Your crew gets the same quest every morning, like "hire an animal and give it a job title". You do it, take a photo or a short clip and seal it. Your friends can see *that* you did it, but not *what* you did. On Sunday night the whole week opens at once, and you find out how everyone else handled it.

<p>
  <img src="docs/images/quest.png" width="24%" alt="Today's quest, Make your shoe look famous, under a white 3D island">
  <img src="docs/images/feed.png" width="24%" alt="The feed, with who finished today and photos locked until Sunday">
  <img src="docs/images/open.png" width="24%" alt="Sunday at 8 PM: the island is in full color">
  <img src="docs/images/photos.png" width="24%" alt="Swiping through how each friend did the same quest">
</p>

*Screenshots use the demo's pretend crew.*

## Why it works

- **It gets you off your phone.** A quest takes a few minutes, and it happens in real life.
- **Everyone does the same thing.** Five friends given one silly instruction come back with five different photos.
- **The wait is the point.** Nobody can copy, nobody can scroll, and Sunday night turns into something you do together.
- **Picking beats rating.** You choose between two photos at a time, the way Beli ranks restaurants, until the week has a winner.

## How a week goes

1. **Monday to Sunday:** a new quest every day. There are 84 of them, and all of them work anywhere. Each has a hint and an easy version you can do from a chair. Every day someone finishes adds a landmark to your crew's 3D island, in plain white.
2. **Sunday, 8 PM:** the island fills with color. Tap a landmark to swipe through everyone's version of that quest.
3. **Vote:** which went harder? You get a recap card to share.
4. **Visit rivals:** crews that add each other can tour each other's islands and see the same quests done by different people.

## What's in it

- **Google login**, with your own username
- **Hints that fit where you live:** the app asks once if you're in a city, a suburb, a campus, the countryside or mostly at home. Nobody else can see your answer
- **Clips:** pick the best 6 seconds of any video
- **Feed:** see who finished what and hype them up. Photos join in once the week opens
- **Leaderboard** for you and your friends, this week or all time
- **Friends:** add people by username or link, and accept, decline, remove or block
- **Crews:** up to 12 people, joined by invite link or from your friends list. You can be in more than one
- **Streaks:** every 7 days in a row saves you a day off, so one missed day doesn't end it
- **Rewards:** some days hide a bonus of up to 40 XP, and there are 12 badges to earn
- **Levels:** 40 XP per quest, or 20 if you do it late. Leveling up lets you pick tomorrow's quest for everyone
- **Sea colors** to unlock as you finish quests
- **Nudges** for friends who haven't done today's
- **Light and dark mode**, a wide layout for computers, and an icon on your home screen
- **A demo** that needs no account

## Your photos

- The database itself keeps a photo or clip locked until Sunday, so it isn't only hidden on screen.
- After that, only your crew and the rival crews you've both added can see it.
- You can redo or delete a photo. Deleting your account deletes your photos, friends, streak and username.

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
| `quests.js` | The 84 quests and which day each one lands on |
| `time.js`, `progress.js` | Weeks and time zones, then XP, bonuses, badges and streaks |
| `cloud.js` | The real thing: login, friends, crews and photos |
| `demo.js`, `shots.js` | The pretend crew and their pictures |
| `photo.js` | Cropping photos, shrinking clips and drawing the recap card |
| `firebase/firestore.rules` | Who can see and change what |
| `sw.js` | Opens the app without internet |
| `lib/` | three.js and Firebase, kept here so nothing loads from elsewhere |

To update Firebase, run `npx esbuild lib/entry.js --bundle --minify --format=esm --outfile=lib/firebase.js`.
