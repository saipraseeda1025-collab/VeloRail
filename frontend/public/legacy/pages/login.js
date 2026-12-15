
/* =================================
   VELORAIL - PASSENGER LOGIN
   Connected to Spring Boot Backend
================================= */

const pendingEmail = sessionStorage.getItem("pendingLoginEmail");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

if (pendingEmail && emailInput) {
    emailInput.value = pendingEmail;
    sessionStorage.removeItem("pendingLoginEmail");
}

// Display messages
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}

// Friendly backend errors
function getFriendlyError(error) {
    const errorMessage = String(error.message || "").toLowerCase();

    if (
        errorMessage.includes("400") ||
        errorMessage.includes("401") ||
        errorMessage.includes("403") ||
        errorMessage.includes("password") ||
        errorMessage.includes("credentials") ||
        errorMessage.includes("unauthorized")
    ) {
        return "Invalid email or password. Please try again.";
    }

    if (
        errorMessage.includes("failed to fetch") ||
        errorMessage.includes("network")
    ) {
        return "Unable to connect to the server. Please try again.";
    }

    return "Login failed. Please try again later.";
}

// Passenger login
loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Please fill in all fields.", "red");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showMessage("Please enter a valid email address.", "red");
        return;
    }

    const submitButton = loginForm.querySelector(
        'button[type="submit"], input[type="submit"]'
    );

    if (submitButton) {
        submitButton.disabled = true;
    }

    showMessage("Logging in...", "#555");

    try {

        // Authenticate with backend
        const data = await apiPost("/auth/login", {
            email: email,
            password: password
        });

        // DEBUGGING: Inspect actual backend response
        console.log("========== LOGIN DEBUG ==========");
        console.log("COMPLETE LOGIN RESPONSE:", data);
        console.log("ROLE:", data.role);
        console.log("USER ROLE:", data.userRole);
        console.log("ALL RESPONSE KEYS:", Object.keys(data));
        console.log("=================================");

        if (!data || !data.token) {
            throw new Error("Invalid login response from server.");
        }

        // Read role from backend response
        const rawRole = data.role ?? data.userRole;

        // Do not assume an account is a passenger
        if (!rawRole) {
            console.error("Backend did not return a user role.");

            showMessage(
                "Unable to verify your account role. Please contact support.",
                "red"
            );

            return;
        }

        const userRole = String(rawRole)
            .replace("ROLE_", "")
            .toUpperCase()
            .trim();

        console.log("NORMALIZED ROLE:", userRole);

        // Reject admin accounts
        if (userRole !== "PASSENGER") {

            showMessage(
                userRole === "ADMIN"
                    ? "This is an admin account. Please use Admin Login."
                    : "Access denied. Passenger account required.",
                "red"
            );

            return;
        }

        // Save passenger authentication details
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", data.userId ?? "");
        localStorage.setItem("userName", data.fullName || "");
        localStorage.setItem("userEmail", data.email || email);
        localStorage.setItem("userRole", userRole);

        // Existing frontend compatibility
        localStorage.setItem("loggedInEmail", data.email || email);
        localStorage.setItem("fullName", data.fullName || "");
        localStorage.setItem("role", userRole);
        localStorage.setItem("isLoggedIn", "true");

        // Clear admin session flag
        localStorage.removeItem("isAdminLoggedIn");

        showMessage(
            "Login successful! Redirecting...",
            "#16834a"
        );

        setTimeout(function() {
            window.location.href = "../index.html";
        }, 1000);

    } catch (error) {

        console.error("Passenger login error:", error);

        showMessage(getFriendlyError(error), "red");

    } finally {

        if (submitButton) {
            submitButton.disabled = false;
        }
    }
});
