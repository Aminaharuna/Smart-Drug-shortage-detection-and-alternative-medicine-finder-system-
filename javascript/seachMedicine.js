const medicines = [
    {
        name: 'Paracetamol',
        category: 'Pain Relief',
        strength: '500mg',
        price: '500',
        stock: 120,
        status: 'In Stock',
        pharmacy: 'City Medical Pharmacy',
        disease: 'Fever',
        description: 'Used for fever and mild pain relief.'
    },
    {
        name: 'Amoxicillin',
        category: 'Antibiotic',
        strength: '250mg',
        price: '1500',
        stock: 80,
        status: 'In Stock',
        pharmacy: 'Health Plus Pharmacy',
        disease: 'Bacterial Infection',
        description: 'Common antibiotic used for bacterial infections.'
    },
    {
        name: 'Omeprazole',
        category: 'Digestive',
        strength: '20mg',
        price: '1500',
        stock: 60,
        status: 'In Stock',
        pharmacy: 'Care Center Pharmacy',
        disease: 'Heartburn',
        description: 'Helps reduce stomach acid and heartburn.'
    },
    {
        name: 'Vitamin C',
        category: 'Supplement',
        strength: '1000mg',
        price: '1000',
        stock: 100,
        status: 'In Stock',
        pharmacy: 'Wellness Pharmacy',
        disease: 'Low Immunity',
        description: 'Dietary supplement to support immunity.'
    }
];

const searchInput = document.getElementById('medicineSearch');
const categoryFilter = document.getElementById('categoryFilter');
const diseaseFilter = document.getElementById('diseaseFilter');
const searchBtn = document.getElementById('searchBtn');
const resultSummary = document.getElementById('resultSummary');
const resultsGrid = document.getElementById('resultsGrid');

function renderMedicines(list) {
    resultsGrid.innerHTML = '';

    if (!list.length) {
        resultsGrid.innerHTML = '<div class="no-results">No medicine found. Try another keyword.</div>';
        resultSummary.textContent = '0 results';
        return;
    }

    resultSummary.textContent = `${list.length} result${list.length > 1 ? 's' : ''} found`;

    list.forEach(medicine => {
        const card = document.createElement('div');
        card.className = 'medicine-card';
        card.innerHTML = `
            <span class="badge">${medicine.category}</span>
            <h3>${medicine.name}</h3>
            <div class="medicine-meta">
                <span>Strength: ${medicine.strength}</span>
                <span>Stock: ${medicine.stock}</span>
            </div>
            <p>${medicine.description}</p>
            <div class="medicine-details">
                <div class="detail-row">
                    <strong>Price:</strong> TSh ${medicine.price}
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> <span class="status-badge">${medicine.status}</span>
                </div>
                <div class="detail-row">
                    <strong>Pharmacy:</strong> ${medicine.pharmacy}
                </div>
                <div class="detail-row">
                    <strong>Condition:</strong> ${medicine.disease}
                </div>
            </div>
            <button class="alternative-btn" onclick="showAlternatives('${medicine.disease}')">Find Alternatives</button>
        `;
        resultsGrid.appendChild(card);
    });
}

function searchMedicines() {
    const keyword = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedDisease = diseaseFilter.value;

    const filtered = medicines.filter(medicine => {
        const matchesKeyword = !keyword ||
            medicine.name.toLowerCase().includes(keyword) ||
            medicine.description.toLowerCase().includes(keyword) ||
            medicine.category.toLowerCase().includes(keyword);

        const matchesCategory = !selectedCategory || medicine.category === selectedCategory;
        const matchesDisease = !selectedDisease || medicine.disease === selectedDisease;
        
        return matchesKeyword && matchesCategory && matchesDisease;
    });

    renderMedicines(filtered);
}

function showAlternatives(disease) {
    // Redirect to alternative medicine page with disease parameter
    window.location.href = `alternativeMedicine.html?disease=${encodeURIComponent(disease)}`;
}

searchBtn.addEventListener('click', searchMedicines);
searchInput.addEventListener('keyup', function (event) {
    if (event.key === 'Enter') {
        searchMedicines();
    }
});
categoryFilter.addEventListener('change', searchMedicines);
diseaseFilter.addEventListener('change', searchMedicines);

window.addEventListener('load', function () {
    renderMedicines(medicines);
});
