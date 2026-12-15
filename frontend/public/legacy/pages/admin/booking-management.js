
const tableBody = document.getElementById("bookingTableBody");

let allBookings = [];
let allTrains = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getStatus(booking) {
    return String(booking.bookingStatus || booking.status || "UNKNOWN")
        .toUpperCase();
}

function getDisplayStatus(status) {
    return ["WAITING", "PENDING"].includes(status)
        ? "PENDING"
        : status;
}

function getTrain(booking) {
    return allTrains.find(train =>
        String(train.id ?? train.trainId) === String(booking.trainId)
    );
}

function getJourney(booking) {
    const train = getTrain(booking);

    return train
        ? `${train.source || "N/A"} - ${train.destination || "N/A"}`
        : "N/A";
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function displayBookings() {
    const confirmed = allBookings.filter(
        b => getStatus(b) === "CONFIRMED"
    ).length;

    const pending = allBookings.filter(
        b => ["WAITING", "PENDING"].includes(getStatus(b))
    ).length;

    const cancelled = allBookings.filter(
        b => getStatus(b) === "CANCELLED"
    ).length;

    setText("totalBookings", allBookings.length);
    setText("confirmedBookings", confirmed);
    setText("pendingBookings", pending);
    setText("cancelledBookings", cancelled);

    const keyword = document.getElementById("searchBooking")
        .value.trim().toLowerCase();

    const selectedStatus = document.getElementById("statusFilter").value;

    const filtered = allBookings.filter(booking => {
        const id = String(booking.bookingId ?? "").toLowerCase();
        const passenger = String(booking.passengerName ?? "").toLowerCase();

        const matchesSearch =
            id.includes(keyword) || passenger.includes(keyword);

        const matchesStatus =
            selectedStatus === "ALL" ||
            getDisplayStatus(getStatus(booking)) === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    tableBody.innerHTML = "";

    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">No bookings found.</td>
            </tr>
        `;
        return;
    }

    filtered.forEach(booking => {
        const status = getStatus(booking);
        const displayStatus = getDisplayStatus(status);

        const statusClass = ["CONFIRMED", "PENDING", "CANCELLED"]
            .includes(displayStatus)
            ? displayStatus.toLowerCase()
            : "pending";

        const train = booking.trainName || booking.trainNumber || "N/A";

        tableBody.innerHTML += `
            <tr>
                <td>${escapeHTML(booking.bookingId)}</td>
                <td>${escapeHTML(booking.passengerName || "N/A")}</td>
                <td>${escapeHTML(train)}</td>
                <td>${escapeHTML(getJourney(booking))}</td>
                <td>INDIVIDUAL</td>
                <td>
                    <span class="status ${statusClass}">
                        ${escapeHTML(displayStatus)}
                    </span>
                </td>
                <td>N/A</td>
                <td>
                    <button
                        class="cancel-btn"
                        data-booking-id="${escapeHTML(booking.bookingId)}"
                        ${status === "CANCELLED" ? "disabled" : ""}>
                        ${status === "CANCELLED" ? "Cancelled" : "Cancel"}
                    </button>
                </td>
            </tr>
        `;
    });
}

async function loadBookings() {
    try {
        setText("bookingMessage", "Loading bookings...");

        const [bookings, trains] = await Promise.all([
            apiRequest("/bookings/admin/all"),
            apiRequest("/trains")
        ]);

        allBookings = Array.isArray(bookings) ? bookings : [];
        allTrains = Array.isArray(trains) ? trains : [];

        displayBookings();

        setText(
            "bookingMessage",
            `Successfully loaded ${allBookings.length} booking(s).`
        );

    } catch (error) {
        console.error("Booking loading error:", error);

        setText("totalBookings", "--");
        setText("confirmedBookings", "--");
        setText("pendingBookings", "--");
        setText("cancelledBookings", "--");

        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Unable to load bookings.
                </td>
            </tr>
        `;

        setText("bookingMessage", error.message);
    }
}

async function cancelBooking(bookingId, button) {
    if (!confirm(`Are you sure you want to cancel booking #${bookingId}?`)) {
        return;
    }

    try {
        button.disabled = true;
        button.textContent = "Cancelling...";

        const token = localStorage.getItem("token");

        const response = await fetch(
            `${API_BASE_URL}/bookings/${encodeURIComponent(bookingId)}/cancel`,
            {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || `Cancellation failed (${response.status})`);
        }

        setText("bookingMessage", `Booking #${bookingId} cancelled successfully.`);

        await loadBookings();

    } catch (error) {
        console.error("Cancellation error:", error);
        setText("bookingMessage", error.message);

        button.disabled = false;
        button.textContent = "Cancel";
    }
}

tableBody.addEventListener("click", event => {
    const button = event.target.closest(".cancel-btn");

    if (!button || button.disabled) return;

    cancelBooking(button.dataset.bookingId, button);
});

document.getElementById("searchBooking")
    .addEventListener("input", displayBookings);

document.getElementById("statusFilter")
    .addEventListener("change", displayBookings);

loadBookings();
