
// ============================================
// VELORAIL - PASSENGER PROFILE
// ============================================

// STEP 1: CHECK PASSENGER LOGIN
if (localStorage.getItem("isLoggedIn") !== "true") {
    alert("Please login to access your profile.");
    window.location.replace("login.html");
} else {

// Get HTML elements
const profileForm = document.getElementById("profileForm");
const editButton = document.getElementById("editButton");
const cancelButton = document.getElementById("cancelButton");
const profileActions = document.getElementById("profileActions");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");

const profileMessage = document.getElementById("profileMessage");

// Demo profile information
const defaultProfile = {
    fullName: "Your Name",
    email: "yourname@example.com",
    phone: "9876543210"
};

let profile = JSON.parse(
    localStorage.getItem("userProfile")
) || defaultProfile;

// Display profile information
function displayProfile() {
    fullName.value = profile.fullName;
    email.value = profile.email;
    phone.value = profile.phone;

    document.getElementById("displayName").textContent =
        profile.fullName;

    document.getElementById("avatar").textContent =
        profile.fullName.charAt(0).toUpperCase();
}

function setEditing(enabled) {
    fullName.disabled = !enabled;
    email.disabled = !enabled;
    phone.disabled = !enabled;

    profileActions.hidden = !enabled;
    editButton.hidden = enabled;
}

function showMessage(message, color = "#16834a") {
    profileMessage.textContent = message;
    profileMessage.style.color = color;
}

// Initial display
displayProfile();

// Edit profile
editButton.addEventListener("click", function () {
    setEditing(true);
    showMessage("");
});

// Cancel editing
cancelButton.addEventListener("click", function () {
    displayProfile();
    setEditing(false);
    showMessage("Changes discarded.", "#718096");
});

// Save profile
profileForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = fullName.value.trim();
    const mail = email.value.trim();
    const mobile = phone.value.trim();

    if (name.length < 3) {
        showMessage("Name must contain at least 3 characters.", "red");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
        showMessage("Enter a valid email address.", "red");
        return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
        showMessage("Enter a valid 10-digit phone number.", "red");
        return;
    }

    profile = {
        fullName: name,
        email: mail,
        phone: mobile
    };

    localStorage.setItem("userProfile", JSON.stringify(profile));

    displayProfile();
    setEditing(false);

    showMessage("Profile updated successfully!");
});

// Change password demo validation
document.getElementById("passwordForm").addEventListener(
    "submit",
    function (event) {
        event.preventDefault();

        const current = document.getElementById("currentPassword").value;
        const newPass = document.getElementById("newPassword").value;
        const confirm = document.getElementById("confirmPassword").value;

        const message = document.getElementById("passwordMessage");

        if (!current || !newPass || !confirm) {
            message.textContent = "Please fill in all password fields.";
            message.style.color = "red";
            return;
        }

        if (newPass.length < 8) {
            message.textContent =
                "New password must contain at least 8 characters.";
            message.style.color = "red";
            return;
        }

        if (newPass !== confirm) {
            message.textContent = "New passwords do not match.";
            message.style.color = "red";
            return;
        }

        message.textContent =
            "Password validation successful. Backend integration is pending.";
        message.style.color = "#16834a";

        document.getElementById("passwordForm").reset();
    }
);

} // End of passenger login check
