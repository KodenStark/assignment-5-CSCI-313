import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'


const firebaseConfig = {
  apiKey: 'AIzaSyApDe8RIAMO_AiuqlislbVOzfmPId9iHrI',
  authDomain: 'fiscal-flow-95f23.firebaseapp.com',
  projectId: 'fiscal-flow-95f23',
  storageBucket: 'fiscal-flow-95f23.firebasestorage.app',
  messagingSenderId: '201958849645',
  appId: '1:201958849645:web:a2deba30f31862c1fc9364',
};

const firebase_app = initializeApp(firebaseConfig);
export const db = getFirestore(firebase_app);
export const auth = getAuth(firebase_app);