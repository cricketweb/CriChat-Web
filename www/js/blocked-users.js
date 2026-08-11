import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const blockedList = document.getElementById("blockedList");
const backBtn = document.getElementById("backBtn");

let currentUser = null;

// ================================
// Authentication
// ================================

onAuthStateChanged(auth, (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    loadBlockedUsers();

});

// ================================
// Load Blocked Users
// ================================

async function loadBlockedUsers() {

    blockedList.innerHTML = `<div class="loading">Loading...</div>`;

    const snapshot = await getDocs(
        collection(db, "users", currentUser.uid, "blockedUsers")
    );

    if (snapshot.empty) {

        blockedList.innerHTML = `
            <div class="loading">
                No Blocked Users
            </div>
        `;

        return;

    }

    blockedList.innerHTML = "";

    for (const block of snapshot.docs) {

        const uid = block.id;

        const userSnap = await getDoc(doc(db, "users", uid));

        if (!userSnap.exists()) continue;

        const user = userSnap.data();

        blockedList.innerHTML += `
        <div class="user-item">

            <div class="user-left">

                <img src="images/default-profile.png">

                <div>
                    <h3>${user.fullName}</h3>
                    <p>@${user.username}</p>
                </div>

            </div>

            <button
                class="unblock-btn"
                data-id="${uid}">
                Unblock
            </button>

        </div>
        `;
    }

}

// ================================
// Unblock User
// ================================

document.addEventListener("click", async (e) => {

    if (!e.target.classList.contains("unblock-btn")) return;

    const uid = e.target.dataset.id;

    await deleteDoc(
        doc(db, "users", currentUser.uid, "blockedUsers", uid)
    );

    loadBlockedUsers();

});

// ================================
// Back Button
// ================================

backBtn.addEventListener("click", () => {

    window.location.href = "settings.html";

});