
/* =================================
   VELORAIL - TRAIN MANAGEMENT
   Connected to Spring Boot + MySQL
================================= */

const TRAINS_API = `${API_BASE_URL}/trains`;

const trainForm = document.getElementById("trainForm");
const trainTableBody = document.getElementById("trainTableBody");
const searchTrain = document.getElementById("searchTrain");

let trains = [];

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
    const messageElement = document.getElementById("formMessage");

    if (messageElement) {
        messageElement.textContent = message;
        messageElement.style.color = isError ? "#dc2626" : "#15803d";
    }
}

// Convert backend time into HH:mm
function formatTime(time) {
    if (!time) return "";

    const match = String(time).match(/(\d{2}:\d{2})/);

    return match ? match[1] : "";
}

// Load trains from MySQL through backend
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

        displayTrains();

    } catch (error) {
        console.error("Train loading error:", error);
        showMessage(error.message, true);
    }
}

// Display trains
function displayTrains(list = trains) {
    trainTableBody.innerHTML = "";

    if (!list.length) {
        trainTableBody.innerHTML = `
            <tr>
                <td colspan="9" class="empty-message">
                    No trains found.
                </td>
            </tr>
        `;
        return;
    }

    list.forEach(train => {
        const row = document.createElement("tr");

        const values = [
            train.trainNumber,
            train.trainName,
            train.source,
            train.destination,
            formatTime(train.departureTime),
            formatTime(train.arrivalTime),
            `₹${train.fare}`,
            train.totalSeats
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.type = "button";
        editButton.addEventListener("click", () => editTrain(train.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => deleteTrain(train.id));

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        trainTableBody.appendChild(row);
    });
}

// Add or update train
trainForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const editId = document.getElementById("editIndex").value;

    const train = {
        trainName: document.getElementById("trainName").value.trim(),
        trainNumber: document.getElementById("trainNumber").value.trim(),
        source: document.getElementById("source").value.trim(),
        destination: document.getElementById("destination").value.trim(),
        departureTime: document.getElementById("departure").value,
        arrivalTime: document.getElementById("arrival").value,
        fare: Number(document.getElementById("fare").value),
        totalSeats: Number(document.getElementById("seats").value),
        availableSeats: Number(document.getElementById("seats").value)
    };

    if (train.source.toLowerCase() === train.destination.toLowerCase()) {
        showMessage("Source and destination cannot be the same.", true);
        return;
    }

    if (
        !train.trainName ||
        !train.trainNumber ||
        !train.source ||
        !train.destination ||
        !train.departureTime ||
        !train.arrivalTime ||
        train.fare <= 0 ||
        train.totalSeats <= 0
    ) {
        showMessage("Please enter valid details in all fields.", true);
        return;
    }

    const duplicate = trains.some(item =>
        item.trainNumber === train.trainNumber &&
        String(item.id) !== String(editId)
    );

    if (duplicate) {
        showMessage("This train number already exists.", true);
        return;
    }

    try {
        const isEditing = editId !== "";

        const response = await fetch(
            isEditing ? `${TRAINS_API}/${editId}` : TRAINS_API,
            {
                method: isEditing ? "PUT" : "POST",
                headers: getHeaders(),
                body: JSON.stringify(train)
            }
        );

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                `Unable to save train. Status: ${response.status}`
            );
        }

        showMessage(
            isEditing
                ? "Train updated successfully!"
                : "Train added successfully!"
        );

        resetForm();
        await loadTrains();

    } catch (error) {
        console.error("Train save error:", error);
        showMessage(error.message, true);
    }
});

// Edit train
function editTrain(trainId) {
    const train = trains.find(
        item => String(item.id) === String(trainId)
    );

    if (!train) return;

    document.getElementById("trainName").value = train.trainName || "";
    document.getElementById("trainNumber").value = train.trainNumber || "";
    document.getElementById("source").value = train.source || "";
    document.getElementById("destination").value = train.destination || "";
    document.getElementById("departure").value = formatTime(train.departureTime);
    document.getElementById("arrival").value = formatTime(train.arrivalTime);
    document.getElementById("fare").value = train.fare ?? "";
    document.getElementById("seats").value = train.totalSeats ?? "";

    document.getElementById("editIndex").value = train.id;
    document.getElementById("formTitle").textContent = "Edit Train";
    document.getElementById("saveButton").textContent = "Update Train";
    document.getElementById("cancelButton").hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete train
async function deleteTrain(trainId) {
    if (!confirm("Are you sure you want to delete this train?")) {
        return;
    }

    try {
        const response = await fetch(`${TRAINS_API}/${trainId}`, {
            method: "DELETE",
            headers: getHeaders()
        });

        if (!response.ok) {
            const result = await response.json().catch(() => ({}));

            throw new Error(
                result.message ||
                result.error ||
                `Unable to delete train. Status: ${response.status}`
            );
        }

        showMessage("Train deleted successfully!");

        resetForm();
        await loadTrains();

    } catch (error) {
        console.error("Train deletion error:", error);
        showMessage(error.message, true);
    }
}

// Reset form
function resetForm() {
    trainForm.reset();

    document.getElementById("editIndex").value = "";
    document.getElementById("formTitle").textContent = "Add New Train";
    document.getElementById("saveButton").textContent = "Add Train";
    document.getElementById("cancelButton").hidden = true;
}

// Cancel editing
document.getElementById("cancelButton").addEventListener("click", function() {
    resetForm();
    showMessage("");
});

// Search trains
searchTrain.addEventListener("input", function() {
    const keyword = this.value.toLowerCase();

    const filteredTrains = trains.filter(train =>
        String(train.trainName || "").toLowerCase().includes(keyword) ||
        String(train.trainNumber || "").toLowerCase().includes(keyword) ||
        String(train.source || "").toLowerCase().includes(keyword) ||
        String(train.destination || "").toLowerCase().includes(keyword)
    );

    displayTrains(filteredTrains);
});

// Initial loading
loadTrains();
