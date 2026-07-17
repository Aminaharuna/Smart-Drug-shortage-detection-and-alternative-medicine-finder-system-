/* ==================================
   MANAGE USERS - JavaScript (API-Based)
================================== */

const API_BASE_URL = "http://127.0.0.1:8000/api";

let users = [];
let currentEditingId = null;

// Get DOM elements
const modal = document.getElementById("createUserModal");
const addUserBtn = document.getElementById("addUserBtn");
const cancelBtn = document.getElementById("cancelBtn");
const closeBtn = document.querySelector(".close");
const createUserForm = document.getElementById("createUserForm");
const usersTableBody = document.getElementById("usersTableBody");
const searchInput = document.getElementById("searchInput");
const roleFilter = document.getElementById("roleFilter");

// Check authentication and role
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'admin') {
        alert('Access denied. Admin only.');
        window.location.href = '../html/login.html';
    }
}

window.addEventListener("load", function () {
    checkAuth();
    loadUsers();
});

// Open modal
addUserBtn.addEventListener("click", function () {
    modal.style.display = "block";
    currentEditingId = null;
    createUserForm.reset();
    document.querySelector(".modal-content h2").textContent = "Create New User";
});

// Close modal
closeBtn.addEventListener("click", function () {
    modal.style.display = "none";
});

cancelBtn.addEventListener("click", function () {
    modal.style.display = "none";
});

// Close modal when clicking outside
window.addEventListener("click", function (event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
});

// Handle form submission
createUserForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const phone = document.getElementById("userPhone").value.trim();
    const role = document.getElementById("userRole").value;
    const password = document.getElementById("userPassword").value.trim();

    if (!firstName || !email || !role) {
        alert("Please fill in required fields.");
        return;
    }

    try {
        const token = localStorage.getItem('authToken');

        if (!password && !currentEditingId) {
            alert("Please provide a password for the new user.");
            return;
        }

        const userData = {
            email,
            username: email.split('@')[0],
            first_name: firstName,
            last_name: lastName,
            phone,
            role
        };

        if (password) {
            userData.password = password;
            userData.password2 = password;
        }

        const response = await fetch(`${API_BASE_URL}/users/register/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            alert("User created successfully!");
            modal.style.display = "none";
            createUserForm.reset();
            loadUsers();
        } else {
            const errorData = await response.json();
            alert("Error: " + Object.values(errorData).flat().join(', '));
        }
    } catch (error) {
        console.error('Error:', error);
        alert("Error: " + error.message);
    }
});

// Display users in table
function displayUsers(usersToDisplay) {
    usersTableBody.innerHTML = "";

    if (usersToDisplay.length === 0) {
        usersTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">No users found.</td></tr>';
        return;
    }

    usersToDisplay.forEach(user => {
        const row = document.createElement("tr");
        const statusClass = user.is_active ? "status-active" : "status-inactive";
        const statusText = user.approval_status ? user.approval_status : (user.is_active ? 'Active' : 'Inactive');

        row.innerHTML = `
            <td>${user.first_name || user.username}</td>
            <td>${user.email}</td>
            <td>${user.phone || 'N/A'}</td>
            <td>${user.role}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewUser(${user.id})">View</button>
                    <button class="btn-delete" onclick="deleteUser(${user.id})">Delete</button>
                </div>
            </td>
        `;

        usersTableBody.appendChild(row);
    });
}

// View user details
function viewUser(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        alert(`User Details:\n\nName: ${user.first_name || user.username}\nEmail: ${user.email}\nPhone: ${user.phone || 'N/A'}\nRole: ${user.role}\nStatus: ${user.approval_status || (user.is_active ? 'Active' : 'Inactive')}`);
    }
}

// Delete user
async function deleteUser(userId) {
    if (confirm("Are you sure you want to delete this user?")) {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`${API_BASE_URL}/users/${userId}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                alert("User deleted successfully!");
                loadUsers();
            } else {
                alert("Error deleting user.");
            }
        } catch (error) {
            console.error('Error:', error);
            alert("Error: " + error.message);
        }
    }
}

// Filter and search
function filterUsers() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedRole = roleFilter.value;

    let filteredUsers = users.filter(user => {
        const userName = user.first_name || user.username || '';
        const matchesSearch = userName.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm);
        const matchesRole = selectedRole === "" || user.role === selectedRole;
        return matchesSearch && matchesRole;
    });

    displayUsers(filteredUsers);
}

searchInput.addEventListener("keyup", filterUsers);
roleFilter.addEventListener("change", filterUsers);

async function loadUsers() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            displayUsers([]);
            return;
        }

        // Use the new admin endpoint
        const response = await fetch(`${API_BASE_URL}/users/all_users/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            users = data.users || [];
            displayUsers(users);
        } else {
            console.error('Error loading users');
            displayUsers([]);
        }
    } catch (error) {
        console.error('Error loading users:', error);
        displayUsers([]);
    }
}

return matchesSearch && matchesRole;
    });

displayUsers(filteredUsers);
}

// Add event listeners for search and filter
searchInput.addEventListener("keyup", filterUsers);
roleFilter.addEventListener("change", filterUsers);

// Initialize - display all users on page load
window.addEventListener("load", function () {
    displayUsers(users);
});
