const API_BASE_URL = "http://127.0.0.1:8000/api";

const deliveryMedicine = document.getElementById('deliveryMedicine');
const deliveryQuantity = document.getElementById('deliveryQuantity');
const deliveryNotes = document.getElementById('deliveryNotes');
const deliverySubmitBtn = document.getElementById('deliverySubmitBtn');
const deliveryAlert = document.getElementById('deliveryAlert');
const statusList = document.getElementById('statusList');

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'patient') {
        alert('Access denied. Patient only.');
        window.location.href = '../html/login.html';
    }
}

// Get medicine from localStorage or URL
function loadMedicineInfo() {
    const selectedMedicineId = localStorage.getItem('selectedMedicineId');
    const selectedMedicineName = localStorage.getItem('selectedMedicineName');
    const selectedPrice = localStorage.getItem('selectedPrice');

    if (selectedMedicineName) {
        deliveryMedicine.value = selectedMedicineName;
        deliveryMedicine.dataset.medicineId = selectedMedicineId;
        deliveryMedicine.dataset.price = selectedPrice;
        deliveryMedicine.disabled = true;
    }
}

function showAlert(message, type = 'success') {
    if (!deliveryAlert) return;
    deliveryAlert.textContent = message;
    deliveryAlert.style.display = 'block';
    deliveryAlert.style.background = type === 'success' ? '#e6f4ea' : '#ffe3e3';
    deliveryAlert.style.color = type === 'success' ? '#20603d' : '#9f1e1e';
    setTimeout(() => {
        deliveryAlert.style.display = 'none';
    }, 3500);
}

// Submit order
deliverySubmitBtn.addEventListener('click', async function () {
    const medicineId = deliveryMedicine.dataset.medicineId;
    const quantity = parseInt(deliveryQuantity.value);

    if (!medicineId || !quantity || quantity < 1) {
        showAlert('Please select medicine and enter valid quantity.', 'error');
        return;
    }

    try {
        const token = localStorage.getItem('authToken');

        // Create order
        const orderResponse = await fetch(`${API_BASE_URL}/orders/`, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                drug: parseInt(medicineId),
                quantity: quantity,
                delivery_requested: true,
                delivery_fee: 3000
            })
        });

        if (!orderResponse.ok) {
            const error = await orderResponse.json();
            throw new Error(error.detail || 'Error creating order');
        }

        const order = await orderResponse.json();

        // Create delivery
        const deliveryResponse = await fetch(`${API_BASE_URL}/deliveries/`, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                order: order.id,
                address: deliveryNotes.value || 'Not specified',
                delivery_date: new Date().toISOString()
            })
        });

        if (!deliveryResponse.ok) {
            throw new Error('Error creating delivery');
        }

        showAlert(`✅ Order placed successfully! Order ID: ${order.id}`, 'success');
        deliveryQuantity.value = '';
        deliveryNotes.value = '';

        // Reload orders
        setTimeout(() => {
            loadOrders();
        }, 1000);

    } catch (error) {
        console.error('Error:', error);
        showAlert(`❌ ${error.message}`, 'error');
    }
});

