const alternativeMedicines = [
    {
        name: 'Ginger Tea',
        type: 'Digestive',
        disease: 'Heartburn',
        benefit: 'Reduces nausea and aids digestion',
        dosage: '2 cups daily',
        description: 'Natural anti-inflammatory and stomach soothing tea made from ginger root.'
    },
    {
        name: 'Aloe Vera Gel',
        type: 'Skin Care',
        disease: 'Skin Irritation',
        benefit: 'Soothes burns and hydrates skin',
        dosage: 'Apply topically as needed',
        description: 'Cool gel from aloe vera leaves for skin irritation and minor burns.'
    },
    {
        name: 'Turmeric Milk',
        type: 'Immune Support',
        disease: 'Low Immunity',
        benefit: 'Supports immunity and reduces inflammation',
        dosage: '1 glass nightly',
        description: 'Warm milk with turmeric, honey, and spices to help the immune system.'
    },
    {
        name: 'Peppermint Oil',
        type: 'Headache Relief',
        disease: 'Pain',
        benefit: 'Relieves headache and improves digestion',
        dosage: 'Inhale or apply topically',
        description: 'Aromatic oil used for headaches, stomach discomfort, and stress relief.'
    },
    {
        name: 'Honey and Lemon',
        type: 'Immune Support',
        disease: 'Fever',
        benefit: 'Soothes throat and boosts immunity',
        dosage: '1 spoon in warm water',
        description: 'Traditional remedy for colds, cough, and fever relief.'
    },
    {
        name: 'Garlic Extract',
        type: 'Immune Support',
        disease: 'Bacterial Infection',
        benefit: 'Natural antimicrobial and immune support',
        dosage: '1-2 capsules daily',
        description: 'Powerful natural antibiotic properties to fight infections.'
    }
];

const altSearchInput = document.getElementById('altSearchInput');
const altTypeFilter = document.getElementById('altTypeFilter');
const altSearchBtn = document.getElementById('altSearchBtn');
const altResultCount = document.getElementById('altResultCount');
const altResultsGrid = document.getElementById('altResultsGrid');

// Get disease from URL parameter
function getDiseaseFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('disease');
}

function renderAlternativeMedicines(list) {
    altResultsGrid.innerHTML = '';
    if (!list.length) {
        altResultCount.textContent = 'No alternatives found.';
        altResultsGrid.innerHTML = '<div class="no-results">No matching alternative medicines were found. Try a different keyword or type.</div>';
        return;
    }

    altResultCount.textContent = `${list.length} alternative medicine${list.length > 1 ? 's' : ''} found`;

    list.forEach(item => {
        const card = document.createElement('div');
        card.className = 'alt-card';
        card.innerHTML = `
            <span class="badge">${item.type}</span>
            <h3>${item.name}</h3>
            <p><strong>Benefit:</strong> ${item.benefit}</p>
            <p><strong>Dosage:</strong> ${item.dosage}</p>
            <p>${item.description}</p>
        `;
        altResultsGrid.appendChild(card);
    });
}

function filterAlternativeMedicines() {
    const keyword = altSearchInput.value.trim().toLowerCase();
    const type = altTypeFilter.value;
    const diseaseFromURL = getDiseaseFromURL();

    const filtered = alternativeMedicines.filter(item => {
        const matchesKeyword = !keyword ||
            item.name.toLowerCase().includes(keyword) ||
            item.benefit.toLowerCase().includes(keyword) ||
            item.disease.toLowerCase().includes(keyword) ||
            item.description.toLowerCase().includes(keyword);
        const matchesType = !type || item.type === type;
        const matchesDisease = !diseaseFromURL || item.disease === diseaseFromURL;
        return matchesKeyword && matchesType && matchesDisease;
    });

    renderAlternativeMedicines(filtered);
}

altSearchBtn.addEventListener('click', filterAlternativeMedicines);
altSearchInput.addEventListener('keyup', event => {
    if (event.key === 'Enter') {
        filterAlternativeMedicines();
    }
});
altTypeFilter.addEventListener('change', filterAlternativeMedicines);

window.addEventListener('load', () => {
    const diseaseFromURL = getDiseaseFromURL();
    if (diseaseFromURL) {
        altSearchInput.value = diseaseFromURL;
        altResultCount.textContent = `Showing alternatives for: ${diseaseFromURL}`;
    }
    filterAlternativeMedicines();
});
