/* ==================================
   PHARMACIST DASHBOARD
================================== */

const API_BASE_URL = 'http://127.0.0.1:8000/api';
const STORAGE_KEY = 'smartDrugMedicineRequests';
const addMedicineButton = document.querySelector('.add-btn');
const requestContainer = document.getElementById('pharmacistDeliveryRequests');
const pendingRequestsCount = document.getElementById('pendingRequestsCount');
const dashboardHeading = document.querySelector('.dashboard-header h1');
const inventoryTableBody = document.getElementById('inventoryTableBody');
const totalMedicinesCount = document.getElementById('totalMedicinesCount');
const availableStockCount = document.getElementById('availableStockCount');
const lowStockCount = document.getElementById('lowStockCount');

function getCurrentPharmacyIds() {
    const stored = localStorage.getItem('currentUserPharmacyIds');

    if (!stored) return [];

    try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed.map(id => Number(id)).filter(Boolean) : [];
    } catch (error) {
        return [];
    }
}

function getCurrentPharmacyName() {
    const storedName = localStorage.getItem('currentUserPharmacyName');
    if (storedName) return storedName;

    const pharmacyIds = getCurrentPharmacyIds();
    return pharmacyIds.length ? `Pharmacy ${pharmacyIds[0]}` : 'Your Pharmacy';
}

function getVisibleRequests() {
    const requests = getRequests();
    const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
    const pharmacyIds = getCurrentPharmacyIds();

    if (currentRole !== 'pharmacist' || !pharmacyIds.length) {
        return requests;
    }

    return requests.filter(request => {
        if (request.pharmacyId && pharmacyIds.includes(Number(request.pharmacyId))) {
            return true;
        }

        if (Array.isArray(request.pharmacyIds) && request.pharmacyIds.some(id => pharmacyIds.includes(Number(id)))) {
            return true;
        }

        if (request.pharmacyName && request.pharmacyName === getCurrentPharmacyName()) {
            return true;
        }

        return false;
    });
}

function getRequests() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

async function loadPharmacistMedicines() {
    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`${API_BASE_URL}/drugs/pharmacist_medicines/`, {
            headers: { Authorization: `Token ${token}` }
        });

        if (!response.ok) {
            throw new Error('Unable to load pharmacist medicines');
        }

        const medicines = await response.json();
        renderInventory(medicines);
        return medicines;
    } catch (error) {
        console.error('Error loading pharmacist medicines:', error);
        if (inventoryTableBody) {
            inventoryTableBody.innerHTML = '<tr><td colspan="5">Unable to load real stock data. Please make sure the backend is running.</td></tr>';
        }
        return [];
    }
}

function renderInventory(medicines) {
    if (dashboardHeading) {
        dashboardHeading.textContent = `Welcome, ${getCurrentPharmacyName()}`;
    }

    const inventory = Array.isArray(medicines) ? medicines : [];
    const totalQuantity = inventory.reduce((sum, medicine) => sum + Number(medicine.quantity || 0), 0);
    const lowStockItems = inventory.filter((medicine) => Number(medicine.quantity || 0) < 10).length;

    if (totalMedicinesCount) {
        totalMedicinesCount.textContent = inventory.length;
    }

    if (availableStockCount) {
        availableStockCount.textContent = totalQuantity;
    }

    if (lowStockCount) {
        lowStockCount.textContent = lowStockItems;
    }

    if (pendingRequestsCount) {
        pendingRequestsCount.textContent = getVisibleRequests().filter(req => req.status === 'Pending').length;
    }

    if (!inventoryTableBody) return;

    if (!inventory.length) {
        inventoryTableBody.innerHTML = '<tr><td colspan="5">No medicines have been added for your assigned pharmacy yet.</td></tr>';
        return;
    }

    inventoryTableBody.innerHTML = inventory.map((medicine) => {
        const quantity = Number(medicine.quantity || 0);
        const status = quantity < 10 ? 'Low Stock' : 'Available';
        return `
            <tr>
                <td>${medicine.name || 'Unnamed medicine'}</td>
                <td>${medicine.description || 'No description'}</td>
                <td>${quantity}</td>
                <td>${status}</td>
                <td><button class="action-btn" onclick="window.location.href='addmedicine.html'">Update</button></td>
            </tr>
        `;
    }).join('');
}

