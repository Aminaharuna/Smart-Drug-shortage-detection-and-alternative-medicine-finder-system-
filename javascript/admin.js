/* ==================================
   ADMIN DASHBOARD (API-Based)
================================== */

const API_BASE_URL = "http://127.0.0.1:8000/api";

// Get all dashboard statistics from API
async function loadDashboardStats() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            console.error('❌ No auth token found');
            showDashboardError('Please login first');
            return;
        }

        console.log('📊 Loading dashboard statistics...');

        // Fetch all users
        const usersResponse = await fetch(`${API_BASE_URL}/users/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!usersResponse.ok) {
            console.error('❌ Error fetching users:', usersResponse.status);
            showDashboardError(`Users API Error: ${usersResponse.status}`);
            return;
        }

        const usersData = await usersResponse.json();

        // Handle paginated response or direct array
        const users = Array.isArray(usersData) ? usersData : (usersData.results || []);
        console.log(`✅ Users fetched: ${users.length} users`);
        console.log('Users data:', users);

        // Calculate total users
        const totalUsers = users.length;

        // Calculate total pharmacists
        const totalPharmacists = users.filter(user => user.role === 'Pharmacists').length;
        console.log(`✅ Pharmacists calculated: ${totalPharmacists} pharmacists`);

        // Fetch all medicines
        const medicinesResponse = await fetch(`${API_BASE_URL}/drugs/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        let medicines = [];
        if (medicinesResponse.ok) {
            const medicinesData = await medicinesResponse.json();
            medicines = Array.isArray(medicinesData) ? medicinesData : (medicinesData.results || []);
            console.log(`✅ Medicines fetched: ${medicines.length} medicines`);
        } else {
            console.warn('⚠️ Could not fetch medicines:', medicinesResponse.status);
        }

        const totalMedicines = medicines.length;

        // Fetch all pharmacies
        const pharmaciesResponse = await fetch(`${API_BASE_URL}/pharmacies/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        let pharmacies = [];
        if (pharmaciesResponse.ok) {
            const pharmaciesData = await pharmaciesResponse.json();
            pharmacies = Array.isArray(pharmaciesData) ? pharmaciesData : (pharmaciesData.results || []);
            console.log(`✅ Pharmacies fetched: ${pharmacies.length} pharmacies`);
        } else {
            console.warn('⚠️ Could not fetch pharmacies:', pharmaciesResponse.status);
        }

        const totalPharmacies = pharmacies.length;

        console.log('📊 DASHBOARD STATISTICS:');
        console.log(`   Total Users: ${totalUsers}`);
        console.log(`   Pharmacists: ${totalPharmacists}`);
        console.log(`   Medicines: ${totalMedicines}`);
        console.log(`   Pharmacies: ${totalPharmacies}`);

        // Update dashboard cards
        updateDashboardCards(totalUsers, totalPharmacists, totalMedicines, totalPharmacies);

        // Display recent users in table
        displayRecentUsers(users.slice(0, 5)); // Show last 5 users

    } catch (error) {
        console.error('❌ Error loading dashboard stats:', error);
        showDashboardError('Error loading data: ' + error.message);
    }
}

// Show error message on dashboard
function showDashboardError(message) {
    console.error('Dashboard Error:', message);
    const cards = document.querySelectorAll(".dashboard-card p");
    cards.forEach(card => card.textContent = 'Error');
}

// Update dashboard card numbers
function updateDashboardCards(totalUsers, totalPharmacists, totalMedicines, totalPharmacies) {
    console.log('🎨 Updating dashboard cards...');

    const cards = document.querySelectorAll(".dashboard-card");
    console.log(`Found ${cards.length} cards`);

    if (cards.length >= 4) {
        // Total Users
        const userCard = cards[0].querySelector("p");
        userCard.textContent = totalUsers;
        console.log(`✅ Updated Total Users: ${totalUsers}`);

        // Registered Pharmacists
        const pharmacistCard = cards[1].querySelector("p");
        pharmacistCard.textContent = totalPharmacists;
        console.log(`✅ Updated Pharmacists: ${totalPharmacists}`);

        // Available Medicines
        const medicinesCard = cards[2].querySelector("p");
        medicinesCard.textContent = totalMedicines;
        console.log(`✅ Updated Medicines: ${totalMedicines}`);

        // Registered Pharmacies
        const pharmaciesCard = cards[3].querySelector("p");
        pharmaciesCard.textContent = totalPharmacies;
        console.log(`✅ Updated Pharmacies: ${totalPharmacies}`);
    } else {
        console.error('❌ Not enough dashboard cards found!');
    }
}

// Display recent users in table
function displayRecentUsers(users) {
    console.log(`📋 Displaying ${users.length} recent users...`);

    const tableBody = document.querySelector("table tbody");

    if (!tableBody) {
        console.warn('⚠️ Table body not found, creating...');
        const table = document.querySelector("table");
        if (table) {
            const tbody = document.createElement("tbody");
            table.appendChild(tbody);
        }
    }

    const tbody = document.querySelector("table tbody");
    if (!tbody) {
        console.error('❌ Could not find or create table tbody');
        return;
    }

    tbody.innerHTML = "";

    if (users.length === 0) {
        console.log('ℹ️ No users to display');
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 20px;">No users found.</td></tr>';
        return;
    }

    users.forEach((user, index) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${user.username || user.email || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td>${user.role || 'N/A'}</td>
            <td><button class="action-btn" onclick="viewUserInfo(${user.id})">View</button></td>
        `;
        tbody.appendChild(row);
        console.log(`  ✅ Row ${index + 1}: ${user.username || user.email}`);
    });
}

// View user information
function viewUserInfo(userId) {
    alert("Opening user information for user ID: " + userId + "...");
}



// Load dashboard on page load - use multiple triggers for reliability
window.addEventListener("DOMContentLoaded", function () {
    console.log('📍 DOMContentLoaded event fired');
    setTimeout(() => {
        console.log('📍 Calling loadDashboardStats...');
        loadDashboardStats();
    }, 100);
});

// Backup: Also try on window load
window.addEventListener("load", function () {
    console.log('📍 Window load event fired');
    setTimeout(() => {
        console.log('📍 Calling loadDashboardStats (backup)...');
        loadDashboardStats();
    }, 100);
});

// Immediate call if document is already ready
if (document.readyState === 'loading') {
    console.log('📍 Document is still loading');
} else {
    console.log('📍 Document already loaded, calling loadDashboardStats immediately');
    setTimeout(() => {
        loadDashboardStats();
    }, 100);
}