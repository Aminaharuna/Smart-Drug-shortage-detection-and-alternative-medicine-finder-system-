/* ==================================
   MANAGE MEDICINES - JavaScript
================================== */

let medicines = [
    {
        id: 1,
        name: "Paracetamol",
        category: "Pain Relief",
        manufacturer: "PharmaCare",
        price: 3.50,
        quantity: 200,
        expiry: "2026-12-31",
        status: "Available"
    },
    {
        id: 2,
        name: "Amoxicillin",
        category: "Antibiotic",
        manufacturer: "HealthMeds",
        price: 5.00,
        quantity: 20,
        expiry: "2025-08-15",
        status: "Low Stock"
    },
    {
        id: 3,
        name: "Cough Syrup",
        category: "Cold & Flu",
        manufacturer: "Wellbeing Pharmaceuticals",
        price: 7.25,
        quantity: 0,
        expiry: "2025-11-01",
        status: "Out of Stock"
    }
];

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
        row.innerHTML = `
            <td>${medicine.name}</td>
            <td>${medicine.category}</td>
            <td>${medicine.manufacturer}</td>
            <td>$${medicine.price.toFixed(2)}</td>
            <td>${medicine.quantity}</td>
            <td>${medicine.expiry}</td>
            <td><span class="status-badge ${getStatusClass(medicine.status)}">${medicine.status}</span></td>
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
    alert(`Medicine Details:\n\nName: ${medicine.name}\nCategory: ${medicine.category}\nManufacturer: ${medicine.manufacturer}\nPrice: $${medicine.price.toFixed(2)}\nQuantity: ${medicine.quantity}\nExpiry: ${medicine.expiry}\nStatus: ${medicine.status}`);
}

function editMedicine(id) {
    const medicine = getMedicineById(id);
    if (!medicine) return;
    currentMedicineId = id;
    document.getElementById("medicineName").value = medicine.name;
    document.getElementById("medicineCategory").value = medicine.category;
    document.getElementById("medicineManufacturer").value = medicine.manufacturer;
    document.getElementById("medicinePrice").value = medicine.price;
    document.getElementById("medicineQuantity").value = medicine.quantity;
    document.getElementById("medicineExpiry").value = medicine.expiry;
    document.getElementById("medicineStatus").value = medicine.status;
    openModal("Edit Medicine");
}

function deleteMedicine(id) {
    const medicine = getMedicineById(id);
    if (!medicine) return;
    if (confirm(`Delete ${medicine.name}? This cannot be undone.`)) {
        medicines = medicines.filter(item => item.id !== id);
        displayMedicines(medicines);
    }
}

function filterMedicines() {
    const searchText = searchInput.value.trim().toLowerCase();
    const selectedStatus = statusFilter.value;

    const filtered = medicines.filter(medicine => {
        const matchesText = medicine.name.toLowerCase().includes(searchText) || medicine.category.toLowerCase().includes(searchText);
        const matchesStatus = selectedStatus === "" || medicine.status === selectedStatus;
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

medicineForm.addEventListener("submit", function (event) {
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

    if (currentMedicineId) {
        const medicine = getMedicineById(currentMedicineId);
        if (medicine) {
            medicine.name = name;
            medicine.category = category;
            medicine.manufacturer = manufacturer;
            medicine.price = price;
            medicine.quantity = quantity;
            medicine.expiry = expiry;
            medicine.status = status;
            alert("Medicine updated successfully.");
        }
    } else {
        const newMedicine = {
            id: medicines.length ? Math.max(...medicines.map(item => item.id)) + 1 : 1,
            name,
            category,
            manufacturer,
            price,
            quantity,
            expiry,
            status
        };
        medicines.push(newMedicine);
        alert("Medicine added successfully.");
    }

    closeModal();
    displayMedicines(medicines);
});

searchInput.addEventListener("keyup", filterMedicines);
statusFilter.addEventListener("change", filterMedicines);

window.addEventListener("load", function () {
    displayMedicines(medicines);
});
