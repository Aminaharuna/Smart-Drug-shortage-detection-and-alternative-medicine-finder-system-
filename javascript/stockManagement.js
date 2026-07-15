const stockItems = [
    { id: 1, name: 'Paracetamol', category: 'Pain Relief', quantity: 120, price: 10, status: 'In Stock' },
    { id: 2, name: 'Amoxicillin', category: 'Antibiotic', quantity: 8, price: 15.5, status: 'Low Stock' },
    { id: 3, name: 'Vitamin C', category: 'Supplement', quantity: 60, price: 8, status: 'In Stock' }
];

const stockTableBody = document.getElementById('stockTableBody');
const totalStock = document.getElementById('totalStock');
const lowStockCount = document.getElementById('lowStockCount');
const stockValue = document.getElementById('stockValue');
const medicineName = document.getElementById('medicineName');
const medicineCategory = document.getElementById('medicineCategory');
const medicineQuantity = document.getElementById('medicineQuantity');
const medicinePrice = document.getElementById('medicinePrice');
const addStockBtn = document.getElementById('addStockBtn');

function updateSummary() {
    const totalQuantity = stockItems.reduce((sum, item) => sum + item.quantity, 0);
    const lowItems = stockItems.filter(item => item.quantity < 10).length;
    const totalValue = stockItems.reduce((sum, item) => sum + (item.quantity * item.price), 0);

    totalStock.textContent = totalQuantity;
    lowStockCount.textContent = lowItems;
    stockValue.textContent = `TSh ${totalValue.toFixed(2)}`;
}

function renderStock() {
    stockTableBody.innerHTML = '';
    stockItems.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.quantity}</td>
            <td>TSh ${item.price.toFixed(2)}</td>
            <td class="${item.quantity < 10 ? 'low-stock' : ''}">${item.status}</td>
        `;
        stockTableBody.appendChild(row);
    });
}

function addStockItem() {
    const name = medicineName.value.trim();
    const category = medicineCategory.value.trim();
    const quantity = Number(medicineQuantity.value);
    const price = Number(medicinePrice.value);

    if (!name || !category || !quantity || !price) {
        alert('Please fill in all stock fields.');
        return;
    }

    const newItem = {
        id: stockItems.length + 1,
        name,
        category,
        quantity,
        price,
        status: quantity < 10 ? 'Low Stock' : 'In Stock'
    };

    stockItems.push(newItem);
    medicineName.value = '';
    medicineCategory.value = '';
    medicineQuantity.value = '';
    medicinePrice.value = '';
    updateSummary();
    renderStock();
}

addStockBtn.addEventListener('click', addStockItem);
window.addEventListener('load', () => {
    updateSummary();
    renderStock();
});
