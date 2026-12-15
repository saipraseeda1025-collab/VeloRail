
// ============================================
// VELORAIL - RAILWAY MANAGEMENT SYSTEM
// Frontend JavaScript
// ============================================


// 1. TEMPORARY TRAIN DATA
// This will later be replaced by Spring Boot API data.

const trains = [
    {
        id: 1,
        number: "12601",
        name: "Chennai Express",
        source: "Chennai",
        destination: "Bangalore",
        departure: "06:00 AM",
        arrival: "12:00 PM",
        fare: 500,
        seats: 45
    },
    {
        id: 2,
        number: "12609",
        name: "Bangalore Superfast",
        source: "Chennai",
        destination: "Bangalore",
        departure: "08:30 AM",
        arrival: "02:30 PM",
        fare: 650,
        seats: 28
    },
    {
        id: 3,
        number: "12615",
        name: "Kaveri Express",
        source: "Chennai",
        destination: "Mysore",
        departure: "09:00 PM",
        arrival: "06:00 AM",
        fare: 750,
        seats: 12
    },
    {
        id: 4,
        number: "12602",
        name: "Bangalore Mail",
        source: "Bangalore",
        destination: "Chennai",
        departure: "07:00 AM",
        arrival: "01:00 PM",
        fare: 550,
        seats: 32
    }
];


// 2. TEMPORARY BOOKING STORAGE

let individualBookings = [];
let groupBookings = [];


// Helper to safely display user-entered text in HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// ============================================
// 3. TRAIN SEARCH
// ============================================

const searchForm = document.getElementById("trainSearchForm");
const results = document.getElementById("searchResults");

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const source = document.getElementById("source").value.trim();
    const destination = document.getElementById("destination").value.trim();

    if (source.toLowerCase() === destination.toLowerCase()) {
        results.innerHTML =
            "<p class='error-message'>Source and destination cannot be the same.</p>";
        return;
    }

    const matchingTrains = trains.filter(train =>
        train.source.toLowerCase() === source.toLowerCase() &&
        train.destination.toLowerCase() === destination.toLowerCase()
    );

    displayTrains(matchingTrains);

});


// Display train cards

function displayTrains(trainList) {

    if (trainList.length === 0) {

        results.innerHTML = `
            <h3>No trains found</h3>
            <p>Try another source and destination.</p>
            <p class="demo-note">These are temporary demonstration results.</p>
        `;

        return;
    }

    results.innerHTML = `
        <h3 class="results-heading">
            ${trainList.length} Train(s) Found
        </h3>

        <p class="demo-note">
            Demonstration data – actual train information will come from the backend.
        </p>

        <div class="train-list">

            ${trainList.map(train => `

                <div class="train-card">

                    <div class="train-title">
                        <div>
                            <h3>${escapeHTML(train.name)}</h3>
                            <p>Train No: ${escapeHTML(train.number)}</p>
                        </div>

                        <span class="train-icon-small">🚆</span>
                    </div>

                    <div class="journey-details">

                        <div>
                            <h4>${escapeHTML(train.departure)}</h4>
                            <p>${escapeHTML(train.source)}</p>
                        </div>

                        <div class="journey-line">━━━━━━➜</div>

                        <div>
                            <h4>${escapeHTML(train.arrival)}</h4>
                            <p>${escapeHTML(train.destination)}</p>
                        </div>

                    </div>

                    <div class="train-bottom">

                        <div>
                            <p>Ticket Fare</p>
                            <h3>₹${train.fare}</h3>
                        </div>

                        <div>
                            <p>Available Seats</p>
                            <h3>${train.seats}</h3>
                        </div>

                        <button
                            class="book-button"
                            data-train-id="${train.id}">
                            Book Now
                        </button>

                    </div>

                </div>

            `).join("")}

        </div>
    `;
}


// ============================================
// 4. INDIVIDUAL BOOKING
// ============================================

const bookingSection = document.getElementById("booking");
const bookingForm = document.getElementById("bookingForm");
const selectedTrainDetails = document.getElementById("selectedTrainDetails");
const confirmation = document.getElementById("bookingConfirmation");

let selectedTrain = null;


// Handle Book Now buttons

