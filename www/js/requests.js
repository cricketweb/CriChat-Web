import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import { auth, db } from "./firebase.js";

import {
    collection,
    query,
    where,
    onSnapshot,
    doc,
    getDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const requestList = document.getElementById("requestList");

let currentUser = null;
function createChatId(uid1, uid2) {
    return [uid1, uid2].sort().join("_");
}

// ================================
// Authentication
// ================================

onAuthStateChanged(auth, (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    loadRequests();

});

// ================================
// Load Requests
// ================================

function loadRequests() {

    const q = query(
        collection(db, "contactRequests"),
        where("receiverId", "==", currentUser.uid),
        where("status", "==", "pending")
    );

    onSnapshot(q, async (snapshot) => {

        requestList.innerHTML = "";

        if (snapshot.empty) {

            requestList.innerHTML = `
                <div class="loading">
                    No Contact Requests
                </div>
            `;

            return;
        }

        for (const request of snapshot.docs) {

            const data = request.data();

            const userSnap = await getDoc(
                doc(db, "users", data.senderId)
            );

            if (!userSnap.exists()) continue;

            const user = userSnap.data();

            requestList.innerHTML += `
                <div class="request-item">

                    <img src="images/default-profile.png">

                    <div class="request-info">
                        <h3>${user.fullName}</h3>
                        <p>@${user.username}</p>
                    </div>

                    <div class="buttons">

                        <button
                            class="accept-btn"
                            data-request="${request.id}"
                            data-sender="${data.senderId}">
                            Accept
                        </button>

                        <button
                            class="reject-btn"
                            data-request="${request.id}">
                            Reject
                        </button>

                    </div>

                </div>
            `;
        }

    });

}

// ================================
// Accept / Reject Requests
// ================================

document.addEventListener("click", async (e) => {

    // Accept Request
    if (e.target.classList.contains("accept-btn")) {

        const requestId = e.target.dataset.request;
        const senderId = e.target.dataset.sender;

        try {

            await updateDoc(
                doc(db, "contactRequests", requestId),
                {
                    status: "accepted"
                }
            );

            // Receiver Contacts
            await setDoc(
                doc(db, "users", currentUser.uid, "contacts", senderId),
                {
                    uid: senderId,
                    createdAt: serverTimestamp()
                }
            );
            // Create Chat Automatically
const chatId = createChatId(currentUser.uid, senderId);

await setDoc(
    doc(db, "chats", chatId),
    {
        users: [currentUser.uid, senderId],
        lastMessage: "",
        updatedAt: serverTimestamp()
    },
    { merge: true }
);

            // Sender Contacts
            await setDoc(
                doc(db, "users", senderId, "contacts", currentUser.uid),
                {
                    uid: currentUser.uid,
                    createdAt: serverTimestamp()
                }
            );

            alert("Contact Added Successfully!");

        } catch (error) {

            console.error(error);
            alert("Failed to accept request.");

        }

    }

    // Reject Request
    if (e.target.classList.contains("reject-btn")) {

        const requestId = e.target.dataset.request;

        try {

            await deleteDoc(
                doc(db, "contactRequests", requestId)
            );

            alert("Request Rejected");

        } catch (error) {

            console.error(error);

        }

    }

});