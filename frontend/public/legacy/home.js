
document.addEventListener("DOMContentLoaded", function() {

    const isLoggedIn =
        localStorage.getItem("isLoggedIn") === "true";

    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const profileLink = document.getElementById("profileLink");
    const logoutLink = document.getElementById("logoutLink");

    // Check whether navigation elements exist
    if (!loginLink || !registerLink || !profileLink || !logoutLink) {
        console.error("Homepage navigation elements are missing.");
        return;
    }

    // Update navigation based on login status
    if (isLoggedIn) {

        loginLink.hidden = true;
        registerLink.hidden = true;

        profileLink.hidden = false;
        logoutLink.hidden = false;

    } else {

        loginLink.hidden = false;
        registerLink.hidden = false;

        profileLink.hidden = true;
        logoutLink.hidden = true;

    }

    // Logout functionality
    logoutLink.addEventListener("click", function(event) {

        event.preventDefault();

        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("loggedInEmail");

        window.location.href = "index.html";

    });

});
