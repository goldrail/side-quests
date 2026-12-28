// Says which Firebase project this app uses. Until it's filled in, the app only runs as a demo.
// These values are meant to be public. What keeps photos private is firebase/firestore.rules.
// They come from the Firebase console: Project settings > Your apps > Web app.
const config = null;

// For testing on your own computer with fake accounts: open the site at 127.0.0.1 with ?practice
export const practice = ['127.0.0.1', 'localhost'].includes(location.hostname) && new URLSearchParams(location.search).has('practice');
export default practice ? { apiKey: 'practice', projectId: 'demo-sidequests', authDomain: 'localhost' } : config;
