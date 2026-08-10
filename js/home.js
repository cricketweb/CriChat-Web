// ================================
// Firebase Imports
// ================================
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";
import { auth, db } from "./firebase.js";

import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc,
    setDoc,
    addDoc,
    deleteDoc,
    serverTimestamp,
    onSnapshot,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
// ================================
// Elements
// ================================
const backToChatsBtn = document.getElementById("backToChatsBtn");
const chatArea = document.querySelector(".chat-area");
const userName = document.getElementById("userName");

const logoutBtn = document.getElementById("logoutBtn");

// ================================
// Status Elements
// ================================

const statusMenu = document.getElementById("statusMenu");

const statusArea = document.getElementById("statusArea");

const addStatusBtn = document.getElementById("addStatusBtn");

const statusModal = document.getElementById("statusModal");

const closeStatusModal =
    document.getElementById("closeStatusModal");

const statusText =
    document.getElementById("statusText");

const statusImageBtn =
    document.getElementById("statusImageBtn");

const statusImageInput =
    document.getElementById("statusImageInput");

const statusVideoBtn =
    document.getElementById("statusVideoBtn");

const statusVideoInput =
    document.getElementById("statusVideoInput");

const statusPreview =
    document.getElementById("statusPreview");

const publishStatusBtn =
    document.getElementById("publishStatusBtn");

const statusList =
    document.getElementById("statusList");

const myStatusText =
    document.getElementById("myStatusText");

const myStatusProfile =
    document.getElementById("myStatusProfile");

const newChatBtn = document.getElementById("newChatBtn");

const addContactMenu = document.getElementById("addContactMenu");

const requestMenu = document.getElementById("requestMenu");

console.log(requestMenu);

const closeModal = document.getElementById("closeModal");

const modal = document.getElementById("newChatModal");

const userList = document.getElementById("userList");

const chatUsers = document.getElementById("chatUsers");

const chatUserName = document.getElementById("chatUserName");

const chatStatus = document.getElementById("chatStatus");

const chatProfile = document.getElementById("chatProfile");

const settingsMenu = document.getElementById("settingsMenu");



const chatsMenu = document.getElementById("chatsMenu");

const blockUserBtn = document.getElementById("blockUserBtn");


const imageViewer = document.getElementById("imageViewer");
const viewerImage = document.getElementById("viewerImage");
const closeImageBtn = document.getElementById("closeImage");
function openImage(url){
    viewerImage.src = url;
    imageViewer.style.display = "flex";
}
window.openImage = openImage;

function closeImage(){
    imageViewer.style.display = "none";
}
closeImageBtn.addEventListener("click", closeImage);

imageViewer.addEventListener("click", (e) => {
    if(e.target === imageViewer){
        closeImage();
    }
});
const userProfile = document.getElementById("userProfile");
const imageBtn = document.getElementById("imageBtn");
const imageInput = document.getElementById("imageInput");
const CLOUD_NAME = "u02tjrez";
const UPLOAD_PRESET = "crichat_upload";
imageBtn.addEventListener("click", () => {
    imageInput.click();
});
imageInput.addEventListener("change", async () => {

    const file = imageInput.files[0];

    if (!file) return;

    if (!currentChatId || !currentReceiverId) {
        alert("Please select a chat first.");
        return;
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        console.log("Cloudinary Response:", data);

        if (!data.secure_url) {

            alert("Image upload failed!");
            console.log(data);
            return;

        }

        // Firebase me image message save karo
        await addDoc(
            collection(db, "chats", currentChatId, "messages"),
            {
                senderId: currentUser.uid,
                receiverId: currentReceiverId,
                image: data.secure_url,
                type: "image",
                createdAt: serverTimestamp()
            }
        );
        await setDoc(
    doc(db, "chats", currentChatId),
    {
        users: [currentUser.uid, currentReceiverId],
        lastMessage: "📷 Photo",
        updatedAt: serverTimestamp()
    },
    { merge: true }
);


        imageInput.value = "";

    } catch (err) {

        console.error(err);
        alert("Image upload failed!");

    }

});

