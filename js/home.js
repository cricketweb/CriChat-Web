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
    orderBy,
    where
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

// ================================================
// Smart Notification Permission & Ringtone System
// ================================================

function initNotificationPermission() {
    const modal = document.getElementById("notifPermissionModal");
    const enableBtn = document.getElementById("enableNotifBtn");
    const dismissBtn = document.getElementById("dismissNotifBtn");

    if (!("Notification" in window)) return;

    if (Notification.permission === "default") {
        if (modal) modal.style.display = "flex";
    }

    if (enableBtn) {
        enableBtn.addEventListener("click", () => {
            Notification.requestPermission().then((permission) => {
                if (modal) modal.style.display = "none";
                if (permission === "granted") {
                    playNotificationSound();
                }
            });
        });
    }

    if (dismissBtn) {
        dismissBtn.addEventListener("click", () => {
            if (modal) modal.style.display = "none";
        });
    }
}

document.addEventListener("DOMContentLoaded", initNotificationPermission);
if (document.readyState === "complete" || document.readyState === "interactive") {
    initNotificationPermission();
}
// ================================================
// Notification & Ringtone System
// ================================================

// Notification Permission Ask
if ("Notification" in window) {
    if (Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
    }
}

// Notification Sound Play Function
function playNotificationSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc1.type = "sine";
        osc2.type = "sine";

        osc1.frequency.setValueAtTime(880, audioCtx.currentTime);
        osc2.frequency.setValueAtTime(1320, audioCtx.currentTime);

        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(audioCtx.currentTime + 0.35);
        osc2.stop(audioCtx.currentTime + 0.35);
    } catch (e) {
        console.log("Audio notification error:", e);
    }
}

// Full Notification Banner Show Function
function showInAppNotificationBanner(title, message, userImg) {
    const banner = document.getElementById("topNotificationBanner");
    const bannerImg = document.getElementById("notifUserImg");
    const bannerTitle = document.getElementById("notifTitle");
    const bannerMessage = document.getElementById("notifMessage");

    if (!banner) return;

    if (bannerImg) bannerImg.src = userImg || 'images/default-profile.png';
    if (bannerTitle) bannerTitle.textContent = title || "New Message";
    if (bannerMessage) bannerMessage.textContent = message || "You received a new message";

    banner.classList.add("show");

    // Sound alert trigger
    playNotificationSound();

    // Background System Popup
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
        new Notification(title, {
            body: message,
            icon: userImg || 'images/default-profile.png'
        });
    }

    // Auto Hide Banner after 4 Seconds
    setTimeout(() => {
        banner.classList.remove("show");
    }, 4000);
}

// ================================
// Elements
// ================================
// ================================
// Status Viewer Elements
// ================================
const statusViewerModal = document.getElementById("statusViewerModal");
const closeStatusViewer = document.getElementById("closeStatusViewer");
const statusViewerUserImg = document.getElementById("statusViewerUserImg");
const statusViewerUserName = document.getElementById("statusViewerUserName");
const statusViewerTime = document.getElementById("statusViewerTime");
const statusViewerBody = document.getElementById("statusViewerBody");
const backToChatsBtn = document.getElementById("backToChatsBtn");
const chatArea = document.querySelector(".chat-area");
const userName = document.getElementById("userName");

const logoutBtn = document.getElementById("logoutBtn");

// ================================
// Status Logic with WhatsApp Privacy & 24h Expiry
// ================================s

const statusArea = document.getElementById("statusArea");
const addStatusBtn = document.getElementById("addStatusBtn");
const statusFileInput = document.getElementById("statusFileInput");
const statusList = document.getElementById("statusList");
const myStatusText = document.getElementById("myStatusText");
const myStatusProfile = document.getElementById("myStatusProfile");
const myStatusRing = document.getElementById("myStatusRing");

