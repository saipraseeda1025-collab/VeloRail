
// ========================================
// VELORAIL ADMIN DASHBOARD
// ========================================

// ========================================
// ADMIN AUTHENTICATION
// ========================================

const token = localStorage.getItem("token");
const userRole = localStorage.getItem("userRole");

if (!token || userRole !== "ADMIN") {
    window.location.replace("admin-login.html");
} else {

    // ========================================
    // DISPLAY ADMIN NAME
    // ========================================

    const adminName = localStorage.getItem("userName");
    const nameElement = document.getElementById("adminName");

    if (adminName && nameElement) {
        nameElement.textContent = adminName;
    }

    // ========================================
    // ESCAPE HTML VALUES
    // ========================================

    function escapeHTML(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    // ========================================
    // NAVIGATION FUNCTIONS
    // ========================================

    function goToTrainManagement() {
        window.location.href = "train-management.html";
    }

    function goToScheduleManagement() {
        window.location.href = "schedule-management.html";
    }

    function viewAllBookings() {
        window.location.href = "booking-management.html";
    }

    function logoutAdmin() {
        [
            "token",
            "userId",
            "userName",
            "userEmail",
            "userRole"
        ].forEach(key => localStorage.removeItem(key));

        window.location.href = "admin-login.html";
    }

    // ========================================
    // CONNECT BUTTON EVENT LISTENERS
    // ========================================

    document.getElementById("addTrainBtn")
        ?.addEventListener("click", goToTrainManagement);

    document.getElementById("manageSchedulesBtn")
        ?.addEventListener("click", goToScheduleManagement);

    document.getElementById("viewBookingsBtn")
        ?.addEventListener("click", viewAllBookings);

    document.getElementById("viewAllBookingsBtn")
        ?.addEventListener("click", viewAllBookings);

    document.getElementById("logoutBtn")
        ?.addEventListener("click", function(event) {
            event.preventDefault();
            logoutAdmin();
        });

    // ========================================
    // DISPLAY RECENT BOOKINGS
    // ========================================

    function displayBookings(bookings) {

        const table = document.getElementById("recentBookings");

        if (!table) return;

        if (!bookings || bookings.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">No bookings found.</td>
                </tr>
            `;
            return;
        }

        const recentBookings = [...bookings]
            .sort((a, b) =>
                new Date(b.bookingDate || 0) -
                new Date(a.bookingDate || 0)
            )
            .slice(0, 5);

        table.innerHTML = recentBookings.map(booking => `
            <tr>
                <td>${escapeHTML(booking.bookingId)}</td>

                <td>${escapeHTML(booking.passengerName)}</td>

                <td>
                    ${escapeHTML(booking.trainName)}
                    (${escapeHTML(booking.trainNumber)})
                </td>

                <td>${escapeHTML(booking.bookingDate || "N/A")}</td>

                <td>
                    <span class="status">
                        ${escapeHTML(booking.bookingStatus)}
                    </span>
                </td>
            </tr>
        `).join("");
    }

    // ========================================
    // LOAD DASHBOARD DATA
    // ========================================

    async function loadDashboard() {

        const table = document.getElementById("recentBookings");

        try {

            const [bookings, trains, users] = await Promise.all([
                apiRequest("/bookings/admin/all"),
                apiRequest("/trains"),
                apiRequest("/users/admin/all")
            ]);

            const bookingList = Array.isArray(bookings) ? bookings : [];
            const trainList = Array.isArray(trains) ? trains : [];
            const userList = Array.isArray(users) ? users : [];

            // Main statistics

            document.getElementById("totalTrains").textContent =
                trainList.length;

            document.getElementById("totalBookings").textContent =
                bookingList.length;

            document.getElementById("totalUsers").textContent =
                userList.length;

            // Pending bookings

            const pendingCount = bookingList.filter(booking =>
                String(booking.bookingStatus).toUpperCase() === "WAITING"
            ).length;

            document.getElementById("pendingBookings").textContent =
                pendingCount;

            // Active and inactive users

            const activeCount = userList.filter(user =>
                user.enabled === true
            ).length;

            const inactiveCount = userList.length - activeCount;

            const activeElement = document.getElementById("activeUsers");
            const inactiveElement = document.getElementById("inactiveUsers");

            if (activeElement) {
                activeElement.textContent = activeCount;
            }

            if (inactiveElement) {
                inactiveElement.textContent = inactiveCount;
            }

            // Recent bookings

            displayBookings(bookingList);

        } catch (error) {

            console.error("Dashboard loading error:", error);

            [
                "totalTrains",
                "totalBookings",
                "totalUsers",
                "pendingBookings",
                "activeUsers",
                "inactiveUsers"
            ].forEach(id => {

                const element = document.getElementById(id);

                if (element) {
                    element.textContent = "--";
                }

            });

            if (table) {
                table.innerHTML = `
                    <tr>
                        <td colspan="5">
                            Unable to load dashboard data:
                            ${escapeHTML(error.message)}
                        </td>
                    </tr>
                `;
            }
        }
    }

    // ========================================
    // INITIALIZE DASHBOARD
    // ========================================

    loadDashboard();

}
