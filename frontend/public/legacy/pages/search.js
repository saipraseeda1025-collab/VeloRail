
// ============================================
// VELORAIL - TRAIN SEARCH
// Connected to Spring Boot Backend
// ============================================

// Safely display user-entered text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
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

// Format date and time
function formatDateTime(dateTime) {
    if (!dateTime) return "Not available";

    return new Date(dateTime).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

// Get HTML elements
const searchForm = document.getElementById("trainSearchForm");
const results = document.getElementById("searchResults");

// Handle train search
searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const source = document.getElementById("source").value.trim();
    const destination = document.getElementById("destination").value.trim();

    if (source.toLowerCase() === destination.toLowerCase()) {
        results.innerHTML = `
            <p class="error-message">
                Source and destination cannot be the same.
            </p>
        `;
        return;
    }

    results.innerHTML = "<p>Searching for trains...</p>";

    try {

        const matchingTrains = await apiGet(
            `/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`
        );

        displayTrains(matchingTrains);

    } catch (error) {

        results.innerHTML = `
            <p class="error-message">
                Unable to fetch trains. Please try again.
            </p>
        `;

        console.error(error);
    }
});

// Display matching trains
function displayTrains(trainList) {

    if (!trainList || trainList.length === 0) {
        results.innerHTML = `
            <h3>No trains found</h3>
            <p>Try another source and destination.</p>
        `;
        return;
    }

    results.innerHTML = `
        <h3 class="results-heading">
            ${trainList.length} Train(s) Found
        </h3>

        <div class="train-list">

            ${trainList.map(train => `

                <div class="train-card">

                    <div class="train-title">
                        <div>
                            <h3>${escapeHTML(train.trainName)}</h3>
                            <p>Train No: ${escapeHTML(train.trainNumber)}</p>
                        </div>

                        <span class="train-icon-small">🚆</span>
                    </div>

                    <div class="journey-details">

                        <div>
                            <h4>${escapeHTML(formatDateTime(train.departureTime))}</h4>
                            <p>${escapeHTML(train.source)}</p>
                        </div>

                        <div class="journey-line">━━━━━━➜</div>

                        <div>
                            <h4>${escapeHTML(formatDateTime(train.arrivalTime))}</h4>
                            <p>${escapeHTML(train.destination)}</p>
                        </div>

                    </div>

                    <div class="train-bottom">

                        <div>
                            <p>Ticket Fare</p>
                            <h3>₹${escapeHTML(train.fare)}</h3>
                        </div>

                        <div>
                            <p>Available Seats</p>
                            <h3>${escapeHTML(train.availableSeats)}</h3>
                        </div>

                        <button
                            class="book-button"
                            data-train-id="${escapeHTML(train.trainId)}">
                            Book Now
                        </button>

                    </div>

                </div>

            `).join("")}

        </div>
    `;
}

// Book Now button
results.addEventListener("click", function(event) {

    const button = event.target.closest(".book-button");

    if (!button) return;

    const trainId = button.dataset.trainId;

    window.location.href =
        `individual-booking.html?trainId=${encodeURIComponent(trainId)}`;

});
