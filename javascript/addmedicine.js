const addMedicineBtn = document.getElementById('addMedicineBtn');
const medicineForm = document.getElementById('medicineForm');
const alertBox = document.getElementById('alertBox');

function submitMedicine(event) {
    event.preventDefault();

    const formData = new FormData(medicineForm);
    const medicineName = formData.get('medicineName')?.toString().trim();
    const category = formData.get('category')?.toString().trim();
    const quantity = formData.get('quantity')?.toString().trim();
    const price = formData.get('price')?.toString().trim();

    if (!medicineName || !category || !quantity || !price) {
        alertBox.textContent = 'Please fill in all fields.';
        alertBox.style.display = 'block';
        alertBox.style.background = '#ffe3e3';
        alertBox.style.color = '#9f1e1e';
        return;
    }

    alertBox.textContent = `Medicine "${medicineName}" added successfully.`;
    alertBox.style.display = 'block';
    alertBox.style.background = '#e6f4ea';
    alertBox.style.color = '#20603d';
    medicineForm.reset();
}

addMedicineBtn.addEventListener('click', submitMedicine);
