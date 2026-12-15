
/* =================================
   VELORAIL - PASSENGER REGISTRATION
   Connected to Spring Boot Backend
================================= */

const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

const registerButton = registerForm.querySelector(
    'button[type="submit"], input[type="submit"]'
);

// Display messages
function showMessage(message, isError = false) {
    registerMessage.textContent = message;
    registerMessage.style.color = isError ? "#dc2626" : "#15803d";
}

// Convert backend errors into friendly messages
function getFriendlyError(error) {

    const errorMessage = String(error.message || "").toLowerCase();

    if (
        errorMessage.includes("400") ||
        errorMessage.includes("409") ||
        errorMessage.includes("already exists") ||
        errorMessage.includes("already registered") ||
        errorMessage.includes("duplicate")
    ) {
        return "Registration failed. This email may already be registered. Please check your details.";
    }

    if (
        errorMessage.includes("failed to fetch") ||
        errorMessage.includes("network")
    ) {
        return "Unable to connect to the server. Please try again.";
    }

    return "Registration failed. Please try again later.";
}

// Handle registration
registerForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // ========================================
    // INPUT VALIDATION
    // ========================================

    if (!name || !email || !phone || !password || !confirmPassword) {
        showMessage("Please fill in all fields.", true);
        return;
    }

    if (name.length < 3) {
        showMessage("Please enter a valid full name.", true);
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showMessage("Please enter a valid email address.", true);
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit phone number.", true);
        return;
    }

    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", true);
        return;
    }

    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", true);
        return;
    }

    // ========================================
    // SEND REGISTRATION REQUEST
    // ========================================

    showMessage("Creating your account...");

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    try {

        const data = await apiPost("/auth/register", {
            fullName: name,
            email: email,
            password: password
        });

        // Save email for the login page
        sessionStorage.setItem("pendingLoginEmail", email);

        showMessage("Registration successful! Redirecting to Login...");

        setTimeout(function() {
            window.location.href = "login.html";
        }, 1500);

    } catch (error) {

        console.error("Registration error:", error);

        showMessage(getFriendlyError(error), true);

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Register";
    }
});
