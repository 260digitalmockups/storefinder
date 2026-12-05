import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: 'AIzaSyBsyIh4BuWVj1hJpeO_T7F3t7edkJir2s4',
  authDomain: 'digital-76f71.firebaseapp.com',
  projectId: 'digital-76f71',
  storageBucket: 'digital-76f71.firebasestorage.app',
  messagingSenderId: '656643837034',
  appId: '1:656643837034:web:2f8a75a7f4267665b10e13',
  databaseURL: 'https://digital-76f71-default-rtdb.firebaseio.com',
}

const app = initializeApp(firebaseConfig)
export const database = getDatabase(app)
