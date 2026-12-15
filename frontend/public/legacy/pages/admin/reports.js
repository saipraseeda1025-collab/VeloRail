
// ========================================
// VELORAIL - REPORTS AND STATISTICS
// ========================================

// Escape HTML to prevent unsafe data rendering
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Get booking status from backend response
function getBookingStatus(booking) {
    return String(
        booking.bookingStatus || booking.status || "UNKNOWN"
    ).toUpperCase();
}

// Update text safely
function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// Update progress bar
function setWidth(id, percentage) {
    const element = document.getElementById(id);

    if (element) {
        element.style.width = percentage + "%";
    }
}

// ========================================
// LOAD REPORT DATA FROM BACKEND
// ========================================

async function updateReports() {

    try {

        const [trains, bookings, users, schedules] = await Promise.all([

            apiRequest("/trains"),
            apiRequest("/bookings/admin/all"),
            apiRequest("/users/admin/all"),
            apiRequest("/schedules")

        ]);

        const trainList = Array.isArray(trains) ? trains : [];
        const bookingList = Array.isArray(bookings) ? bookings : [];
        const userList = Array.isArray(users) ? users : [];
        const scheduleList = Array.isArray(schedules) ? schedules : [];

        // ========================================
        // TOTAL STATISTICS
        // ========================================

        setText("totalTrains", trainList.length);
        setText("totalBookings", bookingList.length);
        setText("totalPassengers", userList.length);
        setText("totalSchedules", scheduleList.length);

        // ========================================
        // BOOKING STATUS STATISTICS
        // ========================================

        const confirmed = bookingList.filter(booking =>
            getBookingStatus(booking) === "CONFIRMED"
        ).length;

        const pending = bookingList.filter(booking => {
            const status = getBookingStatus(booking);
            return status === "WAITING" || status === "PENDING";
        }).length;

        const cancelled = bookingList.filter(booking =>
            getBookingStatus(booking) === "CANCELLED"
        ).length;

        setText("confirmedCount", confirmed);
        setText("pendingCount", pending);
        setText("cancelledCount", cancelled);

        // ========================================
        // BOOKING PROGRESS BARS
        // ========================================

        const totalBookings = bookingList.length;

        const confirmedPercentage = totalBookings
            ? (confirmed / totalBookings) * 100
            : 0;

        const pendingPercentage = totalBookings
            ? (pending / totalBookings) * 100
            : 0;

        const cancelledPercentage = totalBookings
            ? (cancelled / totalBookings) * 100
            : 0;

        setWidth("confirmedBar", confirmedPercentage);
        setWidth("pendingBar", pendingPercentage);
        setWidth("cancelledBar", cancelledPercentage);

        // ========================================
        // PAYMENT STATISTICS
        // ========================================

        // Payment status is not currently exposed
        // by the BookingResponse backend DTO.

        setText("paidCount", "N/A");
        setText("unpaidCount", "N/A");
        setText("paymentPercentage", "N/A");

        setWidth("paymentBar", 0);

        // ========================================
        // TRAIN INVENTORY
        // ========================================

        displayTrainInventory(trainList);

    } catch (error) {

        console.error("Reports loading error:", error);

        setText("totalTrains", "--");
        setText("totalBookings", "--");
        setText("totalPassengers", "--");
        setText("totalSchedules", "--");

        const tableBody = document.getElementById("trainReportBody");

        if (tableBody) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-message">
                        Unable to load report data:
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }
}

// ========================================
// DISPLAY TRAIN INVENTORY
// ========================================

function displayTrainInventory(trains) {

    const tableBody = document.getElementById("trainReportBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (!trains || trains.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">
                    No train records available.
                </td>
            </tr>
        `;

        return;
    }

    trains.forEach(train => {

        tableBody.innerHTML += `
            <tr>
                <td>${escapeHTML(train.trainNumber)}</td>
                <td>${escapeHTML(train.trainName)}</td>
                <td>${escapeHTML(train.source)}</td>
                <td>${escapeHTML(train.destination)}</td>
                <td>${escapeHTML(train.availableSeats)}</td>
            </tr>
        `;

    });
}

// ========================================
// PRINT REPORT
// ========================================

const printButton = document.getElementById("printButton");

if (printButton) {

    printButton.addEventListener("click", function() {
        window.print();
    });

}

// ========================================
// INITIALIZE REPORTS
// ========================================

updateReports();
