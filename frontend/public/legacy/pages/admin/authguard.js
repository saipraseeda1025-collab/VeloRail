
/* VeloRail - Admin Authentication Guard */

(function () {

    const token = localStorage.getItem("token");
    const role = (
        localStorage.getItem("userRole") ||
        localStorage.getItem("role") ||
        ""
    ).replace("ROLE_", "").toUpperCase();

    const isAdminLoggedIn =
        localStorage.getItem("isAdminLoggedIn") === "true";

    // Reject users without an admin session
    if (!token || role !== "ADMIN" || !isAdminLoggedIn) {

        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userRole");
        localStorage.removeItem("loggedInEmail");
        localStorage.removeItem("fullName");
        localStorage.removeItem("role");
        localStorage.removeItem("isLoggedIn");
        localStorage.removeItem("isAdminLoggedIn");

        window.location.replace("admin-login.html");
    }

})();