// Upload Status Fix - Multi-Status Upload Supported
if (addStatusBtn && statusFileInput) {
    addStatusBtn.addEventListener("click", () => {
        statusFileInput.value = ""; // Clear previous selection so change event fires every time
        statusFileInput.click();
    });

    statusFileInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 70 * 1024 * 1024) {
            alert("File size must be under 70MB");
            statusFileInput.value = "";
            return;
        }

        // Show Uploading Toast Notification
        let progressToast = document.getElementById("statusUploadToast");
        if (!progressToast) {
            progressToast = document.createElement("div");
            progressToast.id = "statusUploadToast";
            progressToast.style.cssText = "position:fixed; top:20px; right:20px; background:#075e54; color:white; padding:12px 20px; border-radius:8px; z-index:10000; font-weight:bold; box-shadow:0 4px 12px rgba(0,0,0,0.3);";
            document.body.appendChild(progressToast);
        }
        progressToast.style.display = "block";
        progressToast.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Status uploading... 0%`;

        try {
            // Upload File with Percentage Progress
            const mediaUrl = await uploadToCloudinaryWithProgress(file, (percent) => {
                progressToast.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Status uploading... ${percent}%`;
            });

            if (!mediaUrl) throw new Error("Upload failed");

            // Save Status Document to Firestore
            await addDoc(collection(db, "statuses"), {
                userId: currentUser.uid,
                userName: currentUser.displayName || userName.textContent || "User",
                userProfile: userProfile.src || "images/default-profile.png",
                mediaUrl: mediaUrl,
                type: file.type.startsWith("video") ? "video" : "image",
                createdAt: serverTimestamp(),
                createdAtMs: Date.now()
            });

            progressToast.style.background = "#25D366";
            progressToast.innerHTML = `<i class="fa-solid fa-check"></i> Status uploaded!`;
            setTimeout(() => { 
                progressToast.style.display = "none"; 
                progressToast.style.background = "#075e54"; 
            }, 2500);

            // Refresh Status List
            await loadStatuses();

        } catch (error) {
            console.error("Status Upload Error:", error);
            progressToast.style.background = "#d32f2f";
            progressToast.innerHTML = `<i class="fa-solid fa-xmark"></i> Failed to upload`;
            setTimeout(() => { 
                progressToast.style.display = "none"; 
                progressToast.style.background = "#075e54"; 
            }, 3000);
        } finally {
            // CRITICAL FIX: Reset input value so you can upload multiple statuses one after another
            statusFileInput.value = "";
        }
    });
}

// XHR Helper for Upload Progress Percentage
function uploadToCloudinaryWithProgress(file, onProgress) {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);

        const resourceType = file.type.startsWith("video") ? "video" : "image";
        const xhr = new XMLHttpRequest();

        xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                if (onProgress) onProgress(percent);
            }
        };

        xhr.onload = () => {
            if (xhr.status === 200) {
                const res = JSON.parse(xhr.responseText);
                resolve(res.secure_url);
            } else {
                reject(new Error("Upload failed"));
            }
        };

        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.send(formData);
    });
}