results.addEventListener("click", function(event) {

    const button = event.target.closest(".book-button");

    if (!button) return;

    const trainId = Number(button.dataset.trainId);

    selectedTrain = trains.find(train => train.id === trainId);

    if (!selectedTrain) return;

    document.getElementById("bookingTrainId").value = selectedTrain.id;

    selectedTrainDetails.innerHTML = `
        <h3>${escapeHTML(selectedTrain.name)}</h3>
        <p>Train Number: ${escapeHTML(selectedTrain.number)}</p>
        <p>${escapeHTML(selectedTrain.source)} → ${escapeHTML(selectedTrain.destination)}</p>
        <p>Departure: ${escapeHTML(selectedTrain.departure)}</p>
        <p>Arrival: ${escapeHTML(selectedTrain.arrival)}</p>
        <p><strong>Ticket Fare: ₹${selectedTrain.fare}</strong></p>
    `;

    confirmation.innerHTML = "";
    bookingForm.reset();

    bookingSection.hidden = false;

    bookingSection.scrollIntoView({
        behavior: "smooth"
    });

});


// Handle individual booking submission

bookingForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!selectedTrain) return;

    const passengerName =
        document.getElementById("passengerName").value.trim();

    const email =
        document.getElementById("passengerEmail").value.trim();

    const phone =
        document.getElementById("passengerPhone").value.trim();

    if (!passengerName || !email || !phone) {

        confirmation.innerHTML =
            "<p class='booking-error'>Please fill all details.</p>";

        return;
    }

    // Temporary frontend booking

    const booking = {
        bookingId: "VR" + Date.now(),
        trainId: selectedTrain.id,
        trainName: selectedTrain.name,
        passengerName: passengerName,
        email: email,
        phone: phone,
        amount: selectedTrain.fare,
        status: "CONFIRMED",
        paymentStatus: "PENDING"
    };

    // Save booking in temporary array

    individualBookings.push(booking);

    confirmation.innerHTML = `
        <div class="booking-success">

            <h3>Booking Successful!</h3>

            <p>Booking ID: ${escapeHTML(booking.bookingId)}</p>
            <p>Passenger: ${escapeHTML(booking.passengerName)}</p>
            <p>Train: ${escapeHTML(booking.trainName)}</p>
            <p>Amount: ₹${booking.amount}</p>
            <p>Status: ${booking.status}</p>
            <p>Payment: ${booking.paymentStatus}</p>

            <strong>Please save your booking ID.</strong>

        </div>
    `;

    bookingForm.reset();

});


// Cancel booking form

document.getElementById("cancelBooking").addEventListener("click", function() {

    bookingSection.hidden = true;
    bookingForm.reset();
    confirmation.innerHTML = "";
    selectedTrain = null;

});


// ============================================
// 5. GROUP BOOKING
// ============================================

const groupTrain = document.getElementById("groupTrain");
const passengerList = document.getElementById("passengerList");
const addPassengerButton = document.getElementById("addPassenger");
const calculateGroupButton = document.getElementById("calculateGroup");
const groupSummary = document.getElementById("groupSummary");


// Populate train dropdown

trains.forEach(train => {

    const option = document.createElement("option");

    option.value = train.id;

    option.textContent =
        train.name + " (" + train.source + " → " +
        train.destination + ") - ₹" + train.fare;

    groupTrain.appendChild(option);

});


// Add passenger input

function addPassenger() {

    const count = passengerList.children.length;

    if (count >= 6) {
        alert("Maximum 6 passengers are allowed.");
        return;
    }

    const passengerNumber = count + 1;

    const row = document.createElement("div");

    row.className = "passenger-row";

    const input = document.createElement("input");

    input.type = "text";
    input.className = "group-passenger-name";
    input.placeholder = "Enter passenger " + passengerNumber + " name";
    input.required = true;
    input.minLength = 2;

    const removeButton = document.createElement("button");

    removeButton.type = "button";
    removeButton.className = "remove-button";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function() {

        row.remove();

        updatePassengerLabels();

        groupSummary.innerHTML = "";

    });

    row.appendChild(input);
    row.appendChild(removeButton);

    passengerList.appendChild(row);

    groupSummary.innerHTML = "";

}


// Update passenger numbering

function updatePassengerLabels() {

    const inputs =
        document.querySelectorAll(".group-passenger-name");

    inputs.forEach((input, index) => {

        input.placeholder =
            "Enter passenger " + (index + 1) + " name";

    });

}


// Add first passenger by default

addPassenger();


// Add passenger button

addPassengerButton.addEventListener("click", addPassenger);


// Calculate group fare

