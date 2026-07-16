 const STORAGE_KEY = 'smartDrugMedicineRequests';

const deliveryMedicine = document.getElementById('deliveryMedicine');
const deliveryQuantity = document.getElementById('deliveryQuantity');
const deliveryNotes = document.getElementById('deliveryNotes');
const deliverySubmitBtn = document.getElementById('deliverySubmitBtn');
const deliveryAlert = document.getElementById('deliveryAlert');
const moderationList = document.getElementById('moderationList');
const statusList = document.getElementById('statusList');

function getRequests() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveRequests(requests) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
}

function clearForm() {
    deliveryMedicine.value = '';
    deliveryQuantity.value = '';
    deliveryNotes.value = '';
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

function canDeleteRequest(request) {
    const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
    const isPharmacist = currentRole === 'pharmacist';
    const currentUserEmail = (localStorage.getItem('currentUserEmail') || '').toLowerCase();
    const requestOwnerEmail = (request.createdByEmail || '').toLowerCase();

    return isPharmacist || requestOwnerEmail === currentUserEmail;
}

function renderLists() {
    const requests = getRequests();
    const currentRole = (localStorage.getItem('currentUserRole') || '').toLowerCase();
    const isPharmacist = currentRole === 'pharmacist';
    const currentUserEmail = (localStorage.getItem('currentUserEmail') || '').toLowerCase();

    if (!statusList) return;

    const pendingRequests = requests.filter(req => req.status === 'Pending');
    const allRequests = [...requests].sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));

    if (moderationList) {
        if (isPharmacist) {
            if (pendingRequests.length) {
                moderationList.innerHTML = pendingRequests.map(request => `
                    <div class="request-item">
                        <h4>${request.medicine}</h4>
                        <div class="request-meta">
                            <span class="request-badge pending">Pending</span>
                            <span class="request-badge">Qty: ${request.quantity}</span>
                            <span class="request-badge">${request.requestedAt}</span>
                        </div>
                        <p>${request.note || 'No note provided.'}</p>
                        <div class="request-actions">
                            <button class="action-btn approve" data-id="${request.id}" data-action="approve">Approve</button>
                            <button class="action-btn reject" data-id="${request.id}" data-action="reject">Reject</button>
                            <button class="action-btn alternative" data-id="${request.id}" data-action="alternative">Suggest Alternative</button>
                            <button class="action-btn reject" data-id="${request.id}" data-action="delete">Delete</button>
                        </div>
                    </div>
                `).join('');
            } else {
                moderationList.innerHTML = '<div class="empty-state">No pending requests right now.</div>';
            }
        } else {
            moderationList.innerHTML = '<div class="empty-state">You can only view your request status here.</div>';
        }
    }

    if (allRequests.length) {
        statusList.innerHTML = allRequests.map(request => {
            let actions = '';

            if (canDeleteRequest(request)) {
                actions = `<div class="request-actions"><button class="action-btn reject" data-id="${request.id}" data-action="delete">Delete</button></div>`;
            }

            if (isPharmacist && request.status === 'Approved' && !request.deliveryPerson) {
                actions = `<div class="request-actions"><button class="action-btn approve" data-id="${request.id}" data-action="assign">Assign Delivery Person</button></div>`;
            } else if (isPharmacist && request.status === 'Approved' && request.deliveryPerson && request.deliveryStatus === 'Assigned') {
                actions = `<div class="request-actions"><button class="action-btn approve" data-id="${request.id}" data-action="accept">Accept Assignment</button></div>`;
            } else if (isPharmacist && request.deliveryStatus === 'Accepted') {
                actions = `<div class="request-actions"><button class="action-btn approve" data-id="${request.id}" data-action="deliver">Mark Delivered</button></div>`;
            } else if (isPharmacist && request.deliveryStatus === 'Delivered') {
                actions = `<div class="request-actions"><button class="action-btn complete" data-id="${request.id}" data-action="receive">Confirm Received</button></div>`;
            }

            return `
                <div class="request-item">
                    <h4>${request.medicine}</h4>
                    <div class="request-meta">
                        <span class="request-badge ${request.status.toLowerCase()}">${request.status}</span>
                        <span class="request-badge">Qty: ${request.quantity}</span>
                        <span class="request-badge">${request.requestedAt}</span>
                    </div>
                    <p>${request.note || 'No note provided.'}</p>
                    ${request.deliveryPerson ? `<p><strong>Delivery Person:</strong> ${request.deliveryPerson}</p>` : ''}
                    ${request.deliveryStatus ? `<p><strong>Delivery Status:</strong> ${request.deliveryStatus}</p>` : ''}
                    ${isPharmacist && request.status === 'Approved' && !request.deliveryPerson ? '<p><strong>Next Step:</strong> Assign a delivery person.</p>' : ''}
                    ${actions}
                </div>
            `;
        }).join('');
    } else {
        statusList.innerHTML = '<div class="empty-state">No requests yet.</div>';
    }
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
    renderLists();
}

function updateDeliveryStage(id, stage, deliveryPerson = '') {
    const requests = getRequests();
    const request = requests.find(item => item.id === id);

    if (!request) return;

    request.deliveryStatus = stage;
    if (deliveryPerson) {
        request.deliveryPerson = deliveryPerson;
    }

    saveRequests(requests);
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
