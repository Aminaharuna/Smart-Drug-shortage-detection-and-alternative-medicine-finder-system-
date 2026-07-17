const API_BASE_URL = 'http://127.0.0.1:8000/api';
let medicines = [];
let allMedicines = [];

const searchInput = document.getElementById('medicineSearch');
const categoryFilter = document.getElementById('categoryFilter');
const diseaseFilter = document.getElementById('diseaseFilter');
const searchBtn = document.getElementById('searchBtn');
const resultSummary = document.getElementById('resultSummary');
const resultsGrid = document.getElementById('resultsGrid');

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'patient') {
        alert('Access denied. Patient only.');
        window.location.href = '../html/login.html';
    }
}

function escapeHtml(value) {
    const element = document.createElement('div');
    element.textContent = value ?? '';
    return element.innerHTML;
}

function renderMedicines(list) {
    resultsGrid.innerHTML = '';

    if (!list.length) {
        resultsGrid.innerHTML = '<div class="no-results">No medicines available.</div>';
        resultSummary.textContent = '0 results';
        return;
    }

    resultSummary.textContent = `${list.length} result${list.length === 1 ? '' : 's'} found`;

    list.forEach((medicine) => {
        const stockStatus = medicine.quantity > 0 ? 'In Stock' : 'Out of Stock';
        const stockClass = medicine.quantity > 0 ? 'stock-available' : 'stock-unavailable';
        const pharmacy = medicine.pharmacy || {};

        const card = document.createElement('div');
        card.className = 'medicine-card';
        card.innerHTML = `
            <span class="badge">Medicine</span>
            <h3>${escapeHtml(medicine.name)}</h3>
            <div class="medicine-meta"><span>Stock: ${medicine.quantity}</span></div>
            <p>${escapeHtml(medicine.description || 'No description available.')}</p>
            <div class="medicine-details">
                <div class="detail-row"><strong>Price:</strong> TSh ${Number(medicine.price).toFixed(2)}</div>
                <div class="detail-row"><strong>Quality:</strong> ${escapeHtml(medicine.quality || 'N/A')}</div>
                <div class="detail-row"><strong>Status:</strong> <span class="status-badge ${stockClass}">${stockStatus}</span></div>
                <div class="detail-row"><strong>Pharmacy:</strong> ${escapeHtml(pharmacy.name || 'N/A')}</div>
                <div class="detail-row"><strong>Address:</strong> ${escapeHtml(pharmacy.address || 'N/A')}</div>
                <div class="detail-row"><strong>Contact:</strong> ${escapeHtml(pharmacy.contact || 'N/A')}</div>
            </div>
            <div class="medicine-actions">
                <button class="order-btn" data-medicine-id="${medicine.id}" data-medicine-name="${escapeHtml(medicine.name)}" data-price="${medicine.price}">Order Now</button>
                <button class="alternative-btn" data-medicine-name="${escapeHtml(medicine.name)}">Find Alternatives</button>
            </div>
        `;

        // Order button handler
        card.querySelector('.order-btn').addEventListener('click', (e) => {
            const medicineName = e.target.dataset.medicineName;
            const medicineId = e.target.dataset.medicineId;
            localStorage.setItem('selectedMedicineId', medicineId);
            localStorage.setItem('selectedMedicineName', medicineName);
            localStorage.setItem('selectedPrice', e.target.dataset.price);
            window.location.href = `deliveryRequest.html?medicineId=${medicineId}`;
        });

        // Alternative button handler
        card.querySelector('.alternative-btn').addEventListener('click', () => {
            window.location.href = `alternativeMedicine.html?medicine=${encodeURIComponent(medicine.name)}`;
        });

        resultsGrid.appendChild(card);
    });
}

function searchMedicines() {
    const keyword = searchInput.value.trim().toLowerCase();

    let filtered = allMedicines.filter((medicine) =>
        !keyword || medicine.name.toLowerCase().includes(keyword) ||
        (medicine.description || '').toLowerCase().includes(keyword)
    );

    // Filter by category if selected (not used in current API, but kept for future)
    // Filter by disease if selected (not used in current API, but kept for future)

    renderMedicines(filtered);
}

async function loadMedicines() {
    resultSummary.textContent = 'Loading medicines...';
    try {
        const token = localStorage.getItem('authToken');

        // Use the new search endpoint
        const response = await fetch(`${API_BASE_URL}/drugs/search_medicines/`, {
            headers: {
                'Authorization': `Token ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status}`);
        }

        allMedicines = await response.json();
        searchMedicines();
    } catch (error) {
        console.error('Medicine loading error:', error);
        resultSummary.textContent = 'Unable to load medicines. Please try again.';
        resultsGrid.innerHTML = '<div class="no-results">Error loading medicines. Check console for details.</div>';
    }
}

searchBtn.addEventListener('click', searchMedicines);
searchInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') searchMedicines();
});
categoryFilter.addEventListener('change', searchMedicines);
diseaseFilter.addEventListener('change', searchMedicines);

window.addEventListener('load', function () {
    checkAuth();
    loadMedicines();
});