calculateGroupButton.addEventListener("click", function() {

    const trainId = Number(groupTrain.value);

    const selectedGroupTrain =
        trains.find(train => train.id === trainId);

    const passengerInputs =
        document.querySelectorAll(".group-passenger-name");

    const passengerNames = Array.from(passengerInputs)
        .map(input => input.value.trim());

    const count = passengerNames.length;


    // Validation

    if (!selectedGroupTrain) {

        groupSummary.innerHTML =
            "<p class='group-error'>Please select a train.</p>";

        return;
    }

    if (count < 1 || count > 6) {

        groupSummary.innerHTML =
            "<p class='group-error'>Group must contain 1–6 passengers.</p>";

        return;
    }

    if (passengerNames.some(name => name.length < 2)) {

        groupSummary.innerHTML =
            "<p class='group-error'>Enter a valid name for every passenger.</p>";

        return;
    }


    // Fare calculation

    const subtotal = selectedGroupTrain.fare * count;

    const discountRate = count >= 5 ? 0.05 : 0;

    const discount = Number(
        (subtotal * discountRate).toFixed(2)
    );

    const total = Number(
        (subtotal - discount).toFixed(2)
    );


    // Split amount accurately in paise

    const totalPaise = Math.round(total * 100);

    const baseShare = Math.floor(totalPaise / count);

    const remainder = totalPaise % count;

    const contributions = passengerNames.map((name, index) => {

        const amountPaise =
            baseShare + (index < remainder ? 1 : 0);

        return {
            name: name,
            amount: (amountPaise / 100).toFixed(2)
        };

    });


    // Generate unique demo group code

    const groupCode =
        "VRG" + Date.now().toString().slice(-8);


    // Save group booking

    const groupBooking = {

        groupCode: groupCode,

        trainId: selectedGroupTrain.id,

        trainName: selectedGroupTrain.name,

        passengerCount: count,

        subtotal: subtotal,

        discount: discount,

        total: total,

        contributions: contributions,

        paymentStatus: "PENDING"

    };

    groupBookings.push(groupBooking);


    // Display group summary

    groupSummary.innerHTML = `

        <div class="group-summary">

            <h3>Group Booking Summary</h3>

            <p>
                <strong>Group Code:</strong>
                ${escapeHTML(groupCode)}
            </p>

            <p>
                <strong>Train:</strong>
                ${escapeHTML(selectedGroupTrain.name)}
            </p>

            <p>
                <strong>Passenger Count:</strong>
                ${count}
            </p>

            <hr>

            <p>Subtotal: ₹${subtotal.toFixed(2)}</p>

            <p class="discount-label">
                Group Discount: -₹${discount.toFixed(2)}
                (${discountRate * 100}%)
            </p>

            <p class="total">
                Final Total: ₹${total.toFixed(2)}
            </p>

            <hr>

            <h3>Passenger-wise Amount</h3>

            ${contributions.map(person => `

                <p>
                    ${escapeHTML(person.name)}:
                    <strong>₹${person.amount}</strong>
                </p>

            `).join("")}

            <p>
                <strong>Payment Status:</strong>
                ${groupBooking.paymentStatus}
            </p>

            <p class="demo-note">
                Demo booking. Details are stored temporarily in the browser.
            </p>

        </div>

    `;

});


// ============================================
// 6. MY BOOKINGS
// ============================================

const findBookingButton =
    document.getElementById("findBooking");

const bookingSearchId =
    document.getElementById("bookingSearchId");

const myBookingResults =
    document.getElementById("myBookingResults");


// Find booking using booking ID or group code

findBookingButton.addEventListener("click", function() {

    const searchId =
        bookingSearchId.value.trim().toUpperCase();

    if (!searchId) {

        myBookingResults.innerHTML =
            "<p class='booking-message'>Please enter a booking ID or group code.</p>";

        return;
    }


    const individualBooking = individualBookings.find(
        booking => booking.bookingId.toUpperCase() === searchId
    );

    const groupBooking = groupBookings.find(
        booking => booking.groupCode.toUpperCase() === searchId
    );


    if (individualBooking) {

        displayIndividualBooking(individualBooking);

    }
    else if (groupBooking) {

        displayGroupBooking(groupBooking);

    }
    else {

        myBookingResults.innerHTML =
            "<p class='booking-message'>No booking found. Check your ID.</p>";

    }

});


// Display individual booking