closeImageBtn.addEventListener("click", () => {
    imageViewer.style.display = "none";
});

imageViewer.addEventListener("click",(e)=>{

    if(e.target===imageViewer){

        imageViewer.style.display="none";

    }

});
const videoBtn = document.getElementById("videoBtn");
const videoInput = document.getElementById("videoInput");
const sendingStatus = document.getElementById("sendingStatus");
videoBtn.addEventListener("click", () => {
    videoInput.click();
});

videoInput.addEventListener("change", async () => {

    const file = videoInput.files[0];

    if (!file) return;
    sendingStatus.textContent = "Sending...";
sendingStatus.style.display = "block";

    if (!currentChatId || !currentReceiverId) {
        alert("Please select a chat first.");
        return;
    }

    // Maximum 70 MB
    if (file.size > 70 * 1024 * 1024) {
        alert("Video must be less than 70 MB.");
        videoInput.value = "";
        sendingStatus.style.display = "none";
        return;
    }

    const formData = new FormData();

    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        console.log("Cloudinary Video Response:", data);

        if (!data.secure_url) {
            alert("Video upload failed!");
            console.log(data);
            return;
        }

        await addDoc(
            collection(db, "chats", currentChatId, "messages"),
            {
                senderId: currentUser.uid,
                receiverId: currentReceiverId,
                video: data.secure_url,
                type: "video",
                createdAt: serverTimestamp()
            }
        );

        await setDoc(
            doc(db, "chats", currentChatId),
            {
                users: [currentUser.uid, currentReceiverId],
                lastMessage: "🎥 Video",
                updatedAt: serverTimestamp()
            },
            { merge: true }
        );

        videoInput.value = "";

   } catch (error) {

    console.error(error);
    alert("Video upload failed!");

    sendingStatus.style.display = "none";

}

});

// ================================
// Current User
// ================================

let currentUser = null;

let currentChatId = null;

let currentReceiverId = null;

let unsubscribeMessages = null;

let unsubscribeChats = null;


// ================================
// Status Variables
// ================================

let selectedStatusFile = null;

let selectedStatusType = null;

let unsubscribeStatuses = null;

// ================================
// Authentication Check
// ================================

// ================================
// Authentication Check
// ================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;

    }

    currentUser = user;

    try {

        const userSnap = await getDoc(doc(db, "users", user.uid));

        if (userSnap.exists()) {

            const data = userSnap.data();

            userName.textContent = data.fullName;
            if (data.profileImage) {

    userProfile.src = data.profileImage;

}

        } else {

            userName.textContent = user.displayName || "User";

        }

        await loadUsers();

loadRecentChats();

loadStatuses();

    } catch (error) {

        console.error(error);

    }

});
   

// ================================
// Logout
// ================================

logoutBtn.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href = "login.html";

});

// ================================
// Modal
// ================================

newChatBtn.addEventListener("click", () => {

    modal.classList.add("active");

});
addContactMenu.addEventListener("click", () => {
    modal.classList.add("active");
});

requestMenu.addEventListener("click", () => {
    window.location.href = "requests.html";
});
settingsMenu.addEventListener("click", () => {
    window.location.href = "settings.html";
});
// ================================
// Open Status
// ================================

statusMenu.addEventListener("click", () => {

    // Chat list hide
    document.querySelector(".chat-list").style.display = "none";

    // Chat area hide
    document.querySelector(".chat-area").style.display = "none";

    // Status show
    statusArea.style.display = "block";

    // Active menu
    document.querySelectorAll(".menu-item").forEach(item => {
        item.classList.remove("active");
    });

    statusMenu.classList.add("active");

    // Load statuses
    loadStatuses();

});


// ================================
// Open Status Modal
// ================================

addStatusBtn.addEventListener("click", () => {

    statusModal.classList.add("active");

});


// ================================
// Close Status Modal
// ================================

closeStatusModal.addEventListener("click", () => {

    statusModal.classList.remove("active");

});


// ================================
// Status Image Button
// ================================

statusImageBtn.addEventListener("click", () => {

    statusImageInput.click();

});


