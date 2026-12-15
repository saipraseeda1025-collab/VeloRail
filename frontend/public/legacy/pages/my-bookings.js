
const resultsContainer = document.getElementById("myBookingResults");
const searchInput = document.getElementById("bookingSearchId");
const findButton = document.getElementById("findBooking");

// Check login
if (!localStorage.getItem("token")) {
    alert("Please login to view your bookings.");
    window.location.href = "login.html";
}

// ============================================
// LOAD BOOKING HISTORY
// ============================================

async function loadBookings() {
    resultsContainer.innerHTML = "<p>Loading your bookings...</p>";

    try {
        const bookings = await apiGet("/bookings/history");

        if (!Array.isArray(bookings) || bookings.length === 0) {
            resultsContainer.innerHTML = "<p>You have no bookings yet.</p>";
            return;
        }

        displayBookings(bookings);

    } catch (error) {
        resultsContainer.innerHTML =
            `<p>Unable to load bookings: ${escapeHTML(error.message)}</p>`;
    }
}

// ============================================
// DISPLAY INDIVIDUAL BOOKINGS
// ============================================

function displayBookings(bookings) {

    resultsContainer.innerHTML = bookings.map(booking => {

        const status = String(booking.bookingStatus || "").toUpperCase();

        const paymentStatus = String(
            booking.paymentStatus || "PENDING"
        ).toUpperCase();

        const bookingId = Number(booking.bookingId);

        const canPay =
            ["CONFIRMED", "WAITING"].includes(status) &&
            paymentStatus === "PENDING";

        const canCancel =
            ["CONFIRMED", "WAITING"].includes(status);

        const ticketButton = `
            <a
                class="view-ticket-btn"
                href="ticket.html?bookingId=${encodeURIComponent(bookingId)}"
                style="${buttonStyle("#087f8c")}">
                View / Download Ticket
            </a>
        `;

        let paymentSection = `
            <p>
                <strong>Payment Status:</strong>
                <span style="color:${paymentColor(paymentStatus)};font-weight:bold">
                    ${escapeHTML(paymentStatus)}
                </span>
            </p>
        `;

        if (canPay) {
            paymentSection += `
                ${status === "WAITING"
                    ? `<p style="color:#d97706">
                        You can pay while on the waiting list.
                        Payment does not guarantee seat confirmation.
                       </p>`
                    : ""
                }

                <button
                    type="button"
                    class="pay-booking-btn"
                    onclick="simulateIndividualPayment(${bookingId}, this)"
                    style="${buttonStyle("#078c79")}">
                    Pay ₹${escapeHTML(booking.fare)} Now
                </button>
            `;
        }

        if (paymentStatus === "SUCCESS") {
            paymentSection += `
                <p style="color:#078c79;font-weight:bold">
                    ✓ Payment Completed
                </p>
                ${status === "WAITING"
                    ? `<p>Your payment is successful, but your booking is still waitlisted.</p>`
                    : ""
                }
            `;
        }

        if (paymentStatus === "REFUNDED") {
            paymentSection += `
                <p style="color:#2563eb;font-weight:bold">
                    ✓ Refunded to your account
                </p>
                <p style="font-size:13px;color:#64748b">
                    Simulated refund only. No actual money was transferred.
                </p>
            `;
        }

        if (status === "CANCELLED" && paymentStatus === "PENDING") {
            paymentSection += `
                <p style="color:#64748b">
                    Booking cancelled. No payment was made.
                </p>
            `;
        }

        return `
            <div class="booking-card">

                <h3>${escapeHTML(booking.trainName)}</h3>

                <p><strong>Booking ID:</strong>
                    ${escapeHTML(booking.bookingId)}</p>

                <p><strong>Train Number:</strong>
                    ${escapeHTML(booking.trainNumber)}</p>

                <p><strong>Passenger:</strong>
                    ${escapeHTML(booking.passengerName)}</p>

                <p><strong>Age:</strong>
                    ${escapeHTML(booking.passengerAge)}</p>

                <p><strong>Seat Number:</strong>
                    ${escapeHTML(booking.seatNumber ?? "Not allocated")}</p>

                <p><strong>Fare:</strong>
                    ₹${escapeHTML(booking.fare)}</p>

                <p><strong>Booking Status:</strong>
                    <span class="booking-status ${escapeHTML(status.toLowerCase())}">
                        ${escapeHTML(status)}
                    </span>
                </p>

                ${paymentSection}

                <p><strong>Booking Date:</strong>
                    ${escapeHTML(booking.bookingDate)}</p>

                ${status === "CONFIRMED" ? ticketButton : ""}

                ${
                    canCancel
                    ? `<button
                            type="button"
                            class="cancel-booking-btn"
                            onclick="cancelBooking(${bookingId})"
                            style="${buttonStyle("#dc2626")}">
                            Cancel Booking
                       </button>`
                    : ""
                }

            </div>
        `;

    }).join("");
}

// ============================================
// SIMULATE INDIVIDUAL PAYMENT
// ============================================

