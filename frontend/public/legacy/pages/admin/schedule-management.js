
const API = `${API_BASE_URL}/schedules`;
const TRAINS_API = `${API_BASE_URL}/trains`;

// HTML elements
const scheduleForm = document.getElementById("scheduleForm");
const trainSelect = document.getElementById("trainSelect");
const journeyDate = document.getElementById("journeyDate");
const scheduleSource = document.getElementById("scheduleSource");
const scheduleDestination = document.getElementById("scheduleDestination");
const scheduleDeparture = document.getElementById("scheduleDeparture");
const scheduleArrival = document.getElementById("scheduleArrival");
const scheduleTableBody = document.getElementById("scheduleTableBody");
const searchDate = document.getElementById("searchDate");
const editIndex = document.getElementById("editIndex");
const formMessage = document.getElementById("formMessage");
const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");

let trains = [];
let schedules = [];

// Authentication headers
function getHeaders() {
    const token = localStorage.getItem("token");

    return {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
}

// Display messages
function showMessage(message, isError = false) {
    if (!formMessage) return;

    formMessage.textContent = message;
    formMessage.style.color = isError ? "red" : "green";
}

// Convert backend date-time into HTML time format (HH:mm)
function formatTime(timeValue) {
    if (!timeValue) return "";

    const match = String(timeValue).match(/(\d{2}:\d{2})/);

    return match ? match[1] : "";
}

// Get train ID regardless of JSON property name
function getTrainId(train) {
    return train.id ?? train.trainId;
}

// Load trains from backend
async function loadTrains() {
    try {
        const response = await fetch(TRAINS_API, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error(`Unable to load trains. Status: ${response.status}`);
        }

        trains = await response.json();

        trainSelect.innerHTML =
            '<option value="">Select a train</option>';

        if (!Array.isArray(trains) || trains.length === 0) {
            showMessage("No trains available. Please add a train first.", true);
            return;
        }

        trains.forEach(train => {
            const option = document.createElement("option");

            option.value = getTrainId(train);

            option.textContent =
                `${train.trainNumber} - ${train.trainName}`;

            trainSelect.appendChild(option);
        });

    } catch (error) {
        console.error("Train loading error:", error);
        showMessage(error.message, true);
    }
}

// Automatically fill train details
trainSelect.addEventListener("change", function () {
    const train = trains.find(
        item => String(getTrainId(item)) === this.value
    );

    if (!train) {
        scheduleSource.value = "";
        scheduleDestination.value = "";
        scheduleDeparture.value = "";
        scheduleArrival.value = "";
        return;
    }

    scheduleSource.value = train.source || "";
    scheduleDestination.value = train.destination || "";

    scheduleDeparture.value = formatTime(train.departureTime);
    scheduleArrival.value = formatTime(train.arrivalTime);
});

// Load schedules from backend
async function loadSchedules() {
    try {
        const response = await fetch(API, {
            method: "GET",
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error(`Unable to load schedules. Status: ${response.status}`);
        }

        schedules = await response.json();

        displaySchedules();

    } catch (error) {
        console.error("Schedule loading error:", error);
        showMessage(error.message, true);
    }
}

// Display schedules in table
function displaySchedules() {
    scheduleTableBody.innerHTML = "";

    const selectedDate = searchDate.value;

    const filteredSchedules = schedules.filter(schedule =>
        !selectedDate || schedule.journeyDate === selectedDate
    );

    if (filteredSchedules.length === 0) {
        scheduleTableBody.innerHTML = `
            <tr>
                <td colspan="8">No schedules found.</td>
            </tr>
        `;
        return;
    }

    filteredSchedules.forEach(schedule => {
        const row = document.createElement("tr");

        const values = [
            schedule.trainNumber,
            schedule.trainName,
            schedule.journeyDate,
            schedule.source,
            schedule.destination,
            formatTime(schedule.departure),
            formatTime(schedule.arrival)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.type = "button";

        editBtn.addEventListener("click", () => {
            editSchedule(schedule.scheduleId);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.type = "button";

        deleteBtn.addEventListener("click", () => {
            deleteSchedule(schedule.scheduleId);
        });

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);

        row.appendChild(actionCell);
        scheduleTableBody.appendChild(row);
    });
}

// Save or update schedule
scheduleForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const trainId = trainSelect.value;

    if (!trainId) {
        showMessage("Please select a train.", true);
        return;
    }

    const scheduleData = {
        trainId: Number(trainId),
        journeyDate: journeyDate.value,
        source: scheduleSource.value.trim(),
        destination: scheduleDestination.value.trim(),
        departure: scheduleDeparture.value,
        arrival: scheduleArrival.value
    };

    if (
        !scheduleData.journeyDate ||
        !scheduleData.source ||
        !scheduleData.destination ||
        !scheduleData.departure ||
        !scheduleData.arrival
    ) {
        showMessage("Please fill in all schedule details.", true);
        return;
    }

    try {
        saveButton.disabled = true;

        const isEditing = editIndex.value !== "";

        const url = isEditing
            ? `${API}/${editIndex.value}`
            : API;

        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: getHeaders(),
            body: JSON.stringify(scheduleData)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || result.error ||
                `Unable to save schedule. Status: ${response.status}`
            );
        }

        showMessage(
            isEditing
                ? "Schedule updated successfully!"
                : "Schedule created successfully!"
        );

        resetForm();

        await loadSchedules();

    } catch (error) {
        console.error("Schedule save error:", error);
        showMessage(error.message, true);

    } finally {
        saveButton.disabled = false;
    }
});

// Edit schedule
function editSchedule(scheduleId) {
    const schedule = schedules.find(
        item => String(item.scheduleId) === String(scheduleId)
    );

    if (!schedule) return;

    editIndex.value = schedule.scheduleId;
    trainSelect.value = schedule.trainId;

    journeyDate.value = schedule.journeyDate;
    scheduleSource.value = schedule.source || "";
    scheduleDestination.value = schedule.destination || "";
    scheduleDeparture.value = formatTime(schedule.departure);
    scheduleArrival.value = formatTime(schedule.arrival);

    saveButton.textContent = "Update Schedule";
    cancelButton.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete schedule
async function deleteSchedule(scheduleId) {
    if (!confirm("Are you sure you want to delete this schedule?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/${scheduleId}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        if (!response.ok) {
            throw new Error(`Unable to delete schedule. Status: ${response.status}`);
        }

        showMessage("Schedule deleted successfully!");

        await loadSchedules();

    } catch (error) {
        console.error("Schedule deletion error:", error);
        showMessage(error.message, true);
    }
}

// Reset form
function resetForm() {
    scheduleForm.reset();

    editIndex.value = "";
    saveButton.textContent = "Add Schedule";
    cancelButton.hidden = true;
}

// Cancel editing
cancelButton.addEventListener("click", function () {
    resetForm();
    showMessage("");
});

// Filter schedules by date
searchDate.addEventListener("change", displaySchedules);

// Initial loading
async function initializeSchedulePage() {
    await loadTrains();
    await loadSchedules();
}

initializeSchedulePage();
