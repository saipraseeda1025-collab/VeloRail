
/* =================================
   VELORAIL - LOGOUT MANAGEMENT
================================= */

// Logout function
function logoutUser(event) {

    if (event) {
        event.preventDefault();
    }

    // Clear all authentication information
    const authKeys = [
        "token",
        "userId",
        "userName",
        "userEmail",
        "loggedInEmail",
        "fullName",
        "userRole",
        "role",
        "isLoggedIn",
        "isAdminLoggedIn"
    ];

    authKeys.forEach(key => {
        localStorage.removeItem(key);
    });

    // Clear temporary login information
    sessionStorage.removeItem("pendingLoginEmail");

    // Redirect to login page
    window.location.replace("/pages/login.html");
}

// Attach logout to buttons and links
document.addEventListener("DOMContentLoaded", function() {

    const logoutButtons = document.querySelectorAll(
        "#logoutBtn, .logout-btn, [data-logout]"
    );

    logoutButtons.forEach(button => {
        button.addEventListener("click", logoutUser);
    });

});
