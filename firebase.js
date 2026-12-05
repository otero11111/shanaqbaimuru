// Ligação do site com o Firebase (projeto shanaqbaimuru-2018d).
// Carregado como módulo pelo index.html. Expõe tudo em window.gilFirebase
// para o engine.js (que não é módulo) e para páginas futuras, como o modo TV.
//
// A firebaseConfig abaixo é pública por natureza: quem protege os dados são
// as regras em firestore.rules, não o sigilo desta chave.

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, onSnapshot, serverTimestamp, runTransaction,
} from "https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCT-bg85qp4dq4fJEO_C7SpQAvsjToiioE",
  authDomain: "shanaqbaimuru-2018d.firebaseapp.com",
  projectId: "shanaqbaimuru-2018d",
  storageBucket: "shanaqbaimuru-2018d.firebasestorage.app",
  messagingSenderId: "924119274371",
  appId: "1:924119274371:web:8d0c159ac37afb1792dcb6",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Dados de cada jogador ficam em users/{uid}. Só o próprio jogador lê e escreve.
const tvRef = doc(db, "tv", "state");
const displayRef = doc(db, "tv", "display");
function profileRef(uid) { return doc(db, "users", uid || auth.currentUser.uid); }

const gilFirebase = {
  app, auth, db,
  get user() { return auth.currentUser; },
  onUser(cb) { return onAuthStateChanged(auth, cb); },
  signUp: (email, senha) => createUserWithEmailAndPassword(auth, email, senha),
  signIn: (email, senha) => signInWithEmailAndPassword(auth, email, senha),
  signOut: () => signOut(auth),
  resetPassword: (email) => sendPasswordResetEmail(auth, email),
  async loadProfile() {
    if (!auth.currentUser) return null;
    const snap = await getDoc(profileRef());
    return snap.exists() ? snap.data() : null;
  },
  saveProfile(data) {
    return setDoc(profileRef(), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  },
  watchProfile(cb) { return onSnapshot(profileRef(), (s) => cb(s.exists() ? s.data() : null)); },

  // Modo TV (Host). Um documento só, tv/state, que a TV lê e o controlador escreve.
  // Qualquer visitante lê e escreve (sem login), limitado pelos campos em firestore.rules.
  serverTime: serverTimestamp,
  watchTV(cb, onErr) {
    return onSnapshot(tvRef, (s) => cb(s.exists() ? s.data({ serverTimestamps: "estimate" }) : null), onErr);
  },
  setTV(data) { return setDoc(tvRef, { ...data, updatedAt: serverTimestamp() }, { merge: true }); },
  // Modo Controle: ajustes de exibição da TV em tv/display { w, h, vol } (inteiros, em %).
  watchDisplay(cb, onErr) {
    return onSnapshot(displayRef, (s) => cb(s.exists() ? s.data() : null), onErr);
  },
  setDisplay(data) { return setDoc(displayRef, { ...data, updatedAt: serverTimestamp() }, { merge: true }); },
  // fn recebe o estado atual (ou null) e devolve os campos a gravar, ou null para não gravar.
  tvTransaction(fn) {
    return runTransaction(db, async (tx) => {
      const snap = await tx.get(tvRef);
      const patch = fn(snap.exists() ? snap.data() : null);
      if (!patch) return false;
      tx.set(tvRef, { ...patch, updatedAt: serverTimestamp() }, { merge: true });
      return true;
    });
  },
};

window.gilFirebase = gilFirebase;
window.dispatchEvent(new Event("gilfirebase-ready"));
export default gilFirebase;
