
/* =================================
   VELORAIL - ADMIN REGISTRATION
   Connected to Deployed Spring Boot Backend
================================= */

// Deployed Render backend URL
const API_BASE_URL = "https://velorail-backend.onrender.com/api";

const adminRegisterForm =
    document.getElementById("adminRegisterForm");

function showMessage(text, color) {
    const message = document.getElementById("registerMessage");

    if (message) {
        message.textContent = text;
        message.style.color = color;
    }
}

adminRegisterForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("adminName").value.trim();
    const email = document.getElementById("adminEmail").value.trim().toLowerCase();
    const phone = document.getElementById("adminPhone").value.trim();
    const password = document.getElementById("adminPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const registerButton = adminRegisterForm.querySelector(
        "button[type='submit']"
    );

    if (name.length < 3) {
        showMessage("Name must contain at least 3 characters.", "red");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit phone number.", "red");
        return;
    }

    if (password.length < 8 || password.length > 72) {
        showMessage("Password must contain between 8 and 72 characters.", "red");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "red");
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/auth/register-admin`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: name,
                    email: email,
                    password: password
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message ||
                data.error ||
                `Registration failed: HTTP ${response.status}`
            );
        }

        showMessage(
            "Admin registration successful! Redirecting to login...",
            "green"
        );

        adminRegisterForm.reset();

        setTimeout(function() {
            window.location.href = "admin-login.html";
        }, 1500);

    } catch (error) {

        console.error("Admin registration error:", error);

        showMessage(
            error.message || "Unable to connect to the server.",
            "red"
        );

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Register";

    }
});
