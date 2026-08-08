// ================================
// Firebase Imports
// ================================

import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

// ================================
// Signup
// ================================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const username = document.getElementById("username").value.trim().toLowerCase();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {

            alert("Passwords do not match.");
            return;

        }

        if (password.length < 6) {

            alert("Password must be at least 6 characters.");
            return;

        }

        try {

            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = userCredential.user;

            await updateProfile(user, {
                displayName: fullName
            });

            await setDoc(doc(db, "users", user.uid), {

                uid: user.uid,
                fullName: fullName,
                username: username,
                email: email,
                photo: "",
                bio: "",
                online: true,
                createdAt: serverTimestamp()

            });

            alert("Account Created Successfully!");

            window.location.href = "home.html";

        }

        catch (error) {

            alert(error.message);

        }

    });

}

// ================================
// Login
// ================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        try {

            await signInWithEmailAndPassword(auth, email, password);

            alert("Login Successful!");

            window.location.href = "home.html";

        }

        catch (error) {

            alert(error.message);

        }

    });

}