async function simulateIndividualPayment(bookingId, button) {

    const confirmed = confirm(
        "Proceed with simulated payment?\n\n" +
        "No real money will be deducted."
    );

    if (!confirmed) return;

    try {
        button.disabled = true;
        button.textContent = "Processing Payment...";

        const response = await apiPost(
            `/payments/bookings/${bookingId}/success`,
            {}
        );

        if (!response || response.paymentStatus !== "SUCCESS") {
            throw new Error("Payment was not marked successful.");
        }

        alert(
            "Payment Successful!\n\n" +
            "Booking ID: " + bookingId +
            "\nPayment Status: SUCCESS\n\n" +
            "This was a simulated payment. No money was deducted."
        );

        // Reload from backend to display persisted SUCCESS status.
        await loadBookings();

    } catch (error) {
        alert("Payment failed: " + error.message);

        button.disabled = false;
        button.textContent = "Try Payment Again";
    }
}

// ============================================
// SEARCH INDIVIDUAL OR GROUP BOOKING
// ============================================

async function findBooking() {

    const searchValue = searchInput.value.trim();

    if (!searchValue) {
        alert("Please enter a Booking ID or Group Code.");
        return;
    }

    resultsContainer.innerHTML = "<p>Searching...</p>";

    try {

        if (
            searchValue.toUpperCase().startsWith("VR-") ||
            searchValue.toUpperCase().startsWith("VRG-")
        ) {

            const group = await apiGet(
                `/group-bookings/code/${encodeURIComponent(searchValue)}`
            );

            await displayGroupBooking(group);

        } else if (/^\d+$/.test(searchValue)) {

            const booking = await apiGet(
                `/bookings/${encodeURIComponent(searchValue)}`
            );

            displayBookings([booking]);

        } else {
            resultsContainer.innerHTML =
                "<p>Please enter a valid numeric Booking ID or Group Code.</p>";
        }

    } catch (error) {
        resultsContainer.innerHTML =
            `<p>Booking not found: ${escapeHTML(error.message)}</p>`;
    }
}

// ============================================
// DISPLAY GROUP BOOKING
// ============================================

async function displayGroupBooking(group) {

    const status = String(group.bookingStatus || "").toUpperCase();

    const passengers = Array.isArray(group.bookings)
        ? group.bookings
        : [];

    let summary = null;

    try {
        summary = await apiGet(
            `/payments/groups/${encodeURIComponent(group.groupCode)}/summary`
        );
    } catch (error) {
        console.error("Unable to load group payment summary:", error);
    }

    const summaryPassengers = summary?.passengers || [];

    const passengerHTML = passengers.map(passenger => {

        const passengerPayment = summaryPassengers.find(
            item => Number(item.bookingId) === Number(passenger.bookingId)
        );

        const paymentStatus = String(
            passengerPayment?.paymentStatus ||
            passenger.paymentStatus ||
            "PENDING"
        ).toUpperCase();

        const passengerBookingStatus = String(
            passenger.bookingStatus || status
        ).toUpperCase();

        const canPay =
            ["CONFIRMED", "WAITING"].includes(passengerBookingStatus) &&
            paymentStatus === "PENDING";

        return `
            <div style="
                padding:12px;
                margin:10px 0;
                background:#f7fafa;
                border-radius:8px;
            ">

                <p>
                    <strong>${escapeHTML(passenger.passengerName)}</strong>
                </p>

                <p>Age: ${escapeHTML(passenger.passengerAge)}</p>

                <p>Seat:
                    ${escapeHTML(passenger.seatNumber ?? "Waiting")}
                </p>

                <p>Booking ID:
                    ${escapeHTML(passenger.bookingId)}
                </p>

                <p>Fare:
                    ₹${escapeHTML(passenger.fare)}
                </p>

                <p>
                    <strong>Payment:</strong>
                    <span style="color:${paymentColor(paymentStatus)};font-weight:bold">
                        ${escapeHTML(paymentStatus)}
                    </span>
                </p>

                ${
                    canPay
                    ? `
                        ${passengerBookingStatus === "WAITING"
                            ? `<p style="color:#d97706">
                                Payment is allowed while waitlisted.
                                It does not guarantee a seat.
                               </p>`
                            : ""
                        }

                        <button
                            type="button"
                            onclick="simulateGroupPayment(
                                '${escapeHTML(group.groupCode)}',
                                ${Number(passenger.bookingId)},
                                this
                            )"
                            style="${buttonStyle("#078c79")}">
                            Pay ₹${escapeHTML(passenger.fare)} Now
                        </button>
                    `
                    : paymentStatus === "REFUNDED"
                        ? `<p style="color:#2563eb;font-weight:bold">
                            ✓ Refunded to your account
                           </p>
                           <p style="font-size:13px;color:#64748b">
                            Simulated refund only. No actual money was transferred.
                           </p>`
                        : paymentStatus === "SUCCESS"
                            ? `<p style="color:#078c79;font-weight:bold">
                                ✓ Payment Completed
                               </p>`
                            : ""
                }

            </div>
        `;

    }).join("");

    const groupPaymentStatus = String(
        summary?.paymentStatus || group.paymentStatus || "PENDING"
    ).toUpperCase();

    resultsContainer.innerHTML = `

        <div class="booking-card">

            <h3>${escapeHTML(group.trainName)}</h3>

            <p><strong>Group Code:</strong>
                ${escapeHTML(group.groupCode)}</p>

            <p><strong>Train Number:</strong>
                ${escapeHTML(group.trainNumber)}</p>

            <p><strong>Passengers:</strong>
                ${escapeHTML(group.passengerCount)}</p>

            <p><strong>Booking Status:</strong>
                ${escapeHTML(status)}
            </p>

            <h4>Group Payment Summary</h4>

            <p><strong>Total Fare:</strong>
                ₹${escapeHTML(group.totalFare)}</p>

            <p><strong>Discount:</strong>
                ₹${escapeHTML(group.discount)}</p>

            <p><strong>Final Fare:</strong>
                ₹${escapeHTML(group.finalFare)}</p>

            <p><strong>Paid Amount:</strong>
                ₹${escapeHTML(summary?.paidAmount ?? "0.00")}</p>

            <p><strong>Pending Amount:</strong>
                ₹${escapeHTML(summary?.pendingAmount ?? group.finalFare)}</p>

            <p><strong>Failed Amount:</strong>
                ₹${escapeHTML(summary?.failedAmount ?? "0.00")}</p>

            <p><strong>Refunded Amount:</strong>
                ₹${escapeHTML(summary?.refundedAmount ?? "0.00")}</p>

            <p><strong>Overall Payment Status:</strong>
                <span style="color:${paymentColor(groupPaymentStatus)};font-weight:bold">
                    ${escapeHTML(groupPaymentStatus)}
                </span>
            </p>

            <hr>

            <h4>Passenger Details and Payments</h4>

            ${passengerHTML}

            <hr>

            <p><strong>Booking Date:</strong>
                ${escapeHTML(group.bookingDate)}</p>

            ${
                status === "CONFIRMED"
                ? `
                    <a
                        href="ticket.html?groupCode=${encodeURIComponent(group.groupCode)}"
                        style="${buttonStyle("#087f8c")}">
                        View / Download Group Ticket
                    </a>
                `
                : ""
            }

        </div>
    `;
}

