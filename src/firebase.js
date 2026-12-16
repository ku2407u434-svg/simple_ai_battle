import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCOJt5WAN8ZtnDAQRqtrBcGH6CT2NnJE6k',
  authDomain: 'ai-battle-web-2026.firebaseapp.com',
  projectId: 'ai-battle-web-2026',
  storageBucket: 'ai-battle-web-2026.firebasestorage.app',
  messagingSenderId: '65430269452',
  appId: '1:65430269452:web:281f136da14c969a958829',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

let firestoreDb;
try {
  firestoreDb = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch {
  firestoreDb = getFirestore(app);
}

export const db = firestoreDb;
