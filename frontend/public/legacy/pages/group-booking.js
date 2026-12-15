
const trainSelect = document.getElementById("groupTrain");
const passengerList = document.getElementById("passengerList");
const addPassengerButton = document.getElementById("addPassenger");
const calculateButton = document.getElementById("calculateGroup");
const groupSummary = document.getElementById("groupSummary");

const MAX_PASSENGERS = 6;

// ============================================
// 1. LOAD TRAINS FROM BACKEND
// ============================================

async function loadTrains() {

    try {

        const trains = await apiGet("/trains");

        trainSelect.innerHTML =
            '<option value="">Choose a train</option>';

        trains.forEach(train => {

            const option = document.createElement("option");

            option.value = train.trainId;

            option.textContent =
                `${train.trainNumber} - ${train.trainName} ` +
                `(${train.source} to ${train.destination}) - ₹${train.fare}`;

            trainSelect.appendChild(option);

        });

    } catch (error) {

        groupSummary.textContent =
            "Unable to load trains. Please try again.";

        console.error("Train loading error:", error);

    }
}


// ============================================
// 2. ADD PASSENGER
// ============================================

function addPassenger() {

    const currentCount =
        passengerList.querySelectorAll(".passenger-card").length;

    if (currentCount >= MAX_PASSENGERS) {

        alert("Maximum 6 passengers allowed.");
        return;

    }

    const passengerCard = document.createElement("div");

    passengerCard.className = "passenger-card";

    passengerCard.innerHTML = `
        <div class="form-group">

            <label>Passenger Name</label>

            <input
                type="text"
                class="passenger-name"
                placeholder="Enter passenger name"
                required
            >

        </div>

        <div class="form-group">

            <label>Passenger Age</label>

            <input
                type="number"
                class="passenger-age"
                placeholder="Enter age"
                min="1"
                max="120"
                required
            >

        </div>

        <button type="button" class="remove-passenger">
            Remove
        </button>
    `;

    passengerList.appendChild(passengerCard);

    passengerCard
        .querySelector(".remove-passenger")
        .addEventListener("click", function () {

            if (
                passengerList.querySelectorAll(".passenger-card").length <= 1
            ) {

                alert("At least one passenger is required.");
                return;

            }

            passengerCard.remove();

        });

}


// ============================================
// 3. COLLECT PASSENGER DETAILS
// ============================================

function getPassengers() {

    const passengerCards =
        passengerList.querySelectorAll(".passenger-card");

    const passengers = [];

    for (const card of passengerCards) {

        const name =
            card.querySelector(".passenger-name").value.trim();

        const age =
            Number(card.querySelector(".passenger-age").value);

        if (!name || !Number.isInteger(age) || age < 1 || age > 120) {

            throw new Error(
                "Please enter valid passenger names and ages."
            );

        }

        passengers.push({

            passengerName: name,
            passengerAge: age

        });

    }

    return passengers;

}


// ============================================
// 4. SPLIT FINAL FARE EQUALLY
// ============================================

function splitFare(totalFare, passengerCount) {

    const totalPaise = Math.round(totalFare * 100);

    const baseShare = Math.floor(totalPaise / passengerCount);

    const remainder = totalPaise % passengerCount;

    return Array.from(
        { length: passengerCount },
        (_, index) => {

            const amount =
                baseShare + (index < remainder ? 1 : 0);

            return (amount / 100).toFixed(2);

        }
    );

}


// ============================================
// 5. DISPLAY GROUP BOOKING WITH PAYMENT BUTTONS
// ============================================

