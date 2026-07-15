/* ==================================
   MANAGE PHARMACIES - JavaScript
================================== */

function getStoredPharmacies() {
    const stored = localStorage.getItem("smartDrugPharmacies");
    if (stored) {
        return JSON.parse(stored);
    }

    return [
        { id: 1, name: "Zanzibar Pharmacy", location: "Stone Town", contact: "+255 712345678", email: "zanzibar.pharmacy@example.com", status: "Active", ownerEmail: "" },
        { id: 2, name: "Island Health Pharmacy", location: "Mlandege", contact: "+255 713456789", email: "island.health@example.com", status: "Active", ownerEmail: "" },
        { id: 3, name: "Ocean Care Pharmacy", location: "Forodhani", contact: "+255 714567890", email: "ocean.care@example.com", status: "Active", ownerEmail: "" }
    ];
}

function savePharmacies() {
    localStorage.setItem("smartDrugPharmacies", JSON.stringify(pharmacies));
}

let pharmacies = getStoredPharmacies();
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
    return status === "Active" ? "status-active" : "status-inactive";
}

function displayPharmacies(list) {
    pharmaciesTableBody.innerHTML = "";

    if (list.length === 0) {
        pharmaciesTableBody.innerHTML = '<tr><td colspan="6" class="empty-row">No pharmacies found.</td></tr>';
        return;
    }

    list.forEach(pharmacy => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${pharmacy.name}</td>
            <td>${pharmacy.location}</td>
            <td>${pharmacy.contact}</td>
            <td>${pharmacy.email}</td>
            <td><span class="status-badge ${getStatusClass(pharmacy.status)}">${pharmacy.status}</span></td>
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
    if (!pharmacy) return;
    alert(`Pharmacy Details:\n\nName: ${pharmacy.name}\nLocation: ${pharmacy.location}\nContact: ${pharmacy.contact}\nEmail: ${pharmacy.email}\nStatus: ${pharmacy.status}`);
}

function editPharmacy(id) {
    const pharmacy = getPharmacyById(id);
    if (!pharmacy) return;
    currentPharmacyId = id;
    document.getElementById("pharmacyName").value = pharmacy.name;
    document.getElementById("pharmacyLocation").value = pharmacy.location;
    document.getElementById("pharmacyContact").value = pharmacy.contact;
    document.getElementById("pharmacyEmail").value = pharmacy.email;
    document.getElementById("pharmacyStatus").value = pharmacy.status;
    openModal("Edit Pharmacy");
}

function deletePharmacy(id) {
    const pharmacy = getPharmacyById(id);
    if (!pharmacy) return;
    if (confirm(`Delete ${pharmacy.name}? This cannot be undone.`)) {
        pharmacies = pharmacies.filter(item => item.id !== id);
        savePharmacies();
        displayPharmacies(pharmacies);
    }
}

function filterPharmacies() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = pharmacies.filter(pharmacy => {
        const matchesText = pharmacy.name.toLowerCase().includes(searchText) || pharmacy.location.toLowerCase().includes(searchText);
        const matchesStatus = selectedStatus === "" || pharmacy.status === selectedStatus;
        return matchesText && matchesStatus;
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

pharmacyForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("pharmacyName").value.trim();
    const location = document.getElementById("pharmacyLocation").value.trim();
    const contact = document.getElementById("pharmacyContact").value.trim();
    const email = document.getElementById("pharmacyEmail").value.trim();
    const status = document.getElementById("pharmacyStatus").value;

    if (!name || !location || !contact || !email || !status) {
        alert("Please fill in all fields correctly.");
        return;
    }

    if (currentPharmacyId) {
        const pharmacy = getPharmacyById(currentPharmacyId);
        if (pharmacy) {
            pharmacy.name = name;
            pharmacy.location = location;
            pharmacy.contact = contact;
            pharmacy.email = email;
            pharmacy.status = status;
            alert("Pharmacy updated successfully.");
        }
    } else {
        pharmacies.push({
            id: pharmacies.length ? Math.max(...pharmacies.map(p => p.id)) + 1 : 1,
            name,
            location,
            contact,
            email,
            status,
            ownerEmail: ""
        });
        alert("Pharmacy added successfully.");
    }

    savePharmacies();
    closeModal();
    displayPharmacies(pharmacies);
});

searchInput.addEventListener("keyup", filterPharmacies);
statusFilter.addEventListener("change", filterPharmacies);

window.addEventListener("load", function () {
    displayPharmacies(pharmacies);
});
