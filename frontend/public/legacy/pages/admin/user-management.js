
const API_BASE_URL = "https://velorail-backend.onrender.com/api";

const tableBody = document.getElementById("userTableBody");
const searchInput = document.getElementById("searchUser");

let users = [];

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const responseText = await response.text();

    let data;
    try {
        data = responseText ? JSON.parse(responseText) : {};
    } catch {
        data = responseText;
    }

    if (!response.ok) {
        throw new Error(
            typeof data === "string"
                ? data
                : data.message || data.error || `HTTP ${response.status}`
        );
    }

    return data;
}

// Fetch actual passengers from backend
async function loadUsers() {
    tableBody.innerHTML = `
        <tr><td colspan="6">Loading users...</td></tr>
    `;

    try {
        users = await apiRequest("/users/admin/all");
        displayUsers();
    } catch (error) {
        console.error("User loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    Unable to load users: ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}

function displayUsers() {
    const total = users.length;
    const active = users.filter(user => user.enabled).length;
    const inactive = total - active;

    document.getElementById("totalUsers").textContent = total;
    document.getElementById("activeUsers").textContent = active;
    document.getElementById("inactiveUsers").textContent = inactive;

    const keyword = searchInput.value.trim().toLowerCase();

    const filteredUsers = users.filter(user =>
        String(user.userId).includes(keyword) ||
        (user.fullName || "").toLowerCase().includes(keyword) ||
        (user.email || "").toLowerCase().includes(keyword)
    );

    tableBody.innerHTML = "";

    if (filteredUsers.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">
                    No users found.
                </td>
            </tr>
        `;
        return;
    }

    filteredUsers.forEach(user => {
        const statusClass = user.enabled
            ? "active-status"
            : "inactive-status";

        const buttonClass = user.enabled
            ? "deactivate-btn"
            : "activate-btn";

        const buttonText = user.enabled
            ? "Deactivate"
            : "Activate";

        tableBody.innerHTML += `
            <tr>
                <td>${escapeHTML(user.userId)}</td>
                <td>${escapeHTML(user.fullName)}</td>
                <td>${escapeHTML(user.email)}</td>
                <td>—</td>
                <td>
                    <span class="status ${statusClass}">
                        ${user.enabled ? "ACTIVE" : "INACTIVE"}
                    </span>
                </td>
                <td>
                    <button
                        class="action-btn ${buttonClass}"
                        data-user-id="${escapeHTML(user.userId)}">
                        ${buttonText}
                    </button>
                </td>
            </tr>
        `;
    });
}

// Update status in the actual database
tableBody.addEventListener("click", async function(event) {
    const button = event.target.closest(".action-btn");
    if (!button) return;

    const userId = button.dataset.userId;
    const user = users.find(item => String(item.userId) === userId);

    if (!user) return;

    const newStatus = !user.enabled;

    button.disabled = true;

    try {
        await apiRequest(`/users/admin/${userId}/status`, {
            method: "PATCH",
            body: JSON.stringify({ enabled: newStatus })
        });

        user.enabled = newStatus;
        displayUsers();

        document.getElementById("userMessage").textContent =
            `${user.fullName}'s account is now ${newStatus ? "ACTIVE" : "INACTIVE"}.`;

    } catch (error) {
        console.error("Status update error:", error);
        button.disabled = false;

        document.getElementById("userMessage").textContent =
            `Could not update status: ${error.message}`;
    }
});

searchInput.addEventListener("input", displayUsers);

// Initial database load
loadUsers();
