const API_BASE_URL = "http://127.0.0.1:8000/api";

let deliveryTasks = [];

const deliveryCount = document.getElementById('deliveryCount');
const pendingCount = document.getElementById('pendingCount');
const enrouteCount = document.getElementById('enrouteCount');
const deliveredCount = document.getElementById('deliveredCount');
const tasksTable = document.getElementById('tasksTableBody');

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'delivery_person') {
        alert('Access denied. Delivery person only.');
        window.location.href = '../html/login.html';
    }
}

function getStatusBadge(status) {
    const normalized = (status || '').toLowerCase();
    if (normalized === 'pending' || normalized === 'assigned') {
        return '<span class="status-badge status-pending">Pending</span>';
    }
    if (normalized === 'en route' || normalized === 'accepted') {
        return '<span class="status-badge status-enroute">En Route</span>';
    }
    if (normalized === 'delivered') {
        return '<span class="status-badge status-delivered">Delivered</span>';
    }
    return `<span class="status-badge status-pending">${status}</span>`;
}

async function loadDeliveryTasks() {
    try {
        const token = localStorage.getItem('authToken');

        const response = await fetch(`${API_BASE_URL}/deliveries/delivery_pending_orders/`, {
            headers: {
                'Authorization': `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load deliveries');
        }

        const deliveries = await response.json();

        deliveryTasks = deliveries.map(delivery => ({
            id: delivery.id,
            orderId: delivery.order.id,
            medicine: delivery.order.drug?.name || 'Medicine',
            quantity: delivery.order.quantity,
            customer: delivery.order.patient?.username || 'Customer',
            address: delivery.address || 'Address pending',
            pharmacy: delivery.order.drug?.pharmacy?.name || 'Pharmacy',
            status: delivery.status || 'pending',
            deliveryFee: delivery.order.delivery_fee || 3000,
            price: delivery.order.drug?.price || 0
        }));

    } catch (error) {
        console.error('Error loading deliveries:', error);
        deliveryTasks = [];
    }
}

function updateSummary() {
    const total = deliveryTasks.length;
    const pending = deliveryTasks.filter(task => task.status === 'pending').length;
    const accepted = deliveryTasks.filter(task => task.status === 'accepted').length;
    const delivered = deliveryTasks.filter(task => task.status === 'delivered').length;

    deliveryCount.textContent = total;
    pendingCount.textContent = pending;
    enrouteCount.textContent = accepted;
    deliveredCount.textContent = delivered;
}

function renderTasks() {
    if (!tasksTable) return;

    if (!deliveryTasks.length) {
        tasksTable.innerHTML = '<tr><td colspan="7" class="empty-state">No orders assigned to you yet.</td></tr>';
        return;
    }

    tasksTable.innerHTML = '';
    deliveryTasks.forEach(task => {
        const totalPrice = (task.price * task.quantity) + task.deliveryFee;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${task.id}</td>
            <td>${task.customer}</td>
            <td>${task.pharmacy}</td>
            <td>${task.address}</td>
            <td>${task.medicine} x${task.quantity}</td>
            <td>${getStatusBadge(task.status)}</td>
            <td>
                <button class="button" data-delivery-id="${task.id}" data-action="update">
                    ${task.status === 'pending' ? 'Accept' : task.status === 'accepted' ? 'Mark Delivered' : 'Completed'}
                </button>
            </td>
        `;
        tasksTable.appendChild(row);
    });
}

async function updateDeliveryStatus(deliveryId, newStatus) {
    try {
        const token = localStorage.getItem('authToken');

        const response = await fetch(`${API_BASE_URL}/deliveries/${deliveryId}/`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: newStatus
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update delivery');
        }

        // Reload tasks
        await loadDeliveryTasks();
        updateSummary();
        renderTasks();

    } catch (error) {
        console.error('Error:', error);
        alert('Error updating delivery status');
    }
}

function getNextStatus(currentStatus) {
    switch (currentStatus) {
        case 'pending':
            return 'accepted';
        case 'accepted':
            return 'delivered';
        default:
            return currentStatus;
    }
}

window.addEventListener('click', event => {
    const button = event.target.closest('button[data-delivery-id]');
    if (!button) return;

    const deliveryId = button.dataset.deliveryId;
    const currentTask = deliveryTasks.find(t => t.id === parseInt(deliveryId));

    if (currentTask) {
        const nextStatus = getNextStatus(currentTask.status);
        updateDeliveryStatus(deliveryId, nextStatus);
    }
});

window.addEventListener('load', () => {
    checkAuth();
    loadDeliveryTasks();
    updateSummary();
    renderTasks();
});