async function displayGroupSummary(data) {

    let paymentSummary = null;

    // Fetch current payment information
    try {

        paymentSummary = await apiGet(
            `/payments/groups/${encodeURIComponent(data.groupCode)}/summary`
        );

    } catch (error) {

        console.error(
            "Unable to load group payment summary:",
            error
        );

    }

    const bookings = Array.isArray(data.bookings)
        ? data.bookings
        : [];

    const contributions = splitFare(
        Number(data.finalFare),
        data.passengerCount
    );

    const summaryPassengers =
        paymentSummary?.passengers || [];

    let passengerHTML = "";

    bookings.forEach((booking, index) => {

        // Find this passenger's payment information
        const passengerPayment = summaryPassengers.find(
            item =>
                Number(item.bookingId) === Number(booking.bookingId)
        );

        const paymentStatus = String(
            passengerPayment?.paymentStatus ||
            booking.paymentStatus ||
            "PENDING"
        ).toUpperCase();

        const bookingStatus = String(
            booking.bookingStatus ||
            data.bookingStatus ||
            ""
        ).toUpperCase();

        // Only confirmed passengers with pending payments can pay
        const canPay =
            bookingStatus === "CONFIRMED" &&
            paymentStatus === "PENDING";

        const statusColor =
            paymentStatus === "SUCCESS"
                ? "#078c79"
                : paymentStatus === "FAILED"
                    ? "#dc2626"
                    : "#d97706";

        passengerHTML += `

            <div class="group-passenger-result"
                style="
                    padding:15px;
                    margin:12px 0;
                    background:#f7fafa;
                    border-radius:8px;
                    border:1px solid #e2e8f0;
                ">

                <h4>
                    ${escapeHTML(booking.passengerName)}
                </h4>

                <p>
                    <strong>Age:</strong>
                    ${escapeHTML(booking.passengerAge)}
                </p>

                <p>
                    <strong>Seat:</strong>
                    ${escapeHTML(booking.seatNumber ?? "Not allocated")}
                </p>

                <p>
                    <strong>Booking ID:</strong>
                    ${escapeHTML(booking.bookingId)}
                </p>

                <p>
                    <strong>Booking Status:</strong>
                    ${escapeHTML(bookingStatus)}
                </p>

                <p>
                    <strong>Contribution:</strong>
                    ₹${contributions[index]}
                </p>

                <p>
                    <strong>Payment Status:</strong>

                    <span style="
                        color:${statusColor};
                        font-weight:bold;
                    ">
                        ${escapeHTML(paymentStatus)}
                    </span>

                </p>

                ${
                    canPay
                    ? `

                        <button
                            type="button"
                            class="group-pay-button"
                            onclick="simulateGroupPassengerPayment(
                                '${escapeHTML(data.groupCode)}',
                                ${Number(booking.bookingId)},
                                this
                            )"
                            style="
                                background:#078c79;
                                color:white;
                                border:none;
                                padding:10px 20px;
                                border-radius:6px;
                                cursor:pointer;
                                font-weight:bold;
                                margin:8px 0;
                            ">

                            Pay ₹${contributions[index]}

                        </button>

                    `
                    : ""
                }

            </div>

        `;

    });


    const overallPaymentStatus = String(
        paymentSummary?.paymentStatus ||
        data.paymentStatus ||
        "PENDING"
    ).toUpperCase();


    groupSummary.innerHTML = `

        <div class="group-result-card">

            <h3>Group Booking Successful!</h3>

            <p>
                <strong>Group Code:</strong>
                ${escapeHTML(data.groupCode)}
            </p>

            <p>
                <strong>Train:</strong>
                ${escapeHTML(data.trainName)}
            </p>

            <p>
                <strong>Train Number:</strong>
                ${escapeHTML(data.trainNumber)}
            </p>

            <p>
                <strong>Passengers:</strong>
                ${escapeHTML(data.passengerCount)}
            </p>

            <p>
                <strong>Booking Status:</strong>
                ${escapeHTML(data.bookingStatus)}
            </p>

            <hr>

            <h4>Group Fare Summary</h4>

            <p>
                Total Fare:
                ₹${Number(data.totalFare).toFixed(2)}
            </p>

            <p>
                Discount:
                ₹${Number(data.discount).toFixed(2)}
            </p>

            <h3>
                Final Fare:
                ₹${Number(data.finalFare).toFixed(2)}
            </h3>

            <p>
                <strong>Paid Amount:</strong>
                ₹${escapeHTML(paymentSummary?.paidAmount ?? "0.00")}
            </p>

            <p>
                <strong>Pending Amount:</strong>
                ₹${escapeHTML(
                    paymentSummary?.pendingAmount ??
                    data.finalFare
                )}
            </p>

            <p>
                <strong>Overall Payment Status:</strong>

                <span style="font-weight:bold">
                    ${escapeHTML(overallPaymentStatus)}
                </span>
            </p>

            <hr>

            <h4>Passenger Details & Payments</h4>

            ${passengerHTML}

            <p>
                Each passenger can pay their own contribution separately.
            </p>

            <p style="
                font-size:13px;
                color:#64748b;
            ">
                Note: This is a simulated payment.
                No real money will be deducted.
            </p>

        </div>

    `;

}


