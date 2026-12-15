
/* ============================================
   VELORAIL - INDIVIDUAL BOOKING
   Spring Boot + MySQL + Payment Simulation
============================================ */

const selectedTrainDetails = document.getElementById("selectedTrainDetails");
const bookingForm = document.getElementById("bookingForm");
const confirmation = document.getElementById("bookingConfirmation");
const cancelButton = document.getElementById("cancelBooking");

const params = new URLSearchParams(window.location.search);
const trainId = Number(params.get("trainId"));

let selectedTrain = null;
let currentBookingId = null;

// ============================================
// HELPER FUNCTIONS
// ============================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}

function formatDateTime(value) {
    if (!value) return "Not available";

    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

// ============================================
// LOAD SELECTED TRAIN
// ============================================

async function loadSelectedTrain() {

    if (!trainId || Number.isNaN(trainId)) {
        selectedTrainDetails.textContent = "Invalid train selection.";
        bookingForm.style.display = "none";
        return;
    }

    selectedTrainDetails.textContent = "Loading train details...";

    try {
        const trains = await apiGet("/trains");

        selectedTrain = trains.find(
            train => Number(train.trainId ?? train.id) === trainId
        );

        if (!selectedTrain) {
            selectedTrainDetails.textContent = "Train not found.";
            bookingForm.style.display = "none";
            return;
        }

        displaySelectedTrain();

        document.getElementById("passengerName").value =
            localStorage.getItem("fullName") || "";

        document.getElementById("passengerEmail").value =
            localStorage.getItem("loggedInEmail") || "";

    } catch (error) {
        selectedTrainDetails.textContent =
            "Unable to load train details. Please try again.";

        console.error("Train loading error:", error);
    }
}

// ============================================
// DISPLAY TRAIN INFORMATION
// ============================================

function displaySelectedTrain() {

    selectedTrainDetails.innerHTML = `
        <h3>${escapeHTML(selectedTrain.trainName)}</h3>

        <p>Train Number: ${escapeHTML(selectedTrain.trainNumber)}</p>

        <div class="journey-details">
            <div>
                <h4>${escapeHTML(selectedTrain.source)}</h4>
                <p>${escapeHTML(formatDateTime(selectedTrain.departureTime))}</p>
            </div>

            <div>━━━━━━➜</div>

            <div>
                <h4>${escapeHTML(selectedTrain.destination)}</h4>
                <p>${escapeHTML(formatDateTime(selectedTrain.arrivalTime))}</p>
            </div>
        </div>

        <p>Fare: ₹${escapeHTML(selectedTrain.fare)}</p>
        <p>Available Seats: ${escapeHTML(selectedTrain.availableSeats)}</p>
    `;
}

// ============================================
// DISPLAY BOOKING CONFIRMATION
// ============================================

function displayBookingConfirmation(booking) {

    currentBookingId = booking.bookingId;

    const status = String(booking.bookingStatus || "").toUpperCase();

    const paymentStatus = String(
        booking.paymentStatus || "PENDING"
    ).toUpperCase();

    // Both CONFIRMED and WAITING bookings can be paid.
    const canPay =
        (status === "CONFIRMED" || status === "WAITING") &&
        paymentStatus === "PENDING";

    const isRefunded = paymentStatus === "REFUNDED";

    confirmation.innerHTML = `
        <div class="booking-success">

            <h2>Booking Submitted Successfully!</h2>

            <p><strong>Booking ID:</strong>
                ${escapeHTML(booking.bookingId)}</p>

            <p><strong>Train:</strong>
                ${escapeHTML(booking.trainName)}</p>

            <p><strong>Train Number:</strong>
                ${escapeHTML(booking.trainNumber)}</p>

            <p><strong>Passenger:</strong>
                ${escapeHTML(booking.passengerName)}</p>

            <p><strong>Age:</strong>
                ${escapeHTML(booking.passengerAge)}</p>

            <p><strong>Seat Number:</strong>
                ${booking.seatNumber != null
                    ? escapeHTML(booking.seatNumber)
                    : "Not allocated yet"}</p>

            <p><strong>Fare:</strong>
                ₹${escapeHTML(booking.fare)}</p>

            <h3>Booking Status: ${escapeHTML(status)}</h3>

            <p>
                ${status === "CONFIRMED"
                    ? "Your seat has been confirmed!"
                    : status === "WAITING"
                        ? "You have been added to the waiting list."
                        : "Your booking status is " + escapeHTML(status)}
            </p>

            <hr>

            <h3>Payment Details</h3>

            <p>
                <strong>Payment Status:</strong>
                <span id="paymentStatusText"
                    style="font-weight:bold;color:${
                        paymentStatus === "SUCCESS" ? "#078c79" :
                        paymentStatus === "REFUNDED" ? "#2563eb" :
                        "#d97706"
                    }">
                    ${escapeHTML(paymentStatus)}
                </span>
            </p>

            ${
                canPay
                    ? `
                        <div id="paymentArea" style="margin-top:20px">

                            <p>
                                Amount payable:
                                <strong>₹${escapeHTML(booking.fare)}</strong>
                            </p>

                            ${
                                status === "WAITING"
                                    ? `<p style="color:#d97706">
                                        You can pay while on the waiting list.
                                        Payment does not guarantee seat confirmation.
                                      </p>`
                                    : ""
                            }

                            <p style="font-size:13px;color:#64748b">
                                Simulation mode: No real money will be deducted.
                            </p>

                            <button
                                type="button"
                                id="payNowButton"
                                onclick="simulatePayment()"
                                style="
                                    background:#078c79;
                                    color:white;
                                    padding:13px 25px;
                                    border:none;
                                    border-radius:7px;
                                    font-size:16px;
                                    font-weight:bold;
                                    cursor:pointer;
                                    margin-top:10px;
                                ">
                                Pay ₹${escapeHTML(booking.fare)} Now
                            </button>

                        </div>
                    `
                    : paymentStatus === "SUCCESS"
                        ? `
                            <h3 style="color:#078c79">
                                ✓ Payment Successful!
                            </h3>
                            ${
                                status === "WAITING"
                                    ? `<p>Your payment is recorded, but your seat is still waitlisted.</p>`
                                    : `<p>Your payment has been recorded successfully.</p>`
                            }
                        `
                        : isRefunded
                            ? `
                                <h3 style="color:#2563eb">
                                    ✓ Refunded to your account
                                </h3>
                                <p>Simulated refund only. No actual money was transferred.</p>
                            `
                            : status === "CANCELLED"
                                ? `<p>This booking is cancelled. Payment is not available.</p>`
                                : ""
            }

            <p style="margin-top:20px">
                <a href="my-bookings.html">Go to My Bookings</a>
            </p>

        </div>
    `;

    bookingForm.style.display = "none";
}

// ============================================
// SIMULATE PAYMENT
// ============================================

async function simulatePayment() {

    if (!currentBookingId) {
        alert("Booking ID not available.");
        return;
    }

    const amount = confirmation.querySelector(
        "#paymentArea strong"
    )?.textContent || selectedTrain?.fare;

    const confirmed = confirm(
        "Proceed with simulated payment?\n\n" +
        "Amount: " + amount +
        "\n\nNo real money will be deducted."
    );

    if (!confirmed) return;

    const payButton = document.getElementById("payNowButton");

    if (!payButton) return;

    try {
        payButton.disabled = true;
        payButton.textContent = "Processing Payment...";

        const response = await apiPost(
            `/payments/bookings/${currentBookingId}/success`,
            {}
        );

        if (!response || response.paymentStatus !== "SUCCESS") {
            throw new Error("Payment could not be confirmed.");
        }

        const paymentStatusText =
            document.getElementById("paymentStatusText");

        if (paymentStatusText) {
            paymentStatusText.textContent = "SUCCESS";
            paymentStatusText.style.color = "#078c79";
        }

        const paymentArea = document.getElementById("paymentArea");

        if (paymentArea) {
            const currentStatus = confirmation.querySelector(
                ".booking-success h3"
            )?.textContent || "";

            const isWaiting = currentStatus.includes("WAITING");

            paymentArea.innerHTML = `
                <h3 style="color:#078c79">
                    ✓ Payment Successful!
                </h3>

                <p>
                    <strong>Amount Paid:</strong>
                    ${escapeHTML(amount)}
                </p>

                <p>
                    <strong>Transaction Status:</strong> SUCCESS
                </p>

                ${
                    isWaiting
                        ? `<p style="color:#d97706">
                            Your payment is recorded, but your booking
                            remains on the waiting list.
                          </p>`
                        : ""
                }

                <p style="color:#64748b;font-size:13px">
                    This was a simulated payment.
                    No real money was deducted.
                </p>

                <a href="my-bookings.html"
                    style="
                        display:inline-block;
                        background:#087f8c;
                        color:white;
                        padding:10px 18px;
                        border-radius:6px;
                        text-decoration:none;
                        margin-top:10px;
                    ">
                    View My Bookings
                </a>
            `;
        }

        alert("Payment Successful! Your payment status has been saved.");

    } catch (error) {
        alert("Payment failed: " + error.message);

        if (payButton) {
            payButton.disabled = false;
            payButton.textContent = "Try Payment Again";
        }

        console.error("Payment error:", error);
    }
}

// ============================================
// SUBMIT BOOKING
// ============================================

bookingForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login before booking.");
        window.location.href = "login.html";
        return;
    }

    if (!selectedTrain) {
        alert("Train details are not available.");
        return;
    }

    const passengerName =
        document.getElementById("passengerName").value.trim();

    const passengerAge =
        Number(document.getElementById("passengerAge").value);

    if (passengerName.length < 2) {
        alert("Please enter a valid passenger name.");
        return;
    }

    if (!Number.isInteger(passengerAge) ||
        passengerAge < 1 || passengerAge > 120) {
        alert("Please enter a valid age between 1 and 120.");
        return;
    }

    const submitButton = bookingForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Processing Booking...";

    try {
        const booking = await apiPost("/bookings", {
            trainId: selectedTrain.trainId ?? selectedTrain.id,
            passengerName: passengerName,
            passengerAge: passengerAge
        });

        displayBookingConfirmation(booking);

    } catch (error) {
        alert("Booking failed: " + error.message);

        console.error("Booking error:", error);

        submitButton.disabled = false;
        submitButton.textContent = "Confirm Booking";
    }
});

// ============================================
// CANCEL BUTTON
// ============================================

cancelButton.addEventListener("click", function() {
    window.location.href = "search.html";
});

// ============================================
// START
// ============================================

loadSelectedTrain();
// Make payment function accessible to HTML onclick
window.simulatePayment = simulatePayment;