// Load and display patient orders
async function loadOrders() {
    try {
        const token = localStorage.getItem('authToken');

        const response = await fetch(`${API_BASE_URL}/orders/`, {
            headers: {
                'Authorization': `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load orders');
        }

        const ordersData = await response.json();
        const orders = Array.isArray(ordersData) ? ordersData : ordersData.results || [];

        if (!statusList) return;

        if (orders.length === 0) {
            statusList.innerHTML = '<div class="empty-state">No orders yet. Search and order medicines to get started!</div>';
            return;
        }

        statusList.innerHTML = orders.map(order => {
            const deliveryFee = order.delivery_requested ? 3000 : 0;
            const totalPrice = (parseFloat(order.drug?.price || 0) * order.quantity) + deliveryFee;

            return `
                <div class="request-item">
                    <h4>Order #${order.id} - ${order.drug?.name || 'Medicine'}</h4>
                    <div class="request-meta">
                        <span class="request-badge" style="background: ${getStatusColor(order.status)}">${order.status}</span>
                        <span class="request-badge">Qty: ${order.quantity}</span>
                        <span class="request-badge">Total: TSh ${totalPrice.toFixed(2)}</span>
                    </div>
                    <p><strong>Price per unit:</strong> TSh ${order.drug?.price || 0}</p>
                    ${order.delivery_requested ? `<p><strong>Delivery Fee:</strong> TSh 3000</p>` : ''}
                    <p><strong>Status:</strong> ${order.status}</p>
                </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Error loading orders:', error);
        if (statusList) {
            statusList.innerHTML = '<div class="empty-state">Error loading orders. Please try again.</div>';
        }
    }
}

function getStatusColor(status) {
    switch (status) {
        case 'pending': return '#ff9800';
        case 'completed': return '#4caf50';
        case 'cancelled': return '#f44336';
        default: return '#2196f3';
    }
}

// Initialize on page load
window.addEventListener('load', function () {
    checkAuth();
    loadMedicineInfo();
    loadOrders();
});
renderLists();
}

function deleteRequest(id) {
    const requests = getRequests();
    const request = requests.find(item => item.id === id);

    if (!request) return;
    if (!canDeleteRequest(request)) {
        showAlert('You can only delete your own request, or as a pharmacist you can delete any request.', 'error');
        return;
    }

    const filteredRequests = requests.filter(item => item.id !== id);

    if (filteredRequests.length === requests.length) {
        return;
    }

    saveRequests(filteredRequests);
    renderLists();
    showAlert('Request deleted successfully.');
}

function submitDeliveryRequest() {
    const name = deliveryMedicine.value.trim();
    const quantity = deliveryQuantity.value.trim();

    if (!name || !quantity) {
        showAlert('Please enter the medicine name and quantity.', 'error');
        return;
    }

    const requests = getRequests();
    const request = {
        id: Date.now(),
        medicine: name,
        quantity,
        note: deliveryNotes.value.trim(),
        status: 'Pending',
        requestedAt: new Date().toLocaleString(),
        createdByEmail: (localStorage.getItem('currentUserEmail') || '').toLowerCase(),
        pharmacyId: localStorage.getItem('currentUserPharmacyId') ? Number(localStorage.getItem('currentUserPharmacyId')) : null,
        pharmacyName: localStorage.getItem('currentUserPharmacyName') || ''
    };

    requests.unshift(request);
    saveRequests(requests);
    renderLists();
    clearForm();
    showAlert('Your medicine request has been submitted and is waiting for pharmacist review.');
}

if (deliverySubmitBtn) {
    deliverySubmitBtn.addEventListener('click', submitDeliveryRequest);
}

if (moderationList) {
    moderationList.addEventListener('click', function (event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
        const isPharmacist = currentRole === 'pharmacist';

        if (!isPharmacist) {
            showAlert('You can only view your request status. Pharmacists approve or reject requests.', 'error');
            return;
        }

        const id = Number(button.getAttribute('data-id'));
        const action = button.getAttribute('data-action');

        if (action === 'delete') {
            if (confirm('Delete this request?')) {
                deleteRequest(id);
            }
        } else if (action === 'approve') {
            updateRequestStatus(id, 'Approved', 'Approved by pharmacist.');
        } else if (action === 'reject') {
            updateRequestStatus(id, 'Rejected', 'Rejected by pharmacist.');
        } else if (action === 'alternative') {
            const alternative = prompt('Enter suggested alternative medicine:');
            if (!alternative) return;
            updateRequestStatus(id, 'Pending', `Suggested alternative: ${alternative}`);
        } else if (action === 'assign') {
            const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
            if (currentRole !== 'pharmacist') {
                showAlert('Only pharmacists can assign a delivery person.', 'error');
                return;
            }
            const name = prompt('Enter delivery person name:');
            if (!name) return;
            updateDeliveryStage(id, 'Assigned', name);
        } else if (action === 'accept') {
            updateDeliveryStage(id, 'Accepted');
        } else if (action === 'deliver') {
            updateDeliveryStage(id, 'Delivered');
        } else if (action === 'receive') {
            updateRequestStatus(id, 'Completed', 'Medicine received by user.');
            updateDeliveryStage(id, 'Received');
        }
    });
}

if (statusList) {
    statusList.addEventListener('click', function (event) {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
        const isPharmacist = currentRole === 'pharmacist';

        const id = Number(button.getAttribute('data-id'));
        const action = button.getAttribute('data-action');

        if (action === 'delete') {
            if (confirm('Delete this request?')) {
                deleteRequest(id);
            }
            return;
        }

        if (!isPharmacist) {
            return;
        }

        const action = button.getAttribute('data-action');

        if (action === 'delete') {
            if (confirm('Delete this request?')) {
                deleteRequest(id);
            }
        } else if (action === 'assign') {
            const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
            if (currentRole !== 'pharmacist') {
                showAlert('Only pharmacists can assign a delivery person.', 'error');
                return;
            }
            const name = prompt('Enter delivery person name:');
            if (!name) return;
            updateDeliveryStage(id, 'Assigned', name);
        } else if (action === 'accept') {
            updateDeliveryStage(id, 'Accepted');
        } else if (action === 'deliver') {
            updateDeliveryStage(id, 'Delivered');
        } else if (action === 'receive') {
            updateRequestStatus(id, 'Completed', 'Medicine received by user.');
            updateDeliveryStage(id, 'Received');
        }
    });
}

renderLists();