// ============================================
// 6. SIMULATE INDIVIDUAL GROUP PASSENGER PAYMENT
// ============================================

async function simulateGroupPassengerPayment(
    groupCode,
    bookingId,
    button
) {

    const confirmed = confirm(

        "Proceed with simulated payment?\n\n" +

        "Booking ID: " + bookingId +

        "\n\nNo real money will be deducted."

    );

    if (!confirmed) return;

    try {

        button.disabled = true;

        button.textContent = "Processing Payment...";

        // Call existing backend payment endpoint
        const response = await apiPost(

            `/payments/groups/${encodeURIComponent(groupCode)}/bookings/${bookingId}/success`,

            {}

        );

        if (response.paymentStatus !== "SUCCESS") {

            throw new Error(
                "Payment was not marked successful."
            );

        }

        alert(

            "Passenger Payment Successful!\n\n" +

            "Booking ID: " + bookingId +

            "\nPayment Status: SUCCESS" +

            "\n\nNo real money was deducted."

        );

        // Fetch updated group booking
        const updatedGroup = await apiGet(

            `/group-bookings/code/${encodeURIComponent(groupCode)}`

        );

        // Refresh payment statuses and passenger buttons
        await displayGroupSummary(updatedGroup);

    } catch (error) {

        alert(
            "Payment failed: " + error.message
        );

        button.disabled = false;

        button.textContent = "Try Payment Again";

        console.error(
            "Group payment error:",
            error
        );

    }

}


// ============================================
// 7. CREATE GROUP BOOKING
// ============================================

async function calculateGroupFare() {

    try {

        const trainId = Number(trainSelect.value);

        if (!trainId) {

            alert("Please select a train.");
            return;

        }

        const passengers = getPassengers();

        calculateButton.disabled = true;

        calculateButton.textContent = "Processing...";

        groupSummary.textContent =
            "Creating your group booking...";

        const requestData = {

            trainId: trainId,
            passengers: passengers

        };

        const response = await apiPost(

            "/group-bookings",

            requestData

        );

        // Save group code for restoring after refresh
        localStorage.setItem(
            "lastGroupCode",
            response.groupCode
        );

        await displayGroupSummary(response);

    } catch (error) {

        groupSummary.textContent =
            error.message || "Group booking failed.";

        console.error(
            "Group booking error:",
            error
        );

    } finally {

        calculateButton.disabled = false;

        calculateButton.textContent =
            "Calculate Group Fare";

    }

}


// ============================================
// 8. RESTORE PREVIOUS BOOKING AFTER REFRESH
// ============================================

async function restoreLastGroupBooking() {

    const savedGroupCode =
        localStorage.getItem("lastGroupCode");

    if (!savedGroupCode) {
        return;
    }

    try {

        groupSummary.textContent =
            "Loading your previous booking...";

        const response = await apiGet(

            `/group-bookings/code/${encodeURIComponent(savedGroupCode)}`

        );

        await displayGroupSummary(response);

    } catch (error) {

        groupSummary.textContent =
            "Unable to restore booking. Please log in again.";

        console.error(
            "Restore booking error:",
            error
        );

    }

}


// ============================================
// 9. PREVENT HTML INJECTION
// ============================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);

}


// ============================================
// 10. EVENT LISTENERS
// ============================================

addPassengerButton.addEventListener(
    "click",
    addPassenger
);

calculateButton.addEventListener(
    "click",
    calculateGroupFare
);

trainSelect.addEventListener("change", function () {

    groupSummary.innerHTML = "";

});


// ============================================
// 11. INITIAL SETUP
// ============================================

addPassenger();

loadTrains();

restoreLastGroupBooking();
// Make group payment function accessible to HTML onclick
window.simulateGroupPassengerPayment = simulateGroupPassengerPayment;