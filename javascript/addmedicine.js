const API_BASE_URL = "http://127.0.0.1:8000/api";

const addMedicineBtn = document.getElementById('addMedicineBtn');
const medicineForm = document.getElementById('medicineForm');
const alertBox = document.getElementById('alertBox');
const pharmacySelect = document.getElementById('pharmacy');

// Check authentication and role
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'pharmacist') {
        alert('Access denied. Pharmacist only.');
        window.location.href = '../html/login.html';
    }
}

// Load pharmacies assigned to pharmacist
async function loadPharmacies() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/users/my_pharmacies/`, {
            headers: {
                'Authorization': `Token ${token}`
            }
        });

        if (response.ok) {
            const pharmacies = await response.json();
            pharmacySelect.innerHTML = '';
            if (pharmacies.length === 0) {
                pharmacySelect.innerHTML = '<option value="">No pharmacies assigned</option>';
            } else {
                pharmacies.forEach(pharmacy => {
                    const option = document.createElement('option');
                    option.value = pharmacy.id;
                    option.textContent = pharmacy.name;
                    pharmacySelect.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Error loading pharmacies:', error);
        alertBox.textContent = 'Error loading pharmacies';
        alertBox.style.display = 'block';
    }
}

// Show alert message
function showAlert(message, isSuccess = false) {
    alertBox.textContent = message;
    alertBox.style.display = 'block';
    alertBox.style.background = isSuccess ? '#e6f4ea' : '#ffe3e3';
    alertBox.style.color = isSuccess ? '#20603d' : '#9f1e1e';
}

// Submit medicine
medicineForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const pharmacyId = document.getElementById('pharmacy').value;
    const medicineName = document.getElementById('medicineName').value.trim();
    const description = document.getElementById('description').value.trim();
    const quantity = document.getElementById('quantity').value.trim();
    const price = document.getElementById('price').value.trim();
    const quality = document.getElementById('quality').value;

    if (!pharmacyId || !medicineName || !description || !quantity || !price || !quality) {
        showAlert('Please fill in all fields.');
        return;
    }

    try {
        const token = localStorage.getItem('authToken');
        const medicineData = {
            name: medicineName,
            description: description,
            quantity: parseInt(quantity),
            price: parseFloat(price),
            quality: quality,
            pharmacy: parseInt(pharmacyId),
            pharmacy_id: parseInt(pharmacyId)
        };

        const response = await fetch(`${API_BASE_URL}/drugs/pharmacist_add_medicine/`, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(medicineData)
        });

        if (response.ok) {
            const result = await response.json();
            showAlert(`✅ Medicine "${medicineName}" added successfully!`, true);
            medicineForm.reset();
            // Reload pharmacies to ensure they're fresh
            setTimeout(() => loadPharmacies(), 1000);
        } else {
            const error = await response.json();
            const errorMsg = error.detail || error.message || 'Error adding medicine';
            showAlert(`❌ ${errorMsg}`);
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert(`Error: ${error.message}`);
    }
});

// Load on page load
window.addEventListener('load', function () {
    checkAuth();
    loadPharmacies();
});