// Load Statuses - Show ONLY Current User's Statuses
async function loadStatuses() {
    if (!currentUser) return;

    try {
        console.log("🔍 Loading statuses ONLY for logged-in user:", currentUser.uid);

        // 1. Fetch ONLY Logged-in User's Statuses from Firestore
        const statusesRef = collection(db, "statuses");
        const q = query(
            statusesRef, 
            where("userId", "==", currentUser.uid)
        );
        const snapshot = await getDocs(q);

        let myStatuses = [];

        snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            myStatuses.push({
                id: docSnap.id,
                ...data,
                createdAtMs: data.createdAt ? data.createdAt.toMillis() : (data.createdAtMs || Date.now())
            });
        });

        // Client-side sorting (Newest Status First)
        myStatuses.sort((a, b) => b.createdAtMs - a.createdAtMs);

        console.log(`📊 Total statuses found for user (${currentUser.uid}):`, myStatuses.length);

        // 2. Update Top "My Status" Card Header
        const myStatusCard = document.getElementById("myStatusCard");
        const statusCountText = document.querySelector("#myStatusCard .status-count") || document.getElementById("myStatusCount");
        const myStatusImg = document.querySelector("#myStatusCard img") || document.getElementById("myStatusImg");

        if (myStatuses.length > 0) {
            if (statusCountText) statusCountText.textContent = `${myStatuses.length} status update${myStatuses.length > 1 ? 's' : ''}`;
            if (myStatusImg && myStatuses[0].mediaUrl) myStatusImg.src = myStatuses[0].mediaUrl;

            if (myStatusCard) {
                myStatusCard.onclick = () => openStatusViewer(myStatuses, 0);
            }
        } else {
            if (statusCountText) statusCountText.textContent = "No status uploaded yet";
            if (myStatusCard) {
                myStatusCard.onclick = () => {
                    if (statusFileInput) statusFileInput.click();
                };
            }
        }

        // 3. Render Status List under "Recent Updates" Section
        // Searching for potential list container IDs in your layout
        const statusListContainer = document.getElementById("recentStatusList") 
            || document.getElementById("recentUpdatesContainer") 
            || document.getElementById("statusList")
            || document.querySelector(".status-list")
            || document.querySelector("#statusArea .card:last-child")
            || document.querySelector("#statusArea > div:last-child");

        if (statusListContainer) {
            statusListContainer.innerHTML = "";

            if (myStatuses.length === 0) {
                statusListContainer.innerHTML = `
                    <div style="text-align:center; padding:40px 20px; color:#8696a0;">
                        <i class="fa-solid fa-photo-film" style="font-size:40px; margin-bottom:10px; opacity:0.5;"></i>
                        <div>You have not uploaded any status yet</div>
                    </div>`;
            } else {
                myStatuses.forEach((statusItem, index) => {
                    const viewsCount = statusItem.views ? Object.keys(statusItem.views).length : 0;
                    
                    const item = document.createElement("div");
                    item.className = "status-item";
                    item.style.cssText = "display:flex; align-items:center; gap:12px; padding:12px; cursor:pointer; border-bottom:1px solid rgba(255,255,255,0.08); transition: background 0.2s;";
                    
                    let mediaThumbnail = statusItem.type === 'video'
                        ? `<div style="width:48px; height:48px; border-radius:8px; background:#111; display:flex; align-items:center; justify-content:center; color:#25D366; font-size:20px;"><i class="fa-solid fa-video"></i></div>`
                        : `<img src="${statusItem.mediaUrl || 'images/default-profile.png'}" style="width:48px; height:48px; border-radius:8px; object-fit:cover;">`;

                    item.innerHTML = `
                        ${mediaThumbnail}
                        <div style="flex:1;">
                            <div style="font-weight:600; color:#e9edef; font-size:15px;">
                                ${statusItem.type === 'video' ? 'Video Status' : statusItem.type === 'image' ? 'Image Status' : 'Text Status'}
                            </div>
                            <div style="font-size:12px; color:#8696a0; display:flex; gap:12px; margin-top:4px;">
                                <span><i class="fa-regular fa-clock"></i> ${new Date(statusItem.createdAtMs).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                <span><i class="fa-regular fa-eye"></i> ${viewsCount} views</span>
                            </div>
                        </div>
                        <button class="delete-my-status-btn" style="background:none; border:none; color:#ff5252; padding:8px; cursor:pointer; font-size:16px;" title="Delete Status">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    `;

                    // Click item to play/view status
                    item.onclick = (e) => {
                        if (e.target.closest('.delete-my-status-btn')) return;
                        openStatusViewer(myStatuses, index);
                    };

                    // Delete Status Button Logic
                    const deleteBtn = item.querySelector('.delete-my-status-btn');
                    deleteBtn.onclick = async (e) => {
                        e.stopPropagation();
                        if (confirm("Are you sure you want to delete this status?")) {
                            try {
                                await deleteDoc(doc(db, "statuses", statusItem.id));
                                await loadStatuses(); // Refresh list after delete
                            } catch (err) {
                                console.error("Error deleting status:", err);
                                alert("Failed to delete status.");
                            }
                        }
                    };

                    statusListContainer.appendChild(item);
                });
            }
        } else {
            console.warn("⚠️ Status List Container Not Found in HTML!");
        }

    } catch (error) {
        console.error("Error loading user statuses:", error);
    }
}
// ================================================
// WhatsApp Status Viewer Engine (Complete & Fixed)
// ================================================
let currentStatusList = [];
let currentStatusIndex = 0;
let statusTimer = null;

// Function to view status sequence
async function openStatusViewer(statuses, startIndex = 0) {
    if (!statusViewerModal || !statuses) return;

    currentStatusList = Array.isArray(statuses) ? statuses : [statuses];
    if (currentStatusList.length === 0) return;

    currentStatusIndex = startIndex;
    statusViewerModal.style.display = "flex";
    renderCurrentStatus();
}

