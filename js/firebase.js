// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

import { getStorage } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-storage.js";

// Firebase Config

const firebaseConfig = {

  apiKey: "AIzaSyAxya6_cwY4MpjzUyG87_vaZFQwEFJRiws",

  authDomain: "crichat-c5b7e.firebaseapp.com",

  projectId: "crichat-c5b7e",

  storageBucket: "crichat-c5b7e.firebasestorage.app",

  messagingSenderId: "433016283229",

  appId: "1:433016283229:web:1b8a1d1608a9a255c76db4"

};

// Initialize Firebase

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export const storage = getStorage(app);