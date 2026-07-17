/* ==================================
   MANAGE PHARMACIES - JavaScript (API-Based)
================================== */

const API_BASE_URL = "http://127.0.0.1:8000/api";

let pharmacies = [];
let currentPharmacyId = null;

const pharmacyModal = document.getElementById("pharmacyModal");
const addPharmacyBtn = document.getElementById("addPharmacyBtn");
const closeModalBtn = document.querySelector(".close");
const cancelPharmacyBtn = document.getElementById("cancelPharmacyBtn");
const pharmacyForm = document.getElementById("pharmacyForm");
const pharmaciesTableBody = document.getElementById("pharmaciesTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const modalTitle = document.getElementById("modalTitle");

function openModal(title) {
    modalTitle.textContent = title;
    pharmacyModal.style.display = "flex";
}

function closeModal() {
    pharmacyModal.style.display = "none";
    pharmacyForm.reset();
    currentPharmacyId = null;
}

function getStatusClass(status) {
    return status === "Active" || status === "active" ? "status-active" : "status-inactive";
}

function displayPharmacies(list) {
    pharmaciesTableBody.innerHTML = "";

    if (list.length === 0) {
        pharmaciesTableBody.innerHTML = '<tr><td colspan="6" class="empty-row">No pharmacies found in database.</td></tr>';
        return;
    }

    list.forEach(pharmacy => {
        const row = document.createElement("tr");
        const contact = pharmacy.contact || pharmacy.owner || 'N/A';
        const email = pharmacy.email || 'N/A';
        const location = pharmacy.address || pharmacy.location || 'N/A';

        row.innerHTML = `
            <td>${pharmacy.name}</td>
            <td>${location}</td>
            <td>${contact}</td>
            <td>${email}</td>
            <td><span class="status-badge ${getStatusClass('Active')}">Active</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewPharmacy(${pharmacy.id})">View</button>
                    <button class="btn-edit" onclick="editPharmacy(${pharmacy.id})">Edit</button>
                    <button class="btn-delete" onclick="deletePharmacy(${pharmacy.id})">Delete</button>
                </div>
            </td>
        `;
        pharmaciesTableBody.appendChild(row);
    });
}

function getPharmacyById(id) {
    return pharmacies.find(p => p.id === id);
}

function viewPharmacy(id) {
    const pharmacy = getPharmacyById(id);
    if (!pharmacy) {
        alert('Pharmacy not found');
        return;
    }
    const contact = pharmacy.contact || pharmacy.owner || 'N/A';
    const email = pharmacy.email || 'N/A';
    const location = pharmacy.address || pharmacy.location || 'N/A';

    alert(`Pharmacy Details:\n\nName: ${pharmacy.name}\nLocation: ${location}\nContact: ${contact}\nEmail: ${email}\nID: ${pharmacy.id}`);
}

function editPharmacy(id) {
    const pharmacy = getPharmacyById(id);
    if (!pharmacy) {
        alert('Pharmacy not found');
        return;
    }
    currentPharmacyId = id;
    document.getElementById("pharmacyName").value = pharmacy.name;
    document.getElementById("pharmacyLocation").value = pharmacy.address || pharmacy.location || '';
    document.getElementById("pharmacyContact").value = pharmacy.contact || pharmacy.owner || '';
    document.getElementById("pharmacyEmail").value = pharmacy.email || '';
    openModal("Edit Pharmacy");
}

async function deletePharmacy(id) {
    const pharmacy = getPharmacyById(id);
    if (!pharmacy) return;
    if (confirm(`Delete ${pharmacy.name}? This cannot be undone.`)) {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`${API_BASE_URL}/pharmacies/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            if (response.ok) {
                alert("Pharmacy deleted successfully.");
                loadPharmacies();
            } else {
                alert("Error deleting pharmacy.");
            }
        } catch (error) {
            console.error('Delete error:', error);
            alert("Error deleting pharmacy.");
        }
    }
}

function filterPharmacies() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = pharmacies.filter(pharmacy => {
        const matchesText = pharmacy.name.toLowerCase().includes(searchText) ||
            (pharmacy.address && pharmacy.address.toLowerCase().includes(searchText));
        return matchesText;
    });

    displayPharmacies(filtered);
}

addPharmacyBtn.addEventListener("click", function () {
    pharmacyForm.reset();
    currentPharmacyId = null;
    openModal("Add Pharmacy");
});

closeModalBtn.addEventListener("click", closeModal);
cancelPharmacyBtn.addEventListener("click", closeModal);

window.addEventListener("click", function (event) {
    if (event.target === pharmacyModal) {
        closeModal();
    }
});

pharmacyForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("pharmacyName").value.trim();
    const address = document.getElementById("pharmacyLocation").value.trim();
    const contact = document.getElementById("pharmacyContact").value.trim();
    const email = document.getElementById("pharmacyEmail").value.trim();

    if (!name || !address || !contact || !email) {
        alert("Please fill in all fields correctly.");
        return;
    }

    try {
        const token = localStorage.getItem('authToken');

        if (currentPharmacyId) {
            // Update existing pharmacy
            const response = await fetch(`${API_BASE_URL}/pharmacies/${currentPharmacyId}/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    address,
                    contact,
                    email
                })
            });
            if (response.ok) {
                alert("Pharmacy updated successfully.");
            } else {
                alert("Error updating pharmacy.");
                return;
            }
        } else {
            // Create new pharmacy
            const response = await fetch(`${API_BASE_URL}/pharmacies/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    address,
                    contact,
                    email
                })
            });
            if (response.ok) {
                alert("Pharmacy added successfully.");
            } else {
                const errorData = await response.json();
                alert("Error: " + Object.values(errorData).flat().join(', '));
                return;
            }
        }
        closeModal();
        loadPharmacies();
    } catch (error) {
        console.error('Error:', error);
        alert("Error saving pharmacy.");
    }
});

searchInput.addEventListener("keyup", filterPharmacies);
statusFilter.addEventListener("change", filterPharmacies);

async function loadPharmacies() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            console.error('❌ No auth token found');
            displayPharmacies([]);
            return;
        }

        console.log('📡 Fetching pharmacies from database...');
        const response = await fetch(`${API_BASE_URL}/pharmacies/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('❌ Error loading pharmacies:', response.status);
            displayPharmacies([]);
            return;
        }

        const data = await response.json();

        // Handle both direct array and paginated response
        pharmacies = Array.isArray(data) ? data : (data.results || []);

        // Remove any duplicates by ID
        pharmacies = Array.from(new Map(pharmacies.map(p => [p.id, p])).values());

        console.log(`✅ Loaded ${pharmacies.length} pharmacies from database`);
        console.log('Pharmacies data:', pharmacies);

        displayPharmacies(pharmacies);
    } catch (error) {
        console.error('❌ Error loading pharmacies:', error);
        displayPharmacies([]);
    }
}

window.addEventListener("load", loadPharmacies);
