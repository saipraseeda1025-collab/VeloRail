
/* =================================
   VELORAIL - ADMIN LOGIN
   Connected to Spring Boot Backend
================================= */

const adminLoginForm = document.getElementById("adminLoginForm");
const loginButton = adminLoginForm.querySelector(
    "button[type='submit']"
);

// Display messages
function showMessage(text, color) {
    const message = document.getElementById("loginMessage");

    if (message) {
        message.textContent = text;
        message.style.color = color;
    }
}

// Convert backend errors into friendly messages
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

// Handle admin login
adminLoginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("adminEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("adminPassword").value;

    // Validate empty fields
    if (!email || !password) {
        showMessage("Please enter email and password.", "red");
        return;
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showMessage("Please enter a valid email address.", "red");
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    try {

        // Authenticate using Spring Boot
        const response = await apiPost("/auth/login", {
            email: email,
            password: password
        });

        if (!response || !response.token) {
            throw new Error("Authentication token was not received.");
        }

        // Normalize role
        const userRole = String(
            response.role || response.userRole || ""
        ).replace("ROLE_", "").toUpperCase();

        // Only administrators can access the dashboard
        if (userRole !== "ADMIN") {

            showMessage(
                "Access denied. Admin account required.",
                "red"
            );

            return;
        }

        // Clear previous admin session
        localStorage.removeItem("isLoggedIn");

        // Store authentication details
        localStorage.setItem("token", response.token);
        localStorage.setItem("userId", response.userId ?? "");
        localStorage.setItem("userName", response.fullName || "");
        localStorage.setItem("userEmail", response.email || email);
        localStorage.setItem("userRole", userRole);

        // Preserve compatibility with existing frontend
        localStorage.setItem("loggedInEmail", response.email || email);
        localStorage.setItem("fullName", response.fullName || "");
        localStorage.setItem("role", userRole);
        localStorage.setItem("isAdminLoggedIn", "true");

        showMessage(
            "Admin login successful! Redirecting...",
            "green"
        );

        setTimeout(function() {
            window.location.href = "admin-dashboard.html";
        }, 800);

    } catch (error) {

        console.error("Admin login error:", error);

        showMessage(getFriendlyError(error), "red");

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";
    }
});