function displayIndividualBooking(booking) {

    let statusClass = "booking-status";

    if (booking.status === "CANCELLED") {
        statusClass = "cancelled-status";
    }
    else if (booking.status === "WAITLIST") {
        statusClass = "pending-status";
    }

    myBookingResults.innerHTML = `

        <div class="booking-result-card">

            <h3>Individual Booking Details</h3>

            <p>
                <strong>Booking ID:</strong>
                ${escapeHTML(booking.bookingId)}
            </p>

            <p>
                <strong>Passenger:</strong>
                ${escapeHTML(booking.passengerName)}
            </p>

            <p>
                <strong>Train:</strong>
                ${escapeHTML(booking.trainName)}
            </p>

            <p>
                <strong>Amount:</strong>
                ₹${booking.amount}
            </p>

            <p>
                <strong>Status:</strong>
                <span class="${statusClass}">
                    ${escapeHTML(booking.status)}
                </span>
            </p>

            <p>
                <strong>Payment:</strong>
                ${escapeHTML(booking.paymentStatus)}
            </p>

            <div class="booking-actions">

                ${booking.status !== "CANCELLED" ? `

                    <button
                        class="cancel-ticket-button"
                        data-booking-id="${escapeHTML(booking.bookingId)}">

                        Cancel Ticket

                    </button>

                ` : ""}

                ${booking.paymentStatus !== "PAID" &&
                  booking.status !== "CANCELLED" ? `

                    <button
                        class="pay-button"
                        data-payment-id="${escapeHTML(booking.bookingId)}">

                        Simulate Payment

                    </button>

                ` : ""}

            </div>

        </div>

    `;

}


// Display group booking

function displayGroupBooking(group) {

    myBookingResults.innerHTML = `

        <div class="booking-result-card">

            <h3>Group Booking Details</h3>

            <p>
                <strong>Group Code:</strong>
                ${escapeHTML(group.groupCode)}
            </p>

            <p>
                <strong>Train:</strong>
                ${escapeHTML(group.trainName)}
            </p>

            <p>
                <strong>Passengers:</strong>
                ${group.passengerCount}
            </p>

            <p>
                <strong>Subtotal:</strong>
                ₹${group.subtotal.toFixed(2)}
            </p>

            <p>
                <strong>Discount:</strong>
                ₹${group.discount.toFixed(2)}
            </p>

            <h3>Final Amount: ₹${group.total.toFixed(2)}</h3>

            <p>
                <strong>Payment Status:</strong>
                ${escapeHTML(group.paymentStatus)}
            </p>

            <hr>

            <h3>Passenger Contributions</h3>

            ${group.contributions.map(person => `

                <p>
                    ${escapeHTML(person.name)}
                    – ₹${person.amount}
                </p>

            `).join("")}

            ${group.paymentStatus !== "PAID" ? `

                <button
                    class="pay-button"
                    id="payGroupButton">

                    Simulate Group Payment

                </button>

            ` : ""}

        </div>

    `;

}


// ============================================
// 7. PAYMENT AND CANCELLATION ACTIONS
// ============================================

myBookingResults.addEventListener("click", function(event) {


    // Cancel individual booking

    const cancelButton =
        event.target.closest(".cancel-ticket-button");

    if (cancelButton) {

        const bookingId =
            cancelButton.dataset.bookingId;

        const booking = individualBookings.find(
            item => item.bookingId === bookingId
        );

        if (
            booking &&
            confirm("Are you sure you want to cancel this booking?")
        ) {

            booking.status = "CANCELLED";

            displayIndividualBooking(booking);

        }

        return;
    }


    // Simulate individual payment

    const paymentButton =
        event.target.closest(".pay-button");

    if (paymentButton && paymentButton.dataset.paymentId) {

        const bookingId =
            paymentButton.dataset.paymentId;

        const booking = individualBookings.find(
            item => item.bookingId === bookingId
        );

        if (booking) {

            booking.paymentStatus = "PAID";

            displayIndividualBooking(booking);

        }

        return;
    }


    // Simulate group payment

    if (event.target.id === "payGroupButton") {

        const searchId =
            bookingSearchId.value.trim().toUpperCase();

        const group = groupBookings.find(
            item => item.groupCode.toUpperCase() === searchId
        );

        if (group) {

            group.paymentStatus = "PAID";

            displayGroupBooking(group);

        }

    }

});

// =====================================
// PHASE 5: SEAT EXCHANGE FUNCTIONALITY
// =====================================

// Store exchange requests temporarily
const exchangeRequests = [];

