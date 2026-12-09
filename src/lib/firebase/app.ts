// The Firebase app alone: importing this sets up nothing else (no Auth, Firestore, Storage or
// Analytics). Auth is reached through the Admin Gate (src/lib/admin/); Firestore and Storage
// through ./data, which only the admin pages import.
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyAuldkXQPPeXF5mURsyg8nFklnNNlYkGkA',
  authDomain: 'sean-mcconnell-site.firebaseapp.com',
  projectId: 'sean-mcconnell-site',
  storageBucket: 'sean-mcconnell-site.firebasestorage.app',
  messagingSenderId: '184418052195',
  appId: '1:184418052195:web:8332500f04fbf9c1383056',
};

export const app = initializeApp(firebaseConfig);
