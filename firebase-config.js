// Says which Firebase project this app uses. Set it to null to run only the demo.
// These values are meant to be public. What keeps photos private is firebase/firestore.rules.
// They come from the Firebase console: Project settings > Your apps > Web app.
const config = {
  apiKey: 'AIzaSyAsGkRNGENh6iP6TCHfmpZWoC6HEdQwPGc',
  authDomain: 'side-quests-9268b.firebaseapp.com',
  projectId: 'side-quests-9268b',
  storageBucket: 'side-quests-9268b.firebasestorage.app',
  messagingSenderId: '450713065030',
  appId: '1:450713065030:web:6530c609ab6b5e194fdc47'
};

// For testing on your own computer with fake accounts: open the site at 127.0.0.1 with ?practice
export const practice = ['127.0.0.1', 'localhost'].includes(location.hostname) && new URLSearchParams(location.search).has('practice');
export default practice ? { apiKey: 'practice', projectId: 'demo-sidequests', authDomain: 'localhost' } : config;
