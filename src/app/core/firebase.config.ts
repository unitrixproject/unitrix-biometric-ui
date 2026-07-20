import { initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';

// Same Firebase project as unitrixsite (unitrix-ai) - reused here only for
// Storage (employee enrollment photos/documents). Firebase web config values
// are not secret; access is controlled by Storage security rules.
const firebaseConfig = {
  apiKey: 'AIzaSyDh4k_OaCGafpPd5KxVb9Q69lhoeANcoR4',
  authDomain: 'unitrix-ai.firebaseapp.com',
  projectId: 'unitrix-ai',
  storageBucket: 'unitrix-ai.firebasestorage.app',
  messagingSenderId: '595886225618',
  appId: '1:595886225618:web:4555fbbfa698a66784550b',
};

const firebaseApp = initializeApp(firebaseConfig);

export const storage = getStorage(firebaseApp);