// Render status item with Delete Option & Clickable Views
async function renderCurrentStatus() {
    clearTimeout(statusTimer);
    if (!statusViewerModal) return;

    const status = currentStatusList[currentStatusIndex];
    if (!status) return;

    let isMyStatus = currentUser && status.userId === currentUser.uid;

    // 1. User Header Details with Trash / Delete Button
    if (statusViewerUserImg) statusViewerUserImg.src = status.userProfile || "images/default-profile.png";
    if (statusViewerUserName) statusViewerUserName.textContent = status.userName || "User";
    
    if (statusViewerTime) {
        statusViewerTime.textContent = status.createdAtMs 
            ? new Date(status.createdAtMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : "Just now";
    }

    // Add Delete Trash Button to Header if it's My Status
    let headerContainer = statusViewerUserName?.parentElement?.parentElement;
    if (headerContainer) {
        let existingDeleteBtn = document.getElementById("statusDeleteBtn");
        if (existingDeleteBtn) existingDeleteBtn.remove();

        if (isMyStatus) {
            const deleteIcon = document.createElement("button");
            deleteIcon.id = "statusDeleteBtn";
            deleteIcon.innerHTML = `<i class="fa-solid fa-trash" style="color:#ff5252; font-size:18px;"></i>`;
            deleteIcon.style.cssText = "background:none; border:none; cursor:pointer; padding:8px; margin-left:auto; z-index:20;";
            deleteIcon.title = "Delete Status";
            
            deleteIcon.onclick = async (e) => {
                e.stopPropagation();
                if (!confirm("Are you sure you want to delete this status?")) return;
                
                try {
                    await deleteDoc(doc(db, "statuses", status.id));
                    alert("Status deleted!");
                    
                    // Remove deleted status from list
                    currentStatusList.splice(currentStatusIndex, 1);
                    if (currentStatusList.length === 0) {
                        closeStatusViewerModal();
                    } else {
                        if (currentStatusIndex >= currentStatusList.length) currentStatusIndex = currentStatusList.length - 1;
                        renderCurrentStatus();
                    }
                    await loadStatuses();
                } catch (err) {
                    console.error("Delete error:", err);
                    alert("Failed to delete status.");
                }
            };
            
            // Append next to user details in header
            if (closeStatusViewer) {
                closeStatusViewer.parentNode.insertBefore(deleteIcon, closeStatusViewer);
            }
        }
    }

    // 2. Track Views (WhatsApp Seen Feature)
    if (currentUser && status.id && !isMyStatus) {
        try {
            const statusRef = doc(db, "statuses", status.id);
            await updateDoc(statusRef, {
                [`views.${currentUser.uid}`]: true
            });
        } catch (err) {
            console.log("View tracking err:", err);
        }
    }

    // 3. Render Top Progress Bars
    let progressBarsHTML = `<div class="status-progress-container" style="display:flex; gap:4px; position:absolute; top:10px; left:10px; right:10px; z-index:10;">`;
    currentStatusList.forEach((_, idx) => {
        let fillWidth = "0%";
        if (idx < currentStatusIndex) fillWidth = "100%";
        else if (idx === currentStatusIndex) fillWidth = "100%";

        progressBarsHTML += `
            <div style="flex:1; height:3px; background:rgba(255,255,255,0.3); border-radius:2px; overflow:hidden;">
                <div id="progBar_${idx}" style="height:100%; width:${fillWidth}; background:white; transition: ${idx === currentStatusIndex ? 'width 5s linear' : 'none'};"></div>
            </div>`;
    });
    progressBarsHTML += `</div>`;

    // 4. Content Area & Viewers Info
    let viewCount = status.views ? Object.keys(status.views).length : 0;

    if (statusViewerBody) {
        statusViewerBody.innerHTML = `
            ${progressBarsHTML}
            
            <div id="statusTapPrev" style="position:absolute; top:0; left:0; width:35%; height:100%; z-index:5;"></div>
            <div id="statusTapNext" style="position:absolute; top:0; right:0; width:65%; height:100%; z-index:5;"></div>

            <!-- Media Content -->
            <div style="display:flex; align-items:center; justify-content:center; height:100%; width:100%;">
                ${status.type === 'video' 
                    ? `<video id="statusVideoPlayer" src="${status.mediaUrl}" autoplay playsinline style="max-width:100%; max-height:80vh;"></video>` 
                    : status.type === 'image' || status.mediaUrl
                        ? `<img src="${status.mediaUrl}" style="max-width:100%; max-height:80vh; object-fit:contain;">`
                        : `<div style="color:white; font-size:24px; text-align:center; padding:20px;">${status.text}</div>`
                }
            </div>

            <!-- Bottom Clickable View Counter -->
            ${isMyStatus ? `
                <div id="viewCounterBtn" style="position:absolute; bottom:15px; left:50%; transform:translateX(-50%); color:white; font-size:14px; background:rgba(0,0,0,0.6); padding:8px 18px; border-radius:20px; display:flex; align-items:center; gap:8px; z-index:15; cursor:pointer;">
                    <i class="fa-solid fa-eye"></i> ${viewCount} views
                </div>
            ` : ''}
        `;

        // Click event on View Counter
        const viewCounterBtn = document.getElementById("viewCounterBtn");
        if (viewCounterBtn) {
            viewCounterBtn.onclick = (e) => {
                e.stopPropagation();
                showStatusViewersModal(status.views || {});
            };
        }

        // Tap Navigation Event Listeners
        const nextTap = document.getElementById("statusTapNext");
        const prevTap = document.getElementById("statusTapPrev");

        if (nextTap) nextTap.onclick = (e) => { e.stopPropagation(); nextStatus(); };
        if (prevTap) prevTap.onclick = (e) => { e.stopPropagation(); prevStatus(); };
    }

    // 5. Timer Logic for Auto Advance
    const videoElem = document.getElementById("statusVideoPlayer");
    if (videoElem) {
        videoElem.onended = () => nextStatus();
    } else {
        statusTimer = setTimeout(() => {
            nextStatus();
        }, 5000);
    }
}

// Helper to show list of users who viewed the status
async function showStatusViewersModal(viewsObj) {
    const uids = Object.keys(viewsObj);
    if (uids.length === 0) {
        alert("No views yet");
        return;
    }

    let namesList = [];
    for (const uid of uids) {
        try {
            const userSnap = await getDoc(doc(db, "users", uid));
            if (userSnap.exists()) {
                namesList.push("• " + (userSnap.data().fullName || "User"));
            }
        } catch (e) {
            console.error(e);
        }
    }

    alert("Viewed by:\n" + (namesList.join("\n") || "No contacts found"));
}

    // 5. Timer Logic for Auto Advance
    const videoElem = document.getElementById("statusVideoPlayer");
    if (videoElem) {
        videoElem.onended = () => nextStatus();
    } else {
        statusTimer = setTimeout(() => {
            nextStatus();
        }, 5000);
    }


function nextStatus() {
    if (currentStatusIndex < currentStatusList.length - 1) {
        currentStatusIndex++;
        renderCurrentStatus();
    } else {
        closeStatusViewerModal();
    }
}

function prevStatus() {
    if (currentStatusIndex > 0) {
        currentStatusIndex--;
        renderCurrentStatus();
    }
}

function closeStatusViewerModal() {
    clearTimeout(statusTimer);
    if (statusViewerModal) statusViewerModal.style.display = "none";
    if (statusViewerBody) statusViewerBody.innerHTML = "";
}

window.openStatusViewer = openStatusViewer;

// Close Buttons
if (closeStatusViewer) closeStatusViewer.addEventListener("click", closeStatusViewerModal);

if (statusViewerModal) {
    statusViewerModal.addEventListener("click", (e) => {
        if (e.target === statusViewerModal) {
            closeStatusViewerModal();
        }
    });
}

// Close Buttons
if (closeStatusViewer) closeStatusViewer.addEventListener("click", closeStatusViewerModal);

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
function openImage(url) {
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
// Cloudinary Upload Helper Function
async function uploadToCloudinary(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    const resourceType = file.type.startsWith("video") ? "video" : "image";

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
        {
            method: "POST",
            body: formData
        }
    );

    const data = await response.json();
    return data.secure_url || null;
}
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

        // 🚀 Notification Listener Call (WhatsApp Style)
        listenForGlobalNotifications();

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
                // Background update status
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

           // loadRecentChats() k andar snapshot.docs loop ke aage is code ko replace karein:

chatUsers.innerHTML += `
<div class="user-item recent-chat"
     data-id="${otherUserId}"
     data-name="${user.fullName}">

    <!-- Profile picture click listener ke liye wrap / class di gayi hai -->
    <div class="user-avatar-wrapper" style="position:relative; cursor:pointer;">
        <img src="${user.profileImage || 'images/default-profile.png'}" class="user-profile-img" data-userid="${otherUserId}">
    </div>

    <div class="chat-info" style="flex:1;">
        <h3>${user.fullName}</h3>
        <p>${chat.lastMessage || ""}</p>
    </div>

    <button
        class="delete-chat-btn"
        data-chat="${chatDoc.id}">
        <i class="fa-solid fa-trash"></i>
    </button>

</div>
`;   }

});

}
// ================================
// Open Status via Profile Picture Click
// ================================
document.addEventListener("click", async (e) => {
    // Check click directly on profile image
    if (e.target.classList.contains("user-profile-img")) {
        e.stopPropagation(); // Chat room open hone se rokne ke liye

        const targetUserId = e.target.dataset.userid;
        if (!targetUserId) return;

        try {
            // 1. Fetch target user's statuses using ONLY where() clause
            const statusesRef = collection(db, "statuses");
            const q = query(
                statusesRef, 
                where("userId", "==", targetUserId)
            );
            
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                alert("Is user ne koi status upload nahi kiya.");
                return;
            }

            let userStatuses = [];
            snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                userStatuses.push({
                    id: docSnap.id,
                    ...data,
                    createdAtMs: data.createdAt ? data.createdAt.toMillis() : Date.now()
                });
            });

            // 2. Client-side sorting (Firebase index bypass karne ke liye)
            userStatuses.sort((a, b) => b.createdAtMs - a.createdAtMs);

            // 3. Open WhatsApp Status Viewer with target user's statuses
            if (userStatuses.length > 0 && typeof openStatusViewer === "function") {
                openStatusViewer(userStatuses, 0);
            }

        } catch (error) {
            console.error("Error fetching status on profile click:", error);
            alert("Error in Status load");
        }
    }
});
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
// ================================
// Delete Chat Event
// ================================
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
        console.error("Delete chat failed:", error);
        alert("Failed to delete chat");
    }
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
// ================================================
// WhatsApp-Style Global Real-time Notification Listener
// ================================================
let unsubscribeGlobalMessages = null;

