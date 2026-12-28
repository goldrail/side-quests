// What's on screen. demo.js and cloud.js both fill this in, and app.js draws it.
export const blank = () => ({
  kind: '', stage: 'loading',            // stage: loading, name (needs a username), ready or broken
  me: { uid: '', name: '', username: '', color: 0, days: {}, used: 0, sea: 'tide', place: '', won: [] },
  people: {}, crews: [], invites: [], links: [], cards: {},
  done: {}, photos: {}, votes: {}, likes: {}, hypes: {}, nudges: []   // done to hypes are keyed by "crew/week"
});
export const at = (cid, week) => `${cid}/${week}`;
let tell = () => {}, soon = 0;
export const onChange = f => { tell = f; };
// Several things often change together, so it draws once for all of them
export const changed = () => { if (!soon) soon = setTimeout(() => { soon = 0; tell(); }, 16); };
export const SKEW = { ms: 0 };           // the demo's clock runs on demo time
export const now = () => Date.now() + SKEW.ms;
