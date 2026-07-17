/* ==================================
   MANAGE MEDICINES - JavaScript (API-Based)
================================== */

const API_BASE_URL = "http://127.0.0.1:8000/api";

let medicines = [];
let currentMedicineId = null;

const medicineModal = document.getElementById("medicineModal");
const addMedicineBtn = document.getElementById("addMedicineBtn");
const closeModalBtn = document.querySelector(".close");
const cancelMedicineBtn = document.getElementById("cancelMedicineBtn");
const medicineForm = document.getElementById("medicineForm");
const medicinesTableBody = document.getElementById("medicinesTableBody");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const modalTitle = document.getElementById("modalTitle");

function openModal(title) {
    modalTitle.textContent = title;
    medicineModal.style.display = "flex";
}

function closeModal() {
    medicineModal.style.display = "none";
    medicineForm.reset();
    currentMedicineId = null;
}

function getStatusClass(status) {
    if (status === "Available") return "status-available";
    if (status === "Low Stock") return "status-low-stock";
    if (status === "Out of Stock") return "status-out-of-stock";
    return "";
}

function displayMedicines(list) {
    medicinesTableBody.innerHTML = "";

    if (list.length === 0) {
        medicinesTableBody.innerHTML = '<tr><td colspan="8" class="empty-row">No medicines found.</td></tr>';
        return;
    }

    list.forEach(medicine => {
        const row = document.createElement("tr");
        const price = parseFloat(medicine.price || 0).toFixed(2);
        const quantity = parseInt(medicine.quantity || 0);
        const status = medicine.status || "Available";

        row.innerHTML = `
            <td>${medicine.name}</td>
            <td>${medicine.category || 'N/A'}</td>
            <td>${medicine.manufacturer || 'N/A'}</td>
            <td>TSh ${price}</td>
            <td>${quantity}</td>
            <td>${medicine.expiry_date || 'N/A'}</td>
            <td><span class="status-badge ${getStatusClass(status)}">${status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-view" onclick="viewMedicine(${medicine.id})">View</button>
                    <button class="btn-edit" onclick="editMedicine(${medicine.id})">Edit</button>
                    <button class="btn-delete" onclick="deleteMedicine(${medicine.id})">Delete</button>
                </div>
            </td>
        `;
        medicinesTableBody.appendChild(row);
    });
}

function getMedicineById(id) {
    return medicines.find(medicine => medicine.id === id);
}

function viewMedicine(id) {
    const medicine = getMedicineById(id);
    if (!medicine) return;
    const price = parseFloat(medicine.price || 0).toFixed(2);
    alert(`Medicine Details:\n\nName: ${medicine.name}\nCategory: ${medicine.category || 'N/A'}\nManufacturer: ${medicine.manufacturer || 'N/A'}\nPrice: TSh ${price}\nQuantity: ${medicine.quantity || 0}\nExpiry: ${medicine.expiry_date || 'N/A'}\nStatus: ${medicine.status || 'N/A'}`);
}

function editMedicine(id) {
    const medicine = getMedicineById(id);
    if (!medicine) return;
    currentMedicineId = id;
    document.getElementById("medicineName").value = medicine.name;
    document.getElementById("medicineCategory").value = medicine.category || '';
    document.getElementById("medicineManufacturer").value = medicine.manufacturer || '';
    document.getElementById("medicinePrice").value = medicine.price || 0;
    document.getElementById("medicineQuantity").value = medicine.quantity || 0;
    document.getElementById("medicineExpiry").value = medicine.expiry_date || '';
    document.getElementById("medicineStatus").value = medicine.status || 'Available';
    openModal("Edit Medicine");
}

async function deleteMedicine(id) {
    const medicine = getMedicineById(id);
    if (!medicine) return;
    if (confirm(`Delete ${medicine.name}? This cannot be undone.`)) {
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`${API_BASE_URL}/drugs/${id}/`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                alert("Medicine deleted successfully.");
                loadMedicines();
            } else {
                alert("Error deleting medicine.");
            }
        } catch (error) {
            console.error('Error:', error);
            alert("Error: " + error.message);
        }
    }
}

function filterMedicines() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = medicines.filter(medicine => {
        const matchesText = medicine.name.toLowerCase().includes(searchText) ||
            (medicine.category || '').toLowerCase().includes(searchText);
        const matchesStatus = selectedStatus === "" || (medicine.status || "Available") === selectedStatus;
        return matchesText && matchesStatus;
    });

    displayMedicines(filtered);
}

addMedicineBtn.addEventListener("click", function () {
    currentMedicineId = null;
    medicineForm.reset();
    openModal("Add Medicine");
});

closeModalBtn.addEventListener("click", closeModal);
cancelMedicineBtn.addEventListener("click", closeModal);

window.addEventListener("click", function (event) {
    if (event.target === medicineModal) {
        closeModal();
    }
});

medicineForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const name = document.getElementById("medicineName").value.trim();
    const category = document.getElementById("medicineCategory").value.trim();
    const manufacturer = document.getElementById("medicineManufacturer").value.trim();
    const price = parseFloat(document.getElementById("medicinePrice").value);
    const quantity = parseInt(document.getElementById("medicineQuantity").value, 10);
    const expiry = document.getElementById("medicineExpiry").value;
    const status = document.getElementById("medicineStatus").value;

    if (!name || !category || !manufacturer || isNaN(price) || isNaN(quantity) || !expiry || !status) {
        alert("Please fill in all fields correctly.");
        return;
    }

    try {
        const token = localStorage.getItem('authToken');

        if (currentMedicineId) {
            // Update existing medicine
            const response = await fetch(`${API_BASE_URL}/drugs/${currentMedicineId}/`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    category,
                    manufacturer,
                    price,
                    quantity,
                    expiry_date: expiry,
                    status
                })
            });

            if (response.ok) {
                alert("Medicine updated successfully.");
            } else {
                alert("Error updating medicine.");
                return;
            }
        } else {
            // Create new medicine
            const response = await fetch(`${API_BASE_URL}/drugs/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    category,
                    manufacturer,
                    price,
                    quantity,
                    expiry_date: expiry,
                    status
                })
            });

            if (response.ok) {
                alert("Medicine added successfully.");
            } else {
                const errorData = await response.json();
                alert("Error: " + Object.values(errorData).flat().join(', '));
                return;
            }
        }

        closeModal();
        loadMedicines();
    } catch (error) {
        console.error('Error:', error);
        alert("Error: " + error.message);
    }
});

searchInput.addEventListener("keyup", filterMedicines);
statusFilter.addEventListener("change", filterMedicines);

async function loadMedicines() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            displayMedicines([]);
            return;
        }

        const response = await fetch(`${API_BASE_URL}/drugs/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            medicines = await response.json();
            displayMedicines(medicines);
        } else {
            console.error('Error loading medicines');
            displayMedicines([]);
        }
    } catch (error) {
        console.error('Error loading medicines:', error);
        displayMedicines([]);
    }
}

window.addEventListener("load", function () {
    loadMedicines();
});
