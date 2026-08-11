// ================================
// Firebase
// ================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    EmailAuthProvider,
    reauthenticateWithCredential,
    deleteUser
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    deleteDoc
} from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";
import {
ref,
uploadBytes,
getDownloadURL
}
from "https://www.gstatic.com/firebasejs/12.2.1/firebase-storage.js";

const IMGBB_API_KEY = "69e7dd6427d0345aa71c16b0aad5aaed";
// ================================
// Elements
// ================================

const profileName = document.getElementById("profileName");
const profileUsername = document.getElementById("profileUsername");
const editName = document.getElementById("editName");
const lastSeen = document.getElementById("lastSeen");
const profilePhoto = document.getElementById("profilePhoto");
const addMe = document.getElementById("addMe");
const calls = document.getElementById("calls");
const blockedUsersBtn = document.getElementById("blockedUsersBtn");
const saveSettings = document.getElementById("saveSettings");
const deleteAccount =
document.getElementById("deleteAccount");
const profilePreview = document.getElementById("profilePreview");

const profileImage = document.getElementById("profileImage");
const deleteModal = document.getElementById("deleteModal");

const deletePassword = document.getElementById("deletePassword");

const cancelDelete = document.getElementById("cancelDelete");

const confirmDelete = document.getElementById("confirmDelete");

const changePhotoBtn = document.getElementById("changePhotoBtn");
const backBtn = document.getElementById("backBtn");
blockedUsersBtn.addEventListener("click", () => {

    window.location.href = "blocked-users.html";

});
let currentUser = null;

// ================================
// Authentication
// ================================

onAuthStateChanged(auth, async (user)=>{

    if(!user){
        window.location.href="login.html";
        return;
    }

    currentUser=user;

    loadProfile();
    loadPrivacy();

});

// ================================
// Load Profile
// ================================

async function loadProfile(){

    const snap=await getDoc(doc(db,"users",currentUser.uid));

    if(!snap.exists()) return;

    const data=snap.data();

    profileName.textContent=data.fullName;
    profileUsername.textContent="@"+data.username;
    editName.value = data.fullName;
    if (data.profileImage) {

    profilePreview.src = data.profileImage;

}

}

// ================================
// Load Privacy
// ================================

async function loadPrivacy() {

    const ref = doc(db, "privacy", currentUser.uid);

    const snap = await getDoc(ref);

    if (!snap.exists()) {

        await setDoc(ref, {

            lastSeen: "everyone",
            profilePhoto: "everyone",
            about: "everyone",
            addMe: "everyone",
            calls: "everyone",
            disappearing: "off",
            readReceipts: true

        });

        return loadPrivacy();

    }

    const data = snap.data();

    lastSeen.value = data.lastSeen;
    profilePhoto.value = data.profilePhoto;
    addMe.value = data.addMe;
    calls.value = data.calls;
    

}

// ================================
// Save Privacy
// ================================

saveSettings.addEventListener("click", async () => {

    const newName = editName.value.trim();

    if (newName === "") {
        alert("Please enter your name.");
        return;
    }

    try {

        await setDoc(
            doc(db, "users", currentUser.uid),
            {
                fullName: newName
            },
            { merge: true }
        );

        profileName.textContent = newName;

        alert("Name Updated Successfully.");

    } catch (error) {

        console.log(error);

        alert("Failed to update name.");

    }

});

// ================================
// Back
// ================================


backBtn.addEventListener("click", () => {
    window.location.href = "home.html";
});

profileImage.addEventListener("change", async () => {

    const file = profileImage.files[0];

    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    const API_KEY = "69e7dd6427d0345aa71c16b0aad5aaed";

    try {

        changePhotoBtn.innerText = "Uploading...";

        const response = await fetch(
            "https://api.imgbb.com/1/upload?key=" + API_KEY,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!data.success) {
            alert("Image Upload Failed");
            changePhotoBtn.innerText = "Change Profile Picture";
            return;
        }

        const imageURL = data.data.url;

        profilePreview.src = imageURL;

        await setDoc(
            doc(db, "users", currentUser.uid),
            {
                profileImage: imageURL
            },
            { merge: true }
        );

        alert("Profile Picture Updated Successfully");

    } catch (error) {

        console.log(error);
        alert("Upload Failed");

    } finally {

        changePhotoBtn.innerText = "Change Profile Picture";

    }

});
// ================================
// Change Profile Picture
// ================================

changePhotoBtn.addEventListener("click", () => {
    profileImage.click();
});
deleteAccount.addEventListener("click", () => {

    deleteModal.classList.add("active");

});

    
changePhotoBtn.addEventListener("click", () => {
    profileImage.click();
});

deleteAccount.addEventListener("click", () => {
    deleteModal.classList.add("active");
});

cancelDelete.addEventListener("click", () => {
    deleteModal.classList.remove("active");
    deletePassword.value = "";
});

confirmDelete.addEventListener("click", async () => {

    const password = deletePassword.value.trim();

    if (password === "") {
        alert("Please enter your password.");
        return;
    }

    try {

        const credential = EmailAuthProvider.credential(
            currentUser.email,
            password
        );

        await reauthenticateWithCredential(
            currentUser,
            credential
        );

        // Delete user document
await deleteDoc(doc(db, "users", currentUser.uid));

// Delete privacy document
await deleteDoc(doc(db, "privacy", currentUser.uid));

// Delete Firebase Authentication account
await deleteUser(currentUser);

// Clear local data
localStorage.clear();
sessionStorage.clear();

alert("Account Deleted Successfully.");

// Redirect
window.location.href = "login.html";

    } catch (error) {

        console.log(error);
        alert("Incorrect Password.");

    }

});