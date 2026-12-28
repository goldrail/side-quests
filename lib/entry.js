// The parts of Google's Firebase code this app uses. README.md says how to turn this into lib/firebase.js
export { initializeApp } from 'firebase/app';
export { initializeAuth, connectAuthEmulator, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signInWithCredential, reauthenticateWithPopup, signOut, deleteUser } from 'firebase/auth';
export { initializeFirestore, connectFirestoreEmulator, persistentLocalCache, persistentMultipleTabManager, doc, collection, query, where, onSnapshot, getDoc, getDocs, setDoc, updateDoc, deleteDoc, writeBatch, deleteField, arrayUnion, arrayRemove, increment, serverTimestamp, Timestamp, Bytes, waitForPendingWrites, terminate, clearIndexedDbPersistence } from 'firebase/firestore';
