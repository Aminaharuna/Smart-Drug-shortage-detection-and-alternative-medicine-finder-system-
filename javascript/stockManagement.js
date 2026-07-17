const API_BASE_URL = 'http://127.0.0.1:8000/api';
let stockItems = [];

const stockTableBody = document.getElementById('stockTableBody');
const totalStock = document.getElementById('totalStock');
const lowStockCount = document.getElementById('lowStockCount');
const stockValue = document.getElementById('stockValue');
const medicineName = document.getElementById('medicineName');
const pharmacyId = document.getElementById('pharmacyId');
const medicineQuantity = document.getElementById('medicineQuantity');
const medicinePrice = document.getElementById('medicinePrice');
const addStockBtn = document.getElementById('addStockBtn');

function authHeaders() {
    const token = localStorage.getItem('authToken');
    return { 'Content-Type': 'application/json', Authorization: `Token ${token}` };
}

function updateSummary() {
    const totalQuantity = stockItems.reduce((sum, item) => sum + item.quantity, 0);
    const lowItems = stockItems.filter((item) => item.quantity < 10).length;
    const totalValue = stockItems.reduce((sum, item) => sum + item.quantity * Number(item.price), 0);
    totalStock.textContent = totalQuantity;
    lowStockCount.textContent = lowItems;
    stockValue.textContent = `TSh ${totalValue.toFixed(2)}`;
}

function renderStock() {
    stockTableBody.innerHTML = '';
    if (!stockItems.length) {
        stockTableBody.innerHTML = '<tr><td colspan="5">No real stock records yet.</td></tr>';
        return;
    }
    stockItems.forEach((item) => {
        const status = item.quantity < 10 ? 'Low Stock' : 'In Stock';
        const row = document.createElement('tr');
        row.innerHTML = `<td>${item.name}</td><td>${item.pharmacy}</td><td>${item.quantity}</td><td>TSh ${Number(item.price).toFixed(2)}</td><td class="${item.quantity < 10 ? 'low-stock' : ''}">${status}</td>`;
        stockTableBody.appendChild(row);
    });
}

async function loadStock() {
    try {
        const response = await fetch(`${API_BASE_URL}/drugs/`, { headers: authHeaders() });
        if (!response.ok) throw new Error('Unable to load stock');
        stockItems = await response.json();
        updateSummary();
        renderStock();
    } catch (error) {
        console.error('Stock loading error:', error);
        stockTableBody.innerHTML = '<tr><td colspan="5">Unable to load stock. Please log in and start the API.</td></tr>';
    }
}

async function addStockItem() {
    const name = medicineName.value.trim();
    const pharmacy = Number(pharmacyId.value);
    const quantity = Number(medicineQuantity.value);
    const price = Number(medicinePrice.value);
    if (!name || !Number.isInteger(pharmacy) || quantity < 0 || price < 0) {
        alert('Enter a medicine name, valid pharmacy ID, quantity, and price.');
        return;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/drugs/`, {
            method: 'POST', headers: authHeaders(),
            body: JSON.stringify({ name, description: '', quantity, price, pharmacy })
        });
        if (!response.ok) throw new Error((await response.json()).detail || 'Unable to add stock');
        medicineName.value = ''; pharmacyId.value = ''; medicineQuantity.value = ''; medicinePrice.value = '';
        await loadStock();
    } catch (error) {
        alert(`Stock was not added: ${error.message}`);
    }
}

addStockBtn.addEventListener('click', addStockItem);
window.addEventListener('load', loadStock);