// ============================================
// SIMULATE GROUP PASSENGER PAYMENT
// ============================================

async function simulateGroupPayment(groupCode, bookingId, button) {

    const confirmed = confirm(
        "Proceed with simulated passenger payment?\n\n" +
        "No real money will be deducted."
    );

    if (!confirmed) return;

    try {
        button.disabled = true;
        button.textContent = "Processing...";

        const response = await apiPost(
            `/payments/groups/${encodeURIComponent(groupCode)}/bookings/${bookingId}/success`,
            {}
        );

        if (!response || response.paymentStatus !== "SUCCESS") {
            throw new Error("Payment was not marked successful.");
        }

        alert(
            "Passenger payment successful!\n" +
            "Booking ID: " + bookingId +
            "\nNo real money was deducted."
        );

        const updatedGroup = await apiGet(
            `/group-bookings/code/${encodeURIComponent(groupCode)}`
        );

        await displayGroupBooking(updatedGroup);

    } catch (error) {
        alert("Payment failed: " + error.message);

        button.disabled = false;
        button.textContent = "Try Payment Again";
    }
}

// ============================================
// CANCEL BOOKING
// ============================================

async function cancelBooking(bookingId) {

    const confirmed = confirm(
        "Are you sure you want to cancel this booking?\n\n" +
        "If payment was successful, the system will record a simulated refund."
    );

    if (!confirmed) return;

    try {
        await apiPut(`/bookings/${bookingId}/cancel`, {});

        alert(
            "Booking cancelled successfully.\n\n" +
            "Your updated booking and payment status will be displayed."
        );

        await loadBookings();

    } catch (error) {
        alert("Cancellation failed: " + error.message);
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function buttonStyle(background) {
    return `
        display:inline-block;
        background:${background};
        color:white;
        padding:9px 15px;
        border:none;
        border-radius:6px;
        text-decoration:none;
        font-size:13px;
        cursor:pointer;
        margin:6px 6px 6px 0;
    `;
}

function paymentColor(status) {

    switch (String(status).toUpperCase()) {
        case "SUCCESS":
            return "#078c79";
        case "FAILED":
            return "#dc2626";
        case "REFUNDED":
            return "#2563eb";
        default:
            return "#d97706";
    }
}

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ============================================
// EVENTS
// ============================================

findButton.addEventListener("click", findBooking);

if (localStorage.getItem("token")) {
    loadBookings();
}
// Make functions accessible to HTML onclick handlers
window.simulateIndividualPayment = simulateIndividualPayment;
window.simulateGroupPayment = simulateGroupPayment;
window.cancelBooking = cancelBooking;
// Make booking actions accessible to HTML onclick
window.simulateIndividualPayment = simulateIndividualPayment;
window.simulateGroupPayment = simulateGroupPayment;
window.cancelBooking = cancelBooking;