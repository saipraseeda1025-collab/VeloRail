
// ============================================
// VELORAIL - SEAT EXCHANGE
// Backend Integration
// ============================================

// Check passenger authentication
if (!localStorage.getItem("token")) {
    alert("Please login to access Seat Exchange.");
    window.location.replace("login.html");
} else {

    // Get HTML elements
    const exchangeForm = document.getElementById("exchangeForm");
    const exchangeMessage = document.getElementById("exchangeMessage");

    const myExchangeContainer =
        document.getElementById("myExchangeRequests");

    const incomingExchangeContainer =
        document.getElementById("incomingExchangeRequests");

    const submitButton =
        document.getElementById("submitExchangeButton");


    // Safely display text
    function escapeExchangeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[character]);
    }


    // Display message
    function showMessage(message, color = "red") {
        exchangeMessage.textContent = message;
        exchangeMessage.style.color = color;
        exchangeMessage.style.marginTop = "12px";
    }


    // Format date
    function formatDate(dateValue) {
        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return escapeExchangeHTML(dateValue);
        }

        return date.toLocaleString();
    }


    // Display status
    function getStatusHTML(status) {
        const safeStatus = escapeExchangeHTML(status);

        return `
            <p class="exchange-status">
                <strong>Status:</strong> ${safeStatus}
            </p>
        `;
    }


    // Load both request lists
    async function loadExchangeRequests() {

        myExchangeContainer.innerHTML =
            "<p>Loading your requests...</p>";

        incomingExchangeContainer.innerHTML =
            "<p>Loading incoming requests...</p>";

        try {

            const [myRequests, incomingRequests] = await Promise.all([
                apiGet("/seat-exchanges/my-requests"),
                apiGet("/seat-exchanges/incoming")
            ]);

            displayMyExchangeRequests(myRequests);
            displayIncomingExchangeRequests(incomingRequests);

        } catch (error) {

            console.error("Error loading exchange requests:", error);

            myExchangeContainer.innerHTML =
                `<p>Could not load your requests: ${escapeExchangeHTML(error.message)}</p>`;

            incomingExchangeContainer.innerHTML =
                `<p>Could not load incoming requests: ${escapeExchangeHTML(error.message)}</p>`;
        }
    }


    // Display requests created by the logged-in passenger
    function displayMyExchangeRequests(requests) {

        if (!Array.isArray(requests) || requests.length === 0) {

            myExchangeContainer.innerHTML =
                "<p>No exchange requests yet.</p>";

            return;
        }

        myExchangeContainer.innerHTML = requests.map(request => {

            const status = request.exchangeStatus;

            return `
                <div class="exchange-request">

                    <p>
                        <strong>Exchange ID:</strong>
                        ${escapeExchangeHTML(request.exchangeId)}
                    </p>

                    <p>
                        <strong>Train:</strong>
                        ${escapeExchangeHTML(request.trainName)}
                    </p>

                    <p>
                        <strong>Your Booking ID:</strong>
                        ${escapeExchangeHTML(request.requesterBookingId)}
                    </p>

                    <p>
                        <strong>Your Seat:</strong>
                        ${escapeExchangeHTML(request.requesterSeatNumber)}
                    </p>

                    <p>
                        <strong>Other Passenger:</strong>
                        ${escapeExchangeHTML(request.targetName)}
                    </p>

                    <p>
                        <strong>Other Booking ID:</strong>
                        ${escapeExchangeHTML(request.targetBookingId)}
                    </p>

                    <p>
                        <strong>Other Passenger's Seat:</strong>
                        ${escapeExchangeHTML(request.targetSeatNumber)}
                    </p>

                    ${getStatusHTML(status)}

                    <p>
                        <strong>Request Date:</strong>
                        ${formatDate(request.requestDate)}
                    </p>

                    ${status === "PENDING" ? `
                        <button
                            type="button"
                            class="cancel-exchange-button"
                            data-exchange-id="${escapeExchangeHTML(request.exchangeId)}">
                            Cancel Request
                        </button>
                    ` : ""}

                </div>
            `;

        }).join("");
    }


    // Display incoming requests
    function displayIncomingExchangeRequests(requests) {

        if (!Array.isArray(requests) || requests.length === 0) {

            incomingExchangeContainer.innerHTML =
                "<p>No incoming requests.</p>";

            return;
        }

        incomingExchangeContainer.innerHTML = requests.map(request => {

            const status = request.exchangeStatus;

            return `
                <div class="exchange-request">

                    <p>
                        <strong>Exchange ID:</strong>
                        ${escapeExchangeHTML(request.exchangeId)}
                    </p>

                    <p>
                        <strong>Train:</strong>
                        ${escapeExchangeHTML(request.trainName)}
                    </p>

                    <p>
                        <strong>Passenger:</strong>
                        ${escapeExchangeHTML(request.requesterName)}
                    </p>

                    <p>
                        <strong>Passenger Booking ID:</strong>
                        ${escapeExchangeHTML(request.requesterBookingId)}
                    </p>

                    <p>
                        <strong>Passenger's Seat:</strong>
                        ${escapeExchangeHTML(request.requesterSeatNumber)}
                    </p>

                    <p>
                        <strong>Your Booking ID:</strong>
                        ${escapeExchangeHTML(request.targetBookingId)}
                    </p>

                    <p>
                        <strong>Your Seat:</strong>
                        ${escapeExchangeHTML(request.targetSeatNumber)}
                    </p>

                    ${getStatusHTML(status)}

                    <p>
                        <strong>Request Date:</strong>
                        ${formatDate(request.requestDate)}
                    </p>

                    ${status === "PENDING" ? `

                        <button
                            type="button"
                            class="accept-button"
                            data-exchange-id="${escapeExchangeHTML(request.exchangeId)}">
                            Accept
                        </button>

                        <button
                            type="button"
                            class="reject-button"
                            data-exchange-id="${escapeExchangeHTML(request.exchangeId)}">
                            Reject
                        </button>

                    ` : ""}

                </div>
            `;

        }).join("");
    }


    // Submit a new exchange request
    exchangeForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const requesterBookingId = Number(
            document.getElementById("exchangeBookingId").value
        );

        const targetBookingId = Number(
            document.getElementById("targetBookingId").value
        );

        if (
            !Number.isInteger(requesterBookingId) ||
            !Number.isInteger(targetBookingId) ||
            requesterBookingId <= 0 ||
            targetBookingId <= 0
        ) {
            showMessage("Please enter valid booking IDs.");
            return;
        }

        if (requesterBookingId === targetBookingId) {
            showMessage("You cannot exchange a booking with itself.");
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        try {

            const response = await apiPost("/seat-exchanges", {
                requesterBookingId: requesterBookingId,
                targetBookingId: targetBookingId
            });

            showMessage(
                `Exchange request submitted successfully! Exchange ID: ${response.exchangeId}`,
                "green"
            );

            exchangeForm.reset();

            await loadExchangeRequests();

        } catch (error) {

            console.error("Exchange request error:", error);

            showMessage(
                error.message || "Could not submit exchange request."
            );

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "Submit Exchange Request";
        }
    });


    // Handle incoming Accept and Reject buttons
    incomingExchangeContainer.addEventListener("click", async function(event) {

        const acceptButton = event.target.closest(".accept-button");
        const rejectButton = event.target.closest(".reject-button");

        const button = acceptButton || rejectButton;

        if (!button) {
            return;
        }

        const exchangeId = button.dataset.exchangeId;

        const accept = Boolean(acceptButton);

        const confirmation = accept
            ? "Are you sure you want to accept this seat exchange?"
            : "Are you sure you want to reject this seat exchange?";

        if (!window.confirm(confirmation)) {
            return;
        }

        button.disabled = true;

        try {

            await apiPut(
                `/seat-exchanges/${exchangeId}/respond?accept=${accept}`,
                {}
            );

            alert(
                accept
                    ? "Seat exchange accepted successfully!"
                    : "Seat exchange rejected successfully!"
            );

            await loadExchangeRequests();

        } catch (error) {

            console.error("Exchange response error:", error);

            alert(error.message || "Unable to process the request.");

            button.disabled = false;
        }
    });


    // Cancel an outgoing pending request
    myExchangeContainer.addEventListener("click", async function(event) {

        const button = event.target.closest(".cancel-exchange-button");

        if (!button) {
            return;
        }

        const exchangeId = button.dataset.exchangeId;

        if (!window.confirm("Are you sure you want to cancel this request?")) {
            return;
        }

        button.disabled = true;

        try {

            await apiPut(
                `/seat-exchanges/${exchangeId}/cancel`,
                {}
            );

            alert("Exchange request cancelled successfully!");

            await loadExchangeRequests();

        } catch (error) {

            console.error("Exchange cancellation error:", error);

            alert(error.message || "Unable to cancel the request.");

            button.disabled = false;
        }
    });


    // Initial page load
    loadExchangeRequests();

}
