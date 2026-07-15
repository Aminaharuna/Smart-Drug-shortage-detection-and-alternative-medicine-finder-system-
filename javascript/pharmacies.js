const pharmacies = [
    {
        name: 'Zanzibar Pharmacy',
        address: '12 Mombasa Rd, Dar es Salaam',
        phone: '+255 22 123 4567',
        status: 'Open',
        hours: '8am - 10pm',
        distance: '1.2 km',
        services: 'Prescription, Delivery, Consultation',
        description: 'Fully stocked pharmacy with fast delivery and professional service.'
    },
    {
        name: 'Al Rahma Pharmacy',
        address: '34 Kariakoo St, Dar es Salaam',
        phone: '+255 22 765 4321',
        status: 'Closed',
        hours: '9am - 9pm',
        distance: '2.5 km',
        services: 'Prescription, Herbal Remedies',
        description: 'Trusted local pharmacy offering herbal and prescription medicines.'
    },
    {
        name: 'Serene Pharmacy',
        address: '15 Ocean Ave, Dar es Salaam',
        phone: '+255 22 998 8776',
        status: 'Open',
        hours: '7am - 11pm',
        distance: '3.1 km',
        services: '24h Service, Delivery, Vaccination',
        description: 'Open late with 24-hour assistance and fast medicines delivery.'
    },
    {
        name: 'HopeCare Pharmacy',
        address: '8 Mbuyuni Rd, Dar es Salaam',
        phone: '+255 22 445 7766',
        status: 'Open',
        hours: '8am - 8pm',
        distance: '4.0 km',
        services: 'Prescription, Health Clinic',
        description: 'Community pharmacy with friendly staff and health support services.'
    }
];

const pharmacySearchInput = document.getElementById('pharmacySearchInput');
const pharmacyStatusFilter = document.getElementById('pharmacyStatusFilter');
const pharmacySearchBtn = document.getElementById('pharmacySearchBtn');
const pharmacyResultCount = document.getElementById('pharmacyResultCount');
const pharmacyGrid = document.getElementById('pharmacyGrid');

function renderPharmacies(list) {
    pharmacyGrid.innerHTML = '';

    if (!list.length) {
        pharmacyResultCount.textContent = 'No pharmacies found.';
        pharmacyGrid.innerHTML = '<div class="no-results">No pharmacies matched your search. Try another keyword or status.</div>';
        return;
    }

    pharmacyResultCount.textContent = `${list.length} pharmacy${list.length > 1 ? 'ies' : 'y'} available`;

    list.forEach(pharmacy => {
        const card = document.createElement('div');
        card.className = 'pharmacy-card';
        card.innerHTML = `
            <div class="pharmacy-meta">
                <h3>${pharmacy.name}</h3>
                <span class="badge">${pharmacy.status}</span>
            </div>
            <p>${pharmacy.description}</p>
            <p><strong>Address:</strong> ${pharmacy.address}</p>
            <p><strong>Hours:</strong> ${pharmacy.hours}</p>
            <p><strong>Contact:</strong> ${pharmacy.phone}</p>
            <div class="pharmacy-meta">
                <span>${pharmacy.distance}</span>
                <span>${pharmacy.services}</span>
            </div>
        `;
        pharmacyGrid.appendChild(card);
    });
}

function searchPharmacies() {
    const keyword = pharmacySearchInput.value.trim().toLowerCase();
    const selectedStatus = pharmacyStatusFilter.value;

    const filtered = pharmacies.filter(pharmacy => {
        const matchesKeyword = !keyword ||
            pharmacy.name.toLowerCase().includes(keyword) ||
            pharmacy.address.toLowerCase().includes(keyword) ||
            pharmacy.services.toLowerCase().includes(keyword) ||
            pharmacy.description.toLowerCase().includes(keyword);

        const matchesStatus = !selectedStatus || pharmacy.status === selectedStatus;
        return matchesKeyword && matchesStatus;
    });

    renderPharmacies(filtered);
}

pharmacySearchBtn.addEventListener('click', searchPharmacies);
pharmacySearchInput.addEventListener('keyup', event => {
    if (event.key === 'Enter') {
        searchPharmacies();
    }
});
pharmacyStatusFilter.addEventListener('change', searchPharmacies);

window.addEventListener('load', () => {
    renderPharmacies(pharmacies);
});