// ================================
// Status Video Button
// ================================

statusVideoBtn.addEventListener("click", () => {

    statusVideoInput.click();

});
// ================================
// Publish Status
// ================================

publishStatusBtn.addEventListener(
    "click",
    async () => {

        if (!currentUser) {

            alert("Please login first.");

            return;

        }


        const text =
            statusText.value.trim();


        // Text aur media dono empty hain
        if (
            text === "" &&
            !selectedStatusFile
        ) {

            alert(
                "Please write something or select an image/video."
            );

            return;

        }


        publishStatusBtn.disabled = true;

        publishStatusBtn.textContent =
            "Publishing...";


        try {

            let mediaUrl = null;

            let type = "text";


            // --------------------------------
            // Upload Image / Video
            // --------------------------------

            if (selectedStatusFile) {

                const formData =
                    new FormData();


                formData.append(
                    "file",
                    selectedStatusFile
                );


                formData.append(
                    "upload_preset",
                    UPLOAD_PRESET
                );


                let uploadType = "image";


                if (
                    selectedStatusType === "video"
                ) {

                    uploadType = "video";

                }


                const response =
                    await fetch(

                        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${uploadType}/upload`,

                        {
                            method: "POST",
                            body: formData
                        }

                    );


                const data =
                    await response.json();


                console.log(
                    "Status Cloudinary:",
                    data
                );


                if (!data.secure_url) {

                    console.error(data);

                    throw new Error(
                        "Cloudinary upload failed."
                    );

                }


                mediaUrl =
                    data.secure_url;


                type =
                    selectedStatusType;

            }


            // --------------------------------
            // Save Status in Firestore
            // --------------------------------

            await addDoc(
                collection(db, "statuses"),
                {

                    userId:
                        currentUser.uid,

                    text:
                        text,

                    mediaUrl:
                        mediaUrl,

                    type:
                        type,

                    createdAt:
                        serverTimestamp()

                }
            );


            // --------------------------------
            // Reset
            // --------------------------------

            selectedStatusFile = null;

            selectedStatusType = null;

            statusText.value = "";

            statusPreview.innerHTML = "";


            statusImageInput.value = "";

            statusVideoInput.value = "";


            // Close modal
            statusModal.classList.remove(
                "active"
            );


            // Reload statuses
            await loadStatuses();


            alert(
                "Status published successfully!"
            );


        } catch (error) {

            console.error(
                "Publish status error:",
                error
            );

            alert(
                "Failed to publish status."
            );

        } finally {

            publishStatusBtn.disabled =
                false;

            publishStatusBtn.textContent =
                "Publish Status";

        }

    }
);

// ================================
// Status Image Select
// ================================

statusImageInput.addEventListener("change", (e) => {

    const file = e.target.files[0];

    if (!file) return;

    selectedStatusFile = file;

    selectedStatusType = "image";

    const url = URL.createObjectURL(file);

    statusPreview.innerHTML = `
        <img
            src="${url}"
            class="status-preview-image">
    `;

});


// ================================
// Status Video Select
// ================================

statusVideoInput.addEventListener("change", (e) => {

    const file = e.target.files[0];

    if (!file) return;

    selectedStatusFile = file;

    selectedStatusType = "video";

    const url = URL.createObjectURL(file);

    statusPreview.innerHTML = `
        <video
            src="${url}"
            class="status-preview-video"
            controls>
        </video>
    `;

});
// ================================
// Back To Chats
// ================================

chatsMenu.addEventListener("click", () => {

    // Status hide
    statusArea.style.display = "none";


    // Chat list show
    document.querySelector(".chat-list").style.display = "";


    // Chat area show
    document.querySelector(".chat-area").style.display = "";


    // Active menu
    document.querySelectorAll(".menu-item").forEach(item => {

        item.classList.remove("active");

    });


    chatsMenu.classList.add("active");

});


// ================================
// Return To Chats
// ================================

document
    .querySelector(".menu-item.active")
    ?.addEventListener("click", () => {

        showChatInterface();

    });



// ================================
// Show Chat Interface
// ================================

function showChatInterface() {

    document.querySelector(".chat-list").style.display = "";

    document.querySelector(".chat-area").style.display = "";

    statusArea.style.display = "none";

    document.querySelectorAll(".menu-item").forEach(item => {
        item.classList.remove("active");
    });

    const chatsMenu =
        document.querySelector(".menu-item");

    if (chatsMenu) {
        chatsMenu.classList.add("active");
    }
}


// ================================
// Load Statuses
// ================================

// ================================
// Load Statuses
// ================================

async function loadStatuses() {

    if (!currentUser) return;

    console.log("Loading statuses...");

    try {

        // --------------------------------
        // Current user's contacts
        // --------------------------------

        const contactsSnap = await getDocs(
            collection(
                db,
                "users",
                currentUser.uid,
                "contacts"
            )
        );

        const contactIds = new Set();

        contactsSnap.forEach((contactDoc) => {
            contactIds.add(contactDoc.id);
        });

        // Apna UID bhi include karo
        contactIds.add(currentUser.uid);


        // --------------------------------
        // Get all statuses
        // --------------------------------

        const statusesSnap = await getDocs(
            collection(db, "statuses")
        );


        const statuses = [];

        statusesSnap.forEach((statusDoc) => {

            const data = statusDoc.data();

            // Sirf apne contacts ke statuses
            if (!contactIds.has(data.userId)) {
                return;
            }

            // createdAt check
            if (!data.createdAt) {
                return;
            }

            const createdAt = data.createdAt.toDate();

            // 24 hours expiry
            const twentyFourHours =
                24 * 60 * 60 * 1000;

            if (
                Date.now() - createdAt.getTime()
                > twentyFourHours
            ) {
                return;
            }

            statuses.push({
                id: statusDoc.id,
                ...data
            });

        });


        // --------------------------------
        // Sort newest first
        // --------------------------------

        statuses.sort((a, b) => {

            return (
                b.createdAt.toDate().getTime()
                -
                a.createdAt.toDate().getTime()
            );

        });


        // --------------------------------
        // My Status
        // --------------------------------

        const myStatuses =
            statuses.filter(
                status =>
                    status.userId === currentUser.uid
            );


        if (myStatuses.length > 0) {

            const latestMyStatus =
                myStatuses[0];

            myStatusText.textContent =
                "Tap to view your status";

            if (latestMyStatus.mediaUrl) {

                myStatusProfile.src =
                    latestMyStatus.mediaUrl;

            }

        } else {

            myStatusText.textContent =
                "No status yet";

        }


        // --------------------------------
        // Recent Updates
        // --------------------------------

        const recentStatuses =
            statuses.filter(
                status =>
                    status.userId !== currentUser.uid
            );


        if (
            recentStatuses.length === 0
        ) {

            statusList.innerHTML = `
                <div class="loading-users">
                    No recent status updates
                </div>
            `;

            return;
        }


        statusList.innerHTML = "";


        // --------------------------------
        // Load user information
        // --------------------------------

        for (const status of recentStatuses) {

            const userSnap = await getDoc(
                doc(db, "users", status.userId)
            );

            if (!userSnap.exists()) continue;

            const userData =
                userSnap.data();


            const time =
                status.createdAt
                    .toDate()
                    .toLocaleString();


            // --------------------------------
            // Image Status
            // --------------------------------

            if (
                status.type === "image" &&
                status.mediaUrl
            ) {

                statusList.innerHTML += `

                    <div class="status-card">

                        <div class="status-card-header">

                            <img
                                src="${
                                    userData.profileImage ||
                                    "images/default-profile.png"
                                }"
                                class="status-user-image"
                            >

                            <div>

                                <h3>
                                    ${userData.fullName}
                                </h3>

                                <p>
                                    ${time}
                                </p>

                            </div>

                        </div>


                        ${
                            status.text
                            ?
                            `<p class="status-card-text">
                                ${status.text}
                            </p>`
                            :
                            ""
                        }


                        <img
                            src="${status.mediaUrl}"
                            class="status-media-image"
                            onclick="openImage('${status.mediaUrl}')"
                        >

                    </div>

                `;

            }


            // --------------------------------
            // Video Status
            // --------------------------------

            else if (
                status.type === "video" &&
                status.mediaUrl
            ) {

                statusList.innerHTML += `

                    <div class="status-card">

                        <div class="status-card-header">

                            <img
                                src="${
                                    userData.profileImage ||
                                    "images/default-profile.png"
                                }"
                                class="status-user-image"
                            >

                            <div>

                                <h3>
                                    ${userData.fullName}
                                </h3>

                                <p>
                                    ${time}
                                </p>

                            </div>

                        </div>


                        ${
                            status.text
                            ?
                            `<p class="status-card-text">
                                ${status.text}
                            </p>`
                            :
                            ""
                        }


                        <video
                            src="${status.mediaUrl}"
                            class="status-media-video"
                            controls
                            playsinline
                        ></video>

                    </div>

                `;

            }


            // --------------------------------
            // Text Only Status
            // --------------------------------

            else {

                statusList.innerHTML += `

                    <div class="status-card">

                        <div class="status-card-header">

                            <img
                                src="${
                                    userData.profileImage ||
                                    "images/default-profile.png"
                                }"
                                class="status-user-image"
                            >

                            <div>

                                <h3>
                                    ${userData.fullName}
                                </h3>

                                <p>
                                    ${time}
                                </p>

                            </div>

                        </div>


                        <div class="text-status">

                            ${status.text || ""}

                        </div>

                    </div>

                `;

            }

        }

    } catch (error) {

        console.error(
            "Load statuses error:",
            error
        );

        statusList.innerHTML = `
            <div class="loading-users">
                Failed to load statuses
            </div>
        `;

    }

}
closeModal.addEventListener("click", () => {

    modal.classList.remove("active");

});
// ================================
// Load Users
// ================================

async function loadUsers() {

    userList.innerHTML = `
        <div class="loading-users">
            Loading Contacts...
        </div>
    `;

    userList.innerHTML = "";

    // Sirf current user ke contacts load karo
    const contactsSnap = await getDocs(
        collection(db, "users", currentUser.uid, "contacts")
    );

    if (contactsSnap.empty) {

        userList.innerHTML = `
            <div class="loading-users">
                No Contacts Yet
            </div>
        `;

        return;

    }

    for (const contact of contactsSnap.docs) {

        const contactId = contact.id;

        const userSnap = await getDoc(
            doc(db, "users", contactId)
        );

        if (!userSnap.exists()) continue;

        const userData = userSnap.data();

        userList.innerHTML += `

        <div class="user-item"
     data-id="${userData.uid}"
     data-name="${userData.fullName}"
     data-username="${userData.username}">

    <img src="${userData.profileImage || 'images/default-profile.png'}">

    <div class="user-info">

        <h3>${userData.fullName}</h3>

        <p>@${userData.username}</p>

    </div>

    <button
        class="add-contact-btn"
        data-id="${userData.uid}"
        data-name="${userData.fullName}">
        Add
    </button>

</div>

        `;

    }

}
async function showAllUsers() {

    userList.innerHTML = "";

    const querySnapshot = await getDocs(collection(db, "users"));

    const addedUsers = new Set();

    querySnapshot.forEach((userDoc) => {

        const userData = userDoc.data();

        if (userData.uid === currentUser.uid) return;

        // Duplicate user skip
        if (addedUsers.has(userData.uid)) return;

        addedUsers.add(userData.uid);

        userList.innerHTML += `
        <div class="user-item"
             data-id="${userData.uid}"
             data-name="${userData.fullName}">

            <div class="user-info">
                <img src="${userData.profileImage || 'images/default-profile.png'}">
                <div>
                    <h3>${userData.fullName}</h3>
                    <p>@${userData.username}</p>
                </div>
            </div>

            <button class="send-request-btn"
                    data-id="${userData.uid}">
                Send Request
            </button>

        </div>
        `;
    });
}



// ================================
// Search Users
// ================================

const searchUser = document.getElementById("searchUser");

searchUser.addEventListener("input", async () => {

    const value = searchUser.value.trim().toLowerCase();

    // Jab kuch type na kiya ho
    if (value === "") {

        userList.innerHTML = "";

        return;
    }

    // Sirf poora naam ya poora username match hoga
    const querySnapshot = await getDocs(
        collection(db, "users")
    );

    userList.innerHTML = "";

    let foundUser = false;

    querySnapshot.forEach((userDoc) => {

        const userData = userDoc.data();

        // Apna account skip karo
        if (userData.uid === currentUser.uid) return;

        const fullName = (userData.fullName || "")
            .trim()
            .toLowerCase();

        const username = (userData.username || "")
            .trim()
            .toLowerCase();

        // Exact full name ya exact username
        if (fullName === value || username === value) {

            foundUser = true;

            userList.innerHTML += `
                <div class="user-item">

                    <div class="user-info">

                        <img
                            src="${userData.profileImage || 'images/default-profile.png'}">

                        <div>
                            <h3>${userData.fullName}</h3>
                            <p>@${userData.username}</p>
                        </div>

                    </div>

                    <button
                        class="send-request-btn"
                        data-id="${userData.uid}">
                        Send Request
                    </button>

                </div>
            `;
        }

    });

    // Agar exact match nahi mila
    if (!foundUser) {

        userList.innerHTML = `
            <div class="loading-users">
                No User Found
            </div>
        `;

    }

});

// ================================
// Create Chat ID
// ================================

function createChatId(uid1, uid2) {

    return [uid1, uid2].sort().join("_");

}

// ================================
// Select User
// ================================
document.addEventListener("click", (e) => {

    const recentChat = e.target.closest(".recent-chat");

    if (!recentChat) return;

    const receiverId = recentChat.dataset.id;

    const receiverName = recentChat.dataset.name;

    const chatId = createChatId(
        currentUser.uid,
        receiverId
    );

    openChat(chatId, receiverId, receiverName);

});
document.addEventListener("click", (e) => {

    if (e.target.classList.contains("send-request-btn")) return;

    const item = e.target.closest(".user-item");

    if (!item) return;

    const receiverId = item.dataset.id;
    const receiverName = item.dataset.name;

    const chatId = createChatId(currentUser.uid, receiverId);

    openChat(chatId, receiverId, receiverName);

});
// ================================
// Chat Variables
// ================================


// ================================
// Open Selected Chat
// ================================

function openChat(chatId, receiverId, receiverName) {
    currentChatId = chatId;
    currentReceiverId = receiverId;

    chatUserName.textContent = receiverName;
    chatStatus.textContent = "Online";

    getDoc(doc(db, "users", receiverId)).then((snap) => {
        if (snap.exists()) {
            const data = snap.data();
            chatProfile.src = data.profileImage || "images/default-profile.png";
        }
    });

    chatMessages.innerHTML = "";
    loadMessages(chatId);


    if (window.innerWidth <= 768 && chatArea) {
        chatArea.classList.add("active-mobile");
    }
}
// ================================
// Message Input
// ================================

const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const chatMessages = document.getElementById("chatMessages");

const emojiBtn = document.getElementById("emojiBtn");

sendBtn.addEventListener("click", () => {

    sendMessage();

});
function loadMessages(chatId) {

    if (unsubscribeMessages) {

        unsubscribeMessages();

    }

    const q = query(
        collection(db, "chats", chatId, "messages"),
        orderBy("createdAt", "asc")
    );

    unsubscribeMessages = onSnapshot(q, (snapshot) => {

        console.log(snapshot.size);

        chatMessages.innerHTML = "";

        snapshot.forEach((doc) => {

            const message = doc.data();
            if (
    message.receiverId === currentUser.uid &&
    message.status !== "seen"
) {
    

    updateDoc(
        doc.ref,
        {
            status: "seen"
        }
    ).catch((error) => {

        console.error(
            "Message status update failed:",
            error
        );

    });

}

            const div = document.createElement("div");

            if (message.senderId === currentUser.uid) {

                div.className = "message sent";

            } else {

                div.className = "message received";

            }

            if (message.type === "video" && message.video) {

    div.innerHTML = `
        <div class="bubble video-bubble">
            <video
                src="${message.video}"
                class="message-video"
                controls
                playsinline
                preload="metadata">
            </video>
        </div>
    `;

} else if (message.type === "image" && message.image) {

    div.innerHTML = `
        <div class="bubble image-bubble">
            <img
                src="${message.image}"
                class="message-image"
                onclick="openImage('${message.image}')">
        </div>
    `;

} else {

    let tick = "";

    if (message.senderId === currentUser.uid) {

        if (message.status === "seen") {

            tick = `<span class="message-ticks seen">✓✓</span>`;

        } else if (message.status === "delivered") {

            tick = `<span class="message-ticks">✓✓</span>`;

        } else {

            tick = `<span class="message-ticks">✓</span>`;

        }

    }

    div.innerHTML = `
        <div class="bubble">
            <span>${message.text || ""}</span>
            ${tick}
        </div>
    `;

}

            chatMessages.appendChild(div);

        });

        chatMessages.scrollTop = chatMessages.scrollHeight;

    });


}
messageInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        sendMessage();

    }

});
// ================================
// Voice Call
// ================================

document.getElementById("voiceCallBtn")
.addEventListener("click", () => {

    alert("Voice Call feature coming soon.");

});

// ================================
// Video Call
// ================================

document.getElementById("videoCallBtn")
.addEventListener("click", () => {

    alert("Video Call feature coming soon.");

});

// ================================
// Close Modal Outside Click
// ================================

window.addEventListener("click", (e) => {

    if (e.target === modal) {

        modal.classList.remove("active");

    }

});
// ================================
// Chat Listener
// ================================

// ================================
// Send Message
// ================================

// ================================
// Send Message
// ================================

async function sendMessage() {

    const text = messageInput.value.trim();

    if (text === "") return;

    if (!currentChatId) {

        alert("Please select a user first.");

        return;

    }

    const blockedSnap = await getDoc(
        doc(
            db,
            "users",
            currentUser.uid,
            "blockedUsers",
            currentReceiverId
        )
    );

    console.log("Current User:", currentUser.uid);
    console.log("Current Receiver:", currentReceiverId);
    console.log("Blocked Exists:", blockedSnap.exists());

    if (blockedSnap.exists()) {

        alert("You have blocked this user.");

        return;

    }

    const blockedByReceiver = await getDoc(
        doc(
            db,
            "users",
            currentReceiverId,
            "blockedUsers",
            currentUser.uid
        )
    );

    if (blockedByReceiver.exists()) {

        alert("You are blocked by this user.");

        return;

    }

    try {

        await addDoc(
            collection(
                db,
                "chats",
                currentChatId,
                "messages"
            ),
            {
                senderId: currentUser.uid,
                receiverId: currentReceiverId,
                text: text,

                // Message status
                status: "sent",

                createdAt: serverTimestamp()
            }
        );

        await setDoc(
            doc(
                db,
                "chats",
                currentChatId
            ),
            {
                users: [
                    currentUser.uid,
                    currentReceiverId
                ],

                lastMessage: text,

                updatedAt: serverTimestamp()
            },
            { merge: true }
        );

        messageInput.value = "";

    } catch (error) {

        console.error(error);

        alert("Failed to send message.");

    }

}
// ================================
// Load Recent Chats
// ================================


function loadRecentChats() {

    if (unsubscribeChats) {
        unsubscribeChats();
    }

    const q = query(
        collection(db, "chats"),
        orderBy("updatedAt", "desc")
    );

    unsubscribeChats = onSnapshot(q, async (snapshot) => { 

        chatUsers.innerHTML = "";
        

        const addedUsers = [];

        if (snapshot.empty) {

            chatUsers.innerHTML = `
                <div class="empty-chat">
                    <i class="fa-regular fa-comments"></i>
                    <h2>No Chats Yet</h2>
                    <p>Start a new conversation.</p>
                </div>
            `;

            return;

        }

        for (const chatDoc of snapshot.docs) {
            console.log(chatDoc.id);

            const chat = chatDoc.data();

            if (!chat.users.includes(currentUser.uid)) continue;

            const otherUserId = chat.users.find(
                uid => uid !== currentUser.uid
            );
            console.log("Other User:", otherUserId);

console.log("Added Users Before:", addedUsers);

            // Duplicate user ko skip karo
            if (addedUsers.includes(otherUserId)) continue;

            addedUsers.push(otherUserId);
            console.log("Added Users After:", addedUsers);

            const userSnap = await getDoc(doc(db, "users", otherUserId));

            if (!userSnap.exists()) continue;

            const user = userSnap.data();

           chatUsers.innerHTML += `
<div class="user-item recent-chat"
     data-id="${otherUserId}"
     data-name="${user.fullName}">

    <img src="${user.profileImage || 'images/default-profile.png'}">

    <div class="chat-info">
        <h3>${user.fullName}</h3>
        <p>${chat.lastMessage || ""}</p>
    </div>

    <button
        class="delete-chat-btn"
        data-chat="${chatDoc.id}">
        <i class="fa-solid fa-trash"></i>
    </button>

</div>
`;    }

});

}
// ================================
// Search Recent Chats
// ================================

const chatSearch = document.getElementById("chatSearch");

chatSearch.addEventListener("input", () => {

    const searchValue = chatSearch.value.trim().toLowerCase();

    const recentChats = document.querySelectorAll(
        "#chatUsers .recent-chat"
    );

    recentChats.forEach((chat) => {

        const name = (
            chat.dataset.name || ""
        ).toLowerCase();

        if (name.includes(searchValue)) {

            chat.style.display = "flex";

        } else {

            chat.style.display = "none";

        }

    });

});
// ================================
// Send Contact Request
// ================================

document.addEventListener("click", async (e) => {

    if(!e.target.classList.contains("send-request-btn")) return;

    const receiverId = e.target.dataset.id;

    try{

        await addDoc(collection(db,"contactRequests"),{

            senderId: currentUser.uid,
            receiverId: receiverId,
            status:"pending",
            createdAt: serverTimestamp()

        });

        e.target.innerText = "Request Sent";
        e.target.disabled = true;

    }catch(error){

        console.log(error);
        alert("Failed");

    }

});
// ================================
// Block User
// ================================

blockUserBtn.addEventListener("click", async () => {

    if (!currentReceiverId) {
        alert("Select a chat first.");
        return;
    }

    const ok = confirm("Block this user?");

    if (!ok) return;

    try {

        await setDoc(
            doc(db, "users", currentUser.uid, "blockedUsers", currentReceiverId),
            {
                uid: currentReceiverId,
                blockedAt: serverTimestamp()
            }
        );

        alert("User Blocked Successfully");

    } catch (error) {

        console.error(error);
        alert("Failed to block user");

    }

});
document.addEventListener("click", async (e) => {

    if (!e.target.closest(".delete-chat-btn")) return;

    const chatId = e.target.closest(".delete-chat-btn").dataset.chat;

    const ok = confirm("Delete this chat?");

    if (!ok) return;

    document.addEventListener("click", async (e) => {

    const btn = e.target.closest(".delete-chat-btn");

    if (!btn) return;

    const chatId = btn.dataset.chat;

    const ok = confirm("Delete this chat?");

    if (!ok) return;

    try {

        await deleteDoc(doc(db, "chats", chatId));

        alert("Chat Deleted");

    } catch (error) {

        console.log(error);

        alert("Failed");

    }

});

});
// ================================
// Image Button
// ================================


// ================================
// Emoji Button
// ================================

emojiBtn.addEventListener("click", () => {

    messageInput.value += "😊";

});
// Step 3: Back Button Click Event Listener
if (backToChatsBtn) {
    backToChatsBtn.addEventListener("click", () => {
        if (chatArea) {
            chatArea.classList.remove("active-mobile");
        }
    });
}
// ================================
// End of home.js
// ================================