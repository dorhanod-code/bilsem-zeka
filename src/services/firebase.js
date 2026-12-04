// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAuMMjEkR_cHY4Dldp4uF_hnPYQID_Md2A",
  authDomain: "bilsem-zeka-40cf6.firebaseapp.com",
  projectId: "bilsem-zeka-40cf6",
  storageBucket: "bilsem-zeka-40cf6.firebasestorage.app",
  messagingSenderId: "551946478472",
  appId: "1:551946478472:web:fe44aa18a4fa20c0ef103d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = (() => {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch (error) {
    console.warn('Kalıcı Firestore önbelleği açılamadı; bellek önbelleği kullanılacak:', error);
    return getFirestore(app);
  }
})();
export const auth = getAuth(app);