/* ==================================
   PHARMACIST DASHBOARD
================================== */

const STORAGE_KEY = 'smartDrugMedicineRequests';
const addMedicineButton = document.querySelector('.add-btn');
const requestContainer = document.getElementById('pharmacistDeliveryRequests');
const pendingRequestsCount = document.getElementById('pendingRequestsCount');

function getRequests() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function renderDeliveryRequests() {
    const requests = getRequests().sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    if (pendingRequestsCount) {
        pendingRequestsCount.textContent = requests.filter(req => req.status === 'Pending').length;
    }

    if (!requestContainer) return;

    if (!requests.length) {
        requestContainer.innerHTML = '<div class="empty-state">No medicine requests yet.</div>';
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
    addMedicineButton.addEventListener('click', function() {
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

renderDeliveryRequests();