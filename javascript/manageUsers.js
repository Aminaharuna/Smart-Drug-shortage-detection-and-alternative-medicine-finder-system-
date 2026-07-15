/* ==================================
   MANAGE USERS - JavaScript
================================== */

function getStoredUsers() {
    const stored = localStorage.getItem("smartDrugUsers");
    return stored ? JSON.parse(stored) : [];
}

function saveUsers() {
    localStorage.setItem("smartDrugUsers", JSON.stringify(users));
}

let users = getStoredUsers();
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

// Open modal
addUserBtn.addEventListener("click", function() {
    modal.style.display = "block";
    currentEditingId = null;
    createUserForm.reset();
    document.querySelector(".modal-content h2").textContent = "Create New User";
});

// Close modal
closeBtn.addEventListener("click", function() {
    modal.style.display = "none";
});

cancelBtn.addEventListener("click", function() {
    modal.style.display = "none";
});

// Close modal when clicking outside
window.addEventListener("click", function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
});

// Handle form submission
createUserForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    const email = document.getElementById("userEmail").value.trim();
    const phone = document.getElementById("userPhone").value.trim();
    const role = document.getElementById("userRole").value;
    const status = document.getElementById("userStatus").value;
    const password = document.getElementById("userPassword").value.trim();

    if (!firstName || !lastName || !email || !phone || !role || !status) {
        alert("Please fill in all fields.");
        return;
    }

    if (currentEditingId) {
        const user = users.find(u => u.id === currentEditingId);
        if (user) {
            user.firstName = firstName;
            user.lastName = lastName;
            user.email = email;
            user.phone = phone;
            user.role = role;
            user.status = status;
            user.approved = role !== "Pharmacist" || status === "Active";
            if (password) {
                user.password = password;
            }
            alert("User updated successfully!");
        }
    } else {
        if (!password) {
            alert("Please provide a password for the new user.");
            return;
        }

        const newUser = {
            id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
            firstName,
            lastName,
            email,
            phone,
            role,
            status: role === "Pharmacist" ? "Pending" : status,
            password,
            approved: role !== "Pharmacist",
            pharmacyIds: []
        };

        users.push(newUser);
        alert("User created successfully!");
    }

    saveUsers();
    modal.style.display = "none";
    createUserForm.reset();
    displayUsers(users);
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
        const statusClass = user.status === "Active" ? "status-active" : user.status === "Pending" ? "status-suspended" : user.status === "Inactive" ? "status-inactive" : "status-suspended";
        const approveButton = user.role === "Pharmacist" && user.status === "Pending"
            ? `<button class="btn-edit" onclick="approveUser(${user.id})">Approve</button>`
            : "";

        row.innerHTML = `
            <td>${user.firstName} ${user.lastName}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.role}</td>
            <td><span class="status-badge ${statusClass}">${user.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewUser(${user.id})">View</button>
                    <button class="btn-edit" onclick="editUser(${user.id})">Edit</button>
                    ${approveButton}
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
        alert(`User Details:\n\nName: ${user.firstName} ${user.lastName}\nEmail: ${user.email}\nPhone: ${user.phone}\nRole: ${user.role}\nStatus: ${user.status}`);
    }
}

// Edit user
function editUser(userId) {
    const user = users.find(u => u.id === userId);
    if (user) {
        currentEditingId = userId;
        document.querySelector(".modal-content h2").textContent = "Edit User";
        document.getElementById("firstName").value = user.firstName;
        document.getElementById("lastName").value = user.lastName;
        document.getElementById("userEmail").value = user.email;
        document.getElementById("userPhone").value = user.phone;
        document.getElementById("userRole").value = user.role;
        document.getElementById("userStatus").value = user.status;
        document.getElementById("userPassword").value = "";
        modal.style.display = "block";
    }
}

function approveUser(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    user.status = "Active";
    user.approved = true;
    saveUsers();
    displayUsers(users);
    alert(`Approved ${user.firstName} ${user.lastName}.`);
}

// Delete user
function deleteUser(userId) {
    if (confirm("Are you sure you want to delete this user?")) {
        users = users.filter(u => u.id !== userId);
        saveUsers();
        alert("User deleted successfully!");
        displayUsers(users);
    }
}

// Filter and search
function filterUsers() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const selectedRole = roleFilter.value;

    let filteredUsers = users.filter(user => {
        const matchesSearch = user.firstName.toLowerCase().includes(searchTerm) ||
                            user.lastName.toLowerCase().includes(searchTerm) ||
                            user.email.toLowerCase().includes(searchTerm);
        const matchesRole = selectedRole === "" || user.role === selectedRole;

        return matchesSearch && matchesRole;
    });

    displayUsers(filteredUsers);
}

// Add event listeners for search and filter
searchInput.addEventListener("keyup", filterUsers);
roleFilter.addEventListener("change", filterUsers);

// Initialize - display all users on page load
window.addEventListener("load", function() {
    displayUsers(users);
});