// Demo incoming request to test Accept / Reject
const incomingExchangeRequests = [
    {
        id: "EX-IN1001",
        passenger: "Rahul Kumar",
        bookingId: "VR1002",
        currentSeat: "S1-30",
        desiredSeat: "S1-25",
        reason: "Travelling with family",
        status: "PENDING"
    }
];

function escapeExchangeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Submit an exchange request
const exchangeForm = document.getElementById("exchangeForm");

if (exchangeForm) {
    exchangeForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const bookingId =
            document.getElementById("exchangeBookingId").value.trim();

        const currentSeat =
            document.getElementById("currentSeat").value.trim();

        const desiredSeat =
            document.getElementById("desiredSeat").value.trim();

        const reason =
            document.getElementById("exchangeReason").value.trim();

        if (
            !bookingId ||
            !currentSeat ||
            !desiredSeat ||
            !reason
        ) {
            document.getElementById("exchangeMessage").textContent =
                "Please fill in all fields.";
            return;
        }

        if (currentSeat.toLowerCase() === desiredSeat.toLowerCase()) {
            document.getElementById("exchangeMessage").textContent =
                "Your desired seat must be different from your current seat.";
            return;
        }

        const request = {
            id: "EX-" + Date.now(),
            bookingId,
            currentSeat,
            desiredSeat,
            reason,
            status: "PENDING"
        };

        exchangeRequests.push(request);

        document.getElementById("exchangeMessage").textContent =
            "Exchange request submitted successfully! Request ID: " +
            request.id;

        exchangeForm.reset();

        displayMyExchangeRequests();
    });
}

// Display requests submitted by the passenger
function displayMyExchangeRequests() {
    const container =
        document.getElementById("myExchangeRequests");

    if (!container) return;

    if (exchangeRequests.length === 0) {
        container.innerHTML = "<p>No exchange requests yet.</p>";
        return;
    }

    container.innerHTML = exchangeRequests.map(request => `
        <div class="exchange-request">
            <p><strong>Request ID:</strong> ${escapeExchangeHTML(request.id)}</p>
            <p><strong>Booking ID:</strong> ${escapeExchangeHTML(request.bookingId)}</p>
            <p><strong>Current Seat:</strong> ${escapeExchangeHTML(request.currentSeat)}</p>
            <p><strong>Desired Seat:</strong> ${escapeExchangeHTML(request.desiredSeat)}</p>
            <p><strong>Reason:</strong> ${escapeExchangeHTML(request.reason)}</p>
            <p class="exchange-status">
                Status: ${escapeExchangeHTML(request.status)}
            </p>
        </div>
    `).join("");
}

// Display incoming exchange requests
function displayIncomingExchangeRequests() {
    const container =
        document.getElementById("incomingExchangeRequests");

    if (!container) return;

    if (incomingExchangeRequests.length === 0) {
        container.innerHTML = "<p>No incoming requests.</p>";
        return;
    }

    container.innerHTML = incomingExchangeRequests.map(request => `
        <div class="exchange-request">
            <p><strong>Request ID:</strong> ${escapeExchangeHTML(request.id)}</p>
            <p><strong>Passenger:</strong> ${escapeExchangeHTML(request.passenger)}</p>
            <p><strong>Booking ID:</strong> ${escapeExchangeHTML(request.bookingId)}</p>
            <p><strong>Current Seat:</strong> ${escapeExchangeHTML(request.currentSeat)}</p>
            <p><strong>Desired Seat:</strong> ${escapeExchangeHTML(request.desiredSeat)}</p>
            <p><strong>Reason:</strong> ${escapeExchangeHTML(request.reason)}</p>
            <p class="exchange-status">
                Status: ${escapeExchangeHTML(request.status)}
            </p>

            ${
                request.status === "PENDING"
                ? `
                    <button type="button"
                        onclick="updateExchangeStatus('${request.id}', 'ACCEPTED')">
                        Accept
                    </button>

                    <button type="button"
                        onclick="updateExchangeStatus('${request.id}', 'REJECTED')">
                        Reject
                    </button>
                `
                : ""
            }
        </div>
    `).join("");
}

// Accept or reject an incoming request
function updateExchangeStatus(requestId, newStatus) {
    const request = incomingExchangeRequests.find(
        item => item.id === requestId
    );

    if (!request || request.status !== "PENDING") return;

    request.status = newStatus;

    displayIncomingExchangeRequests();
}

// Initial display
displayMyExchangeRequests();
displayIncomingExchangeRequests();


// ============================================
// END OF VELORAIL FRONTEND JAVASCRIPT
// ============================================
