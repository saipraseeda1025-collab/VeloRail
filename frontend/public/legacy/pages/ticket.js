
// ============================================
// VELORAIL - TICKET MANAGEMENT
// Backend Integration + PDF Download
// ============================================

const ticketContent = document.getElementById("ticketContent");
const ticketActions = document.getElementById("ticketActions");

const downloadButton = document.getElementById("downloadButton");
const printButton = document.getElementById("printButton");

const params = new URLSearchParams(window.location.search);

const bookingId = params.get("bookingId");
const groupCode = params.get("groupCode");

let currentTicket = null;
let currentTicketType = null;


// ============================================
// AUTHENTICATION
// ============================================

if (!localStorage.getItem("token")) {

    alert("Please login to view your ticket.");

    window.location.replace("login.html");

} else {

    initializeTicket();

}


// ============================================
// HELPER FUNCTIONS
// ============================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(char) {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];

    });

}


function formatDate(value) {

    if (!value) {
        return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleString();

}


function formatStatus(status) {

    const value = String(status || "UNKNOWN").toUpperCase();

    let className = "";

    if (value === "CONFIRMED") {
        className = "confirmed";
    } else if (value === "WAITING") {
        className = "pending";
    } else if (value === "CANCELLED") {
        className = "cancelled";
    }

    return `
        <span class="status ${className}">
            ${escapeHTML(value)}
        </span>
    `;

}


function showError(message) {

    ticketContent.innerHTML = `
        <div class="error-message">
            ${escapeHTML(message)}
        </div>
    `;

    ticketActions.hidden = true;

}


function updateTicketActions(status) {

    const confirmed = String(status).toUpperCase() === "CONFIRMED";

    ticketActions.hidden = false;

    downloadButton.disabled = !confirmed;
    printButton.disabled = !confirmed;

    if (!confirmed) {

        const note = document.createElement("p");

        note.className = "ticket-note";

        note.textContent =
            "A downloadable ticket is available only after the booking is confirmed.";

        ticketContent.appendChild(note);

    }

}


// ============================================
// LOAD INDIVIDUAL TICKET
// ============================================

async function loadIndividualTicket() {

    if (!/^\d+$/.test(bookingId)) {

        showError("Invalid booking ID.");

        return;

    }

    try {

        // Fetch actual booking details
        const booking = await apiGet(
            `/bookings/${encodeURIComponent(bookingId)}`
        );

        // Fetch train details
        const trains = await apiGet("/trains");

        const train = Array.isArray(trains)
            ? trains.find(item => Number(item.trainId) === Number(booking.trainId))
            : null;

        currentTicket = {
            type: "INDIVIDUAL",

            bookingId: booking.bookingId,

            trainId: booking.trainId,
            trainName: booking.trainName,
            trainNumber: booking.trainNumber,

            source: train?.source || "Not available",
            destination: train?.destination || "Not available",

            departureTime: train?.departureTime || null,
            arrivalTime: train?.arrivalTime || null,

            passengerName: booking.passengerName,
            passengerAge: booking.passengerAge,

            seatNumber: booking.seatNumber,

            bookingStatus: booking.bookingStatus,

            fare: booking.fare,

            bookingDate: booking.bookingDate
        };

        currentTicketType = "INDIVIDUAL";

        renderIndividualTicket(currentTicket);

    } catch (error) {

        console.error("Individual ticket error:", error);

        showError(
            error.message || "Unable to load booking details."
        );

    }

}


// ============================================
// RENDER INDIVIDUAL TICKET
// ============================================

function renderIndividualTicket(booking) {

    ticketContent.innerHTML = `

        <div class="ticket" id="ticketPrintable">

            <div class="ticket-header">

                <h2>🚆 VeloRail</h2>

                <h3>Individual Journey Ticket</h3>

                <p>
                    Booking ID:
                    <strong>${escapeHTML(booking.bookingId)}</strong>
                </p>

            </div>

            <div class="ticket-body">

                <section class="ticket-section">

                    <h3>Train Details</h3>

                    <div class="details-grid">

                        <div>
                            <span class="detail-label">Train Name</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.trainName)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Train Number</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.trainNumber)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">From</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.source)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">To</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.destination)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Departure</span>
                            <span class="detail-value">
                                ${escapeHTML(formatDate(booking.departureTime))}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Arrival</span>
                            <span class="detail-value">
                                ${escapeHTML(formatDate(booking.arrivalTime))}
                            </span>
                        </div>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Passenger Details</h3>

                    <div class="details-grid">

                        <div>
                            <span class="detail-label">Passenger Name</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.passengerName)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Passenger Age</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.passengerAge)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Seat Number</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.seatNumber ?? "Not assigned")}
                            </span>
                        </div>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Booking Information</h3>

                    <div class="details-grid">

                        <div>
                            <span class="detail-label">Booking Status</span>
                            ${formatStatus(booking.bookingStatus)}
                        </div>

                        <div>
                            <span class="detail-label">Booking Date</span>
                            <span class="detail-value">
                                ${escapeHTML(formatDate(booking.bookingDate))}
                            </span>
                        </div>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Fare Details</h3>

                    <div class="fare-box">

                        <div class="fare-row total">

                            <span>Total Fare</span>

                            <span>
                                ₹${escapeHTML(booking.fare)}
                            </span>

                        </div>

                    </div>

                </section>


                <div class="ticket-note">

                    Please carry a valid identity document during your journey.

                    This ticket is generated by VeloRail.

                </div>

            </div>

        </div>

    `;

    updateTicketActions(booking.bookingStatus);

}


// ============================================
// LOAD GROUP TICKET
// ============================================

async function loadGroupTicket() {

    try {

        const booking = await apiGet(
            `/group-bookings/code/${encodeURIComponent(groupCode)}`
        );

        const passengers = Array.isArray(booking.bookings)
            ? booking.bookings
            : [];

        currentTicket = {
            type: "GROUP",

            groupCode: booking.groupCode,

            trainName: booking.trainName,
            trainNumber: booking.trainNumber,
            trainId: booking.trainId,

            passengerCount: booking.passengerCount,

            passengers: passengers,

            totalFare: booking.totalFare,
            discount: booking.discount,
            finalFare: booking.finalFare,

            bookingStatus: booking.bookingStatus,
            bookingDate: booking.bookingDate
        };

        currentTicketType = "GROUP";

        renderGroupTicket(currentTicket);

    } catch (error) {

        console.error("Group ticket error:", error);

        showError(
            error.message || "Unable to load group booking details."
        );

    }

}


// ============================================
// RENDER GROUP TICKET
// ============================================

function renderGroupTicket(booking) {

    const passengersHTML = booking.passengers.map(passenger => `

        <tr>

            <td>${escapeHTML(passenger.passengerName)}</td>

            <td>${escapeHTML(passenger.passengerAge)}</td>

            <td>${escapeHTML(passenger.bookingId)}</td>

            <td>${escapeHTML(passenger.seatNumber ?? "Waiting")}</td>

            <td>${escapeHTML(passenger.bookingStatus)}</td>

        </tr>

    `).join("");


    ticketContent.innerHTML = `

        <div class="ticket" id="ticketPrintable">

            <div class="ticket-header">

                <h2>🚆 VeloRail</h2>

                <h3>Group Journey Ticket</h3>

                <p>
                    Group Code:
                    <strong>${escapeHTML(booking.groupCode)}</strong>
                </p>

            </div>


            <div class="ticket-body">

                <section class="ticket-section">

                    <h3>Train Details</h3>

                    <div class="details-grid">

                        <div>
                            <span class="detail-label">Train Name</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.trainName)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Train Number</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.trainNumber)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Passenger Count</span>
                            <span class="detail-value">
                                ${escapeHTML(booking.passengerCount)}
                            </span>
                        </div>

                        <div>
                            <span class="detail-label">Booking Date</span>
                            <span class="detail-value">
                                ${escapeHTML(formatDate(booking.bookingDate))}
                            </span>
                        </div>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Passenger List</h3>

                    <div class="table-responsive">

                        <table class="passenger-ticket-table">

                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Age</th>
                                    <th>Booking ID</th>
                                    <th>Seat</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${passengersHTML}
                            </tbody>

                        </table>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Payment Details</h3>

                    <div class="fare-box">

                        <div class="fare-row">
                            <span>Total Fare</span>
                            <span>₹${escapeHTML(booking.totalFare)}</span>
                        </div>

                        <div class="fare-row">
                            <span>Discount</span>
                            <span>₹${escapeHTML(booking.discount)}</span>
                        </div>

                        <div class="fare-row total">
                            <span>Final Fare</span>
                            <span>₹${escapeHTML(booking.finalFare)}</span>
                        </div>

                    </div>

                </section>


                <section class="ticket-section">

                    <h3>Group Booking Status</h3>

                    ${formatStatus(booking.bookingStatus)}

                </section>


                <div class="ticket-note">

                    Please carry valid identity documents during your journey.

                    This ticket is generated by VeloRail.

                </div>

            </div>

        </div>

    `;

    updateTicketActions(booking.bookingStatus);

}


// ============================================
// INITIALIZE TICKET
// ============================================

async function initializeTicket() {

    ticketActions.hidden = true;

    if (bookingId && groupCode) {

        showError("Please provide either a Booking ID or a Group Code, not both.");

        return;

    }

    if (bookingId) {

        await loadIndividualTicket();

    } else if (groupCode) {

        await loadGroupTicket();

    } else {

        showError("No Booking ID or Group Code was provided.");

    }

}


// ============================================
// DOWNLOAD TICKET AS PDF
// ============================================

downloadButton.addEventListener("click", function() {

    if (!currentTicket) {

        alert("Ticket details are not available.");

        return;

    }

    if (String(currentTicket.bookingStatus).toUpperCase() !== "CONFIRMED") {

        alert("Only confirmed bookings can be downloaded as tickets.");

        return;

    }

    if (!window.jspdf || !window.jspdf.jsPDF) {

        alert("PDF library could not be loaded. Please check your internet connection.");

        return;

    }

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF();

    let y = 20;


    function addHeading(text) {

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(15);
        pdf.text(text, 20, y);

        y += 12;

    }


    function addDetail(label, value) {

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.text(`${label}:`, 20, y);

        pdf.setFont("helvetica", "normal");

        const lines = pdf.splitTextToSize(
            String(value ?? "Not available"),
            110
        );

        pdf.text(lines, 65, y);

        y += Math.max(8, lines.length * 5 + 2);

        if (y > 270) {

            pdf.addPage();

            y = 20;

        }

    }


    // PDF Header
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.text("VELORAIL", 20, y);

    y += 9;

    pdf.setFontSize(11);
    pdf.setFont("helvetica", "normal");
    pdf.text("Smart Railway Booking System", 20, y);

    y += 12;

    pdf.line(20, y, 190, y);

    y += 12;


    if (currentTicketType === "INDIVIDUAL") {

        addHeading("INDIVIDUAL JOURNEY TICKET");

        addDetail("Booking ID", currentTicket.bookingId);

        addDetail("Passenger", currentTicket.passengerName);

        addDetail("Age", currentTicket.passengerAge);

        addDetail("Train", currentTicket.trainName);

        addDetail("Train Number", currentTicket.trainNumber);

        addDetail("From", currentTicket.source);

        addDetail("To", currentTicket.destination);

        addDetail("Departure", formatDate(currentTicket.departureTime));

        addDetail("Arrival", formatDate(currentTicket.arrivalTime));

        addDetail("Seat Number", currentTicket.seatNumber);

        addDetail("Booking Date", formatDate(currentTicket.bookingDate));

        addDetail("Status", currentTicket.bookingStatus);

        addDetail("Fare", `INR ${currentTicket.fare}`);

    } else {

        addHeading("GROUP JOURNEY TICKET");

        addDetail("Group Code", currentTicket.groupCode);

        addDetail("Train", currentTicket.trainName);

        addDetail("Train Number", currentTicket.trainNumber);

        addDetail("Passenger Count", currentTicket.passengerCount);

        addDetail("Booking Date", formatDate(currentTicket.bookingDate));

        y += 5;

        addHeading("PASSENGER DETAILS");

        currentTicket.passengers.forEach((passenger, index) => {

            addDetail(
                `Passenger ${index + 1}`,
                passenger.passengerName
            );

            addDetail("Age", passenger.passengerAge);

            addDetail("Booking ID", passenger.bookingId);

            addDetail("Seat Number", passenger.seatNumber ?? "Waiting");

            addDetail("Status", passenger.bookingStatus);

        });

        y += 5;

        addHeading("PAYMENT DETAILS");

        addDetail("Total Fare", `INR ${currentTicket.totalFare}`);

        addDetail("Discount", `INR ${currentTicket.discount}`);

        addDetail("Final Fare", `INR ${currentTicket.finalFare}`);

        addDetail("Booking Status", currentTicket.bookingStatus);

    }


    y += 8;

    pdf.line(20, y, 190, y);

    y += 10;

    pdf.setFontSize(9);
    pdf.setFont("helvetica", "italic");

    pdf.text(
        "Please carry a valid identity document during your journey.",
        20,
        y
    );

    y += 7;

    pdf.text(
        "Thank you for choosing VeloRail!",
        20,
        y
    );


    // Generate filename
    const filename = currentTicketType === "INDIVIDUAL"
        ? `VeloRail_Ticket_${currentTicket.bookingId}.pdf`
        : `VeloRail_Group_Ticket_${currentTicket.groupCode}.pdf`;


    pdf.save(filename);

});


// ============================================
// PRINT TICKET
// ============================================

printButton.addEventListener("click", function() {

    if (!currentTicket) {

        alert("Ticket details are not available.");

        return;

    }

    if (String(currentTicket.bookingStatus).toUpperCase() !== "CONFIRMED") {

        alert("Only confirmed bookings can be printed.");

        return;

    }

    window.print();

});