function renderDeliveryRequests() {
    const requests = getVisibleRequests().sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    if (dashboardHeading) {
        dashboardHeading.textContent = `Welcome, ${getCurrentPharmacyName()}`;
    }

    if (pendingRequestsCount) {
        pendingRequestsCount.textContent = requests.filter(req => req.status === 'Pending').length;
    }

    if (!requestContainer) return;

    if (!requests.length) {
        requestContainer.innerHTML = '<div class="empty-state">No medicine requests for your pharmacy yet.</div>';
        return;
    }

    requestContainer.innerHTML = requests.map(request => {
        let actions = '';

        if (request.status === 'Pending') {
            actions = `
                <button class="action-btn" data-action="approve" data-id="${request.id}">Approve</button>
                <button class="action-btn" data-action="reject" data-id="${request.id}">Reject</button>
                <button class="action-btn" data-action="alternative" data-id="${request.id}">Suggest Alternative</button>
            `;
        } else if (request.status === 'Approved' && !request.deliveryPerson) {
            actions = `<button class="action-btn" data-action="assign" data-id="${request.id}">Assign Delivery Person</button>`;
        } else if (request.status === 'Approved' && request.deliveryPerson) {
            actions = `<button class="action-btn" data-action="complete" data-id="${request.id}">Mark Completed</button>`;
        }

        return `
            <div class="delivery-request-card">
                <h3>${request.medicine}</h3>
                <div class="delivery-request-meta">
                    <span class="status-pill ${request.status.toLowerCase()}">${request.status}</span>
                    <span class="status-pill">Qty: ${request.quantity}</span>
                    <span class="status-pill">${request.requestedAt}</span>
                </div>
                <p>${request.note || 'No note provided.'}</p>
                ${request.deliveryPerson ? `<p><strong>Delivery Person:</strong> ${request.deliveryPerson}</p>` : ''}
                ${request.deliveryStatus ? `<p><strong>Delivery Status:</strong> ${request.deliveryStatus}</p>` : ''}
                <div class="delivery-request-actions">${actions}</div>
            </div>
        `;
    }).join('');
}

function updateRequestStatus(id, status, noteText) {
    const requests = getRequests();
    const request = requests.find(item => item.id === id);

    if (!request) return;

    request.status = status;
    if (noteText) {
        request.note = request.note ? `${request.note}\n${noteText}` : noteText;
    }

    saveRequests(requests);
    renderDeliveryRequests();
}

if (addMedicineButton) {
    addMedicineButton.addEventListener('click', function () {
        alert('Open Add Medicine Form');
        // Later Django will redirect to add medicine page
    });
}

if (requestContainer) {
    requestContainer.addEventListener('click', function (event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const id = Number(button.getAttribute('data-id'));
        const action = button.getAttribute('data-action');

        if (action === 'approve') {
            updateRequestStatus(id, 'Approved', 'Approved by pharmacist.');
        } else if (action === 'reject') {
            updateRequestStatus(id, 'Rejected', 'Rejected by pharmacist.');
        } else if (action === 'alternative') {
            const alternative = prompt('Enter suggested alternative medicine:');
            if (!alternative) return;
            updateRequestStatus(id, 'Pending', `Suggested alternative: ${alternative}`);
        } else if (action === 'assign') {
            const deliveryPerson = prompt('Enter delivery person name:');
            if (!deliveryPerson) return;
            const requests = getRequests();
            const request = requests.find(item => item.id === id);
            if (!request) return;
            request.deliveryPerson = deliveryPerson;
            request.deliveryStatus = 'Assigned';
            saveRequests(requests);
            renderDeliveryRequests();
        } else if (action === 'complete') {
            updateRequestStatus(id, 'Completed', 'Request completed.');
        }
    });
}

async function initializeDashboard() {
    renderDeliveryRequests();
    await loadPharmacistMedicines();
}

initializeDashboard();