function listenForGlobalNotifications() {
    if (!currentUser) return;

    if (unsubscribeGlobalMessages) {
        unsubscribeGlobalMessages();
    }

    // Active chats stream check
    const q = query(
        collection(db, "chats"),
        where("users", "array-contains", currentUser.uid)
    );

    let isInitialLoad = true;

    unsubscribeGlobalMessages = onSnapshot(q, (snapshot) => {
        if (isInitialLoad) {
            isInitialLoad = false;
            return;
        }

        snapshot.docChanges().forEach(async (change) => {
            if (change.type === "modified") {
                const chatId = change.doc.id;

                const messagesRef = collection(db, "chats", chatId, "messages");
                const msgQuery = query(messagesRef, orderBy("createdAt", "desc"));
                
                try {
                    const msgSnap = await getDocs(msgQuery);
                    if (!msgSnap.empty) {
                        const latestMsg = msgSnap.docs[0].data();

                        if (latestMsg.receiverId === currentUser.uid && latestMsg.status !== "seen") {
                            
                            const isTabHidden = document.hidden;
                            const isChatNotActive = (currentReceiverId !== latestMsg.senderId);

                            // Trigger notification if background OR not actively chatting with sender
                            if (isTabHidden || isChatNotActive) {
                                let senderName = "New Message";
                                try {
                                    const senderSnap = await getDoc(doc(db, "users", latestMsg.senderId));
                                    if (senderSnap.exists()) {
                                        senderName = senderSnap.data().fullName || "User";
                                    }
                                } catch(e) {}

                                showInAppNotificationBanner(
                                    senderName,
                                    latestMsg.text || (latestMsg.type === 'image' ? '📷 Photo' : '🎥 Video'),
                                    "images/default-profile.png"
                                );
                            }
                        }
                    }
                } catch (err) {
                    console.error("Notification listener error:", err);
                }
            }
        });
    });
}
// ================================
// End of home.js
// ================================