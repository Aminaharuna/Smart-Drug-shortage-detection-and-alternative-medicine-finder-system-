const STORAGE_KEY = 'smartDrugMedicineRequests';

let deliveryTasks = [];

const deliveryCount = document.getElementById('deliveryCount');
const pendingCount = document.getElementById('pendingCount');
const enrouteCount = document.getElementById('enrouteCount');
const deliveredCount = document.getElementById('deliveredCount');
const tasksTable = document.getElementById('tasksTableBody');

function getRequests() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function getCurrentDeliveryPerson() {
    return (localStorage.getItem('currentUserName') || '').trim();
}

function getStatusBadge(status) {
    const normalized = (status || '').toLowerCase();
    if (normalized === 'pending' || normalized === 'assigned') {
        return '<span class="status-badge status-pending">Pending</span>';
    }
    if (normalized === 'en route' || normalized === 'accepted') {
        return '<span class="status-badge status-enroute">En Route</span>';
    }
    if (normalized === 'delivered' || normalized === 'received') {
        return '<span class="status-badge status-delivered">Delivered</span>';
    }
    return `<span class="status-badge status-pending">${status}</span>`;
}

function mapDeliveryStatus(stage) {
    const normalized = (stage || 'Assigned').toLowerCase();
    if (normalized === 'assigned') return 'Pending';
    if (normalized === 'accepted') return 'En Route';
    if (normalized === 'delivered' || normalized === 'received') return 'Delivered';
    return stage || 'Pending';
}

function getNextDeliveryStatus(currentStatus) {
    const normalized = (currentStatus || 'Assigned').toLowerCase();
    if (normalized === 'assigned') return 'Accepted';
    if (normalized === 'accepted') return 'Delivered';
    if (normalized === 'delivered') return 'Received';
    return currentStatus || 'Assigned';
}

function loadDeliveryTasks() {
    const currentDeliveryPerson = getCurrentDeliveryPerson();
    const requests = getRequests();

    deliveryTasks = requests
        .filter(request => request.deliveryPerson && request.deliveryPerson.toLowerCase() === currentDeliveryPerson.toLowerCase())
        .map(request => ({
            id: request.id,
            requestId: request.id,
            medicine: request.medicine,
            quantity: request.quantity,
            customer: request.requestedBy || 'Customer',
            address: request.address || 'Address pending',
            pharmacy: request.pharmacy || 'Pharmacy',
            rawStatus: request.deliveryStatus || 'Assigned',
            status: mapDeliveryStatus(request.deliveryStatus || 'Assigned')
        }))
        .sort((a, b) => b.id - a.id);
}

function updateSummary() {
    const total = deliveryTasks.length;
    const pending = deliveryTasks.filter(task => task.status === 'Pending').length;
    const enroute = deliveryTasks.filter(task => task.status === 'En Route').length;
    const delivered = deliveryTasks.filter(task => task.status === 'Delivered').length;

    deliveryCount.textContent = total;
    pendingCount.textContent = pending;
    enrouteCount.textContent = enroute;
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
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${task.id}</td>
            <td>${task.customer}</td>
            <td>${task.pharmacy}</td>
            <td>${task.address}</td>
            <td>${task.medicine} x${task.quantity}</td>
            <td>${getStatusBadge(task.status)}</td>
            <td>
                <button class="button" data-task-id="${task.id}" data-action="next">
                    ${task.status === 'Pending' ? 'Accept Assignment' : task.status === 'En Route' ? 'Mark Delivered' : 'Completed'}
                </button>
            </td>
        `;
        tasksTable.appendChild(row);
    });
}

function advanceTask(taskId) {
    const task = deliveryTasks.find(item => item.id === taskId);
    if (!task) return;

    const requests = getRequests();
    const request = requests.find(item => item.id === task.requestId);
    if (!request) return;

    const nextStatus = getNextDeliveryStatus(task.rawStatus);
    request.deliveryStatus = nextStatus;

    if (nextStatus === 'Received') {
        request.status = 'Completed';
    }

    saveRequests(requests);
    loadDeliveryTasks();
    updateSummary();
    renderTasks();
}

window.addEventListener('click', event => {
    const button = event.target.closest('button[data-task-id]');
    if (!button) return;
    const taskId = Number(button.dataset.taskId);
    advanceTask(taskId);
});

window.addEventListener('load', () => {
    loadDeliveryTasks();
    updateSummary();
    renderTasks();
});
