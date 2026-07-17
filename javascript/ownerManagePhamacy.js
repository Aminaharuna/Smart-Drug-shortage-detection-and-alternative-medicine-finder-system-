const logoInput = document.getElementById("logoInput");
const logoPreview = document.getElementById("logoPreview");
const pharmacyForm = document.getElementById("pharmacyForm");
const ownerPharmaciesList = document.getElementById("ownerPharmaciesList");
const pendingPharmacistsList = document.getElementById("pendingPharmacistsList");

function getStoredUsers() {
    const stored = localStorage.getItem("smartDrugUsers");
    return stored ? JSON.parse(stored) : [];
}

function getStoredPharmacies() {
    const stored = localStorage.getItem("smartDrugPharmacies");
    return stored ? JSON.parse(stored) : [];
}

function saveUsers(users) {
    localStorage.setItem("smartDrugUsers", JSON.stringify(users));
}

function savePharmacies(pharmacies) {
    localStorage.setItem("smartDrugPharmacies", JSON.stringify(pharmacies));
}

function getCurrentOwner() {
    const currentEmail = localStorage.getItem("currentUserEmail");
    const users = getStoredUsers();
    return users.find((user) => user.email.toLowerCase() === currentEmail?.toLowerCase() && user.role === "Pharmacy Owner") || users.find((user) => user.role === "Pharmacy Owner");
}

function renderOwnerPharmacies(owner) {
    const pharmacies = getStoredPharmacies().filter((pharmacy) => pharmacy.ownerEmail && pharmacy.ownerEmail.toLowerCase() === owner?.email?.toLowerCase());

    ownerPharmaciesList.innerHTML = "";
    if (!pharmacies.length) {
        ownerPharmaciesList.innerHTML = "<p>No pharmacies registered yet.</p>";
        return;
    }

    const list = document.createElement("ul");
    pharmacies.forEach((pharmacy) => {
        const item = document.createElement("li");
        item.innerHTML = `<strong>${pharmacy.name}</strong> — ${pharmacy.location} | ${pharmacy.contact}`;
        list.appendChild(item);
    });
    ownerPharmaciesList.appendChild(list);
}

async function renderPendingPharmacists(owner) {
    const token = localStorage.getItem("authToken");
    pendingPharmacistsList.innerHTML = "<p>Loading pending requests...</p>";

    if (!token) {
        pendingPharmacistsList.innerHTML = "<p>Please log in as a pharmacy owner.</p>";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/pending_pharmacists/`, {
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load pending pharmacists");
        }

        const pending = await response.json();
        pendingPharmacistsList.innerHTML = "";

        if (!pending.length) {
            pendingPharmacistsList.innerHTML = "<p>No pharmacist requests are waiting for approval.</p>";
            return;
        }

        const list = document.createElement("ul");
        pending.forEach((user) => {
            const item = document.createElement("li");
            item.innerHTML = `<strong>${user.first_name || user.username || user.email}</strong> (${user.email})<br>Assigned pharmacies: ${user.assigned_pharmacy_ids?.join(", ") || "None"}<br><button type="button" onclick="approvePharmacist(${user.id})">Approve</button> <button type="button" onclick="rejectPharmacist(${user.id})">Reject</button>`;
            list.appendChild(item);
        });

        pendingPharmacistsList.appendChild(list);
    } catch (error) {
        pendingPharmacistsList.innerHTML = "<p>Unable to load pending pharmacists.</p>";
    }
}

async function approvePharmacist(userId) {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/approve_pharmacist/`, {
            method: "POST",
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Approval failed");
        }

        await renderPendingPharmacists(getCurrentOwner());
        alert("Pharmacist approved successfully.");
    } catch (error) {
        alert("Unable to approve pharmacist.");
    }
}

async function rejectPharmacist(userId) {
    const token = localStorage.getItem("authToken");
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/users/${userId}/reject_pharmacist/`, {
            method: "POST",
            headers: {
                "Authorization": `Token ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Rejection failed");
        }

        await renderPendingPharmacists(getCurrentOwner());
        alert("Pharmacist rejected successfully.");
    } catch (error) {
        alert("Unable to reject pharmacist.");
    }
}

if (logoInput) {
    logoInput.addEventListener("change", function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function (e) {
                logoPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

if (pharmacyForm) {
    pharmacyForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const owner = getCurrentOwner();
        if (!owner) {
            alert("Please log in as a pharmacy owner to manage pharmacies.");
            return;
        }

        const pharmacies = getStoredPharmacies();
        const ownedPharmacy = pharmacies.find((pharmacy) => pharmacy.ownerEmail && pharmacy.ownerEmail.toLowerCase() === owner.email.toLowerCase());
        if (!ownedPharmacy) {
            alert("No pharmacy profile is linked to this owner yet.");
            return;
        }

        ownedPharmacy.name = document.getElementById("pharmacyName").value.trim() || ownedPharmacy.name;
        ownedPharmacy.contact = document.getElementById("pharmacyPhone").value.trim() || ownedPharmacy.contact;
        ownedPharmacy.location = document.getElementById("pharmacyLocation").value.trim() || ownedPharmacy.location;
        ownedPharmacy.email = document.getElementById("ownerEmail").value.trim() || ownedPharmacy.email;
        savePharmacies(pharmacies);
        renderOwnerPharmacies(owner);
        alert("Pharmacy information updated successfully!");
    });
}

window.addEventListener("load", function () {
    const owner = getCurrentOwner();
    if (!owner) {
        ownerPharmaciesList.innerHTML = "<p>No pharmacy owner is currently logged in.</p>";
        pendingPharmacistsList.innerHTML = "<p>No pending requests.</p>";
        return;
    }

    document.getElementById("ownerName").value = `${owner.firstName} ${owner.lastName}`;
    document.getElementById("ownerEmail").value = owner.email;
    renderOwnerPharmacies(owner);
    renderPendingPharmacists(owner);
});