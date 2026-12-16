
// ============================================
// VELORAIL - TRAIN SEARCH
// Connected to Spring Boot Backend
// Displays actual Schedule Management dates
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

// Get train ID
function getTrainId(train) {
    return train.trainId ?? train.id;
}

// Format journey date (YYYY-MM-DD)
function formatJourneyDate(dateValue) {
    if (!dateValue) return "Date not available";

    const datePart = String(dateValue).substring(0, 10);
    const parts = datePart.split("-");

    if (parts.length !== 3) return "Date not available";

    const [year, month, day] = parts;

    const date = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

// Format time (HH:mm)
function formatTime(timeValue) {
    if (!timeValue) return "Not available";

    return String(timeValue).substring(0, 5);
}

// Get HTML elements
const searchForm = document.getElementById("trainSearchForm");
const results = document.getElementById("searchResults");

// Handle train search
searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const source = document.getElementById("source").value.trim();
    const destination = document.getElementById("destination").value.trim();

    if (!source || !destination) {
        results.innerHTML = "<p>Please enter source and destination.</p>";
        return;
    }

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

        // Fetch matching trains and available schedules
        const [matchingTrains, allSchedules] = await Promise.all([

            apiGet(
                `/trains/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}`
            ),

            apiGet("/schedules")

        ]);

        if (!Array.isArray(matchingTrains) ||
            !Array.isArray(allSchedules)) {
            throw new Error("Invalid response received from backend.");
        }

        // Match trains with their schedules
        const scheduledTrains = matchingTrains.flatMap(train => {

            const trainId = getTrainId(train);

            const matchingSchedules = allSchedules.filter(schedule =>
                String(schedule.trainId) === String(trainId) &&
                String(schedule.source).toLowerCase() === source.toLowerCase() &&
                String(schedule.destination).toLowerCase() === destination.toLowerCase()
            );

            return matchingSchedules.map(schedule => ({
                ...train,
                journeyDate: schedule.journeyDate,
                departure: schedule.departure,
                arrival: schedule.arrival,
                scheduleId: schedule.scheduleId
            }));
        });

        displayTrains(scheduledTrains);

    } catch (error) {

        results.innerHTML = `
            <p class="error-message">
                Unable to fetch trains or schedules.
                Please try again.
            </p>
        `;

        console.error("Train search error:", error);
    }
});

// Display matching trains
function displayTrains(trainList) {

    if (!trainList || trainList.length === 0) {
        results.innerHTML = `
            <h3>No scheduled trains found</h3>
            <p>Try another source and destination, or check Schedule Management.</p>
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
                            <h4>${escapeHTML(formatJourneyDate(train.journeyDate))}</h4>
                            <p>${escapeHTML(formatTime(train.departure))}</p>
                            <p>${escapeHTML(train.source)}</p>
                        </div>

                        <div class="journey-line">━━━━━━➜</div>

                        <div>
                            <h4>${escapeHTML(formatJourneyDate(train.journeyDate))}</h4>
                            <p>${escapeHTML(formatTime(train.arrival))}</p>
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
                            data-train-id="${escapeHTML(getTrainId(train))}">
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
