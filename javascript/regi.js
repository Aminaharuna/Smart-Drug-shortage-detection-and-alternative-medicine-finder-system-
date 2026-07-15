/* ==================================
   MULTI-PHARMACY REGISTRATION
================================== */

const registerForm = document.getElementById("registerForm");
const roleSelect = document.getElementById("role");
const ownerFields = document.getElementById("ownerFields");
const pharmacistFields = document.getElementById("pharmacistFields");
const pharmacyCheckboxes = document.getElementById("pharmacyCheckboxes");

function getStoredPharmacies() {
    const stored = localStorage.getItem("smartDrugPharmacies");
    if (stored) {
        return JSON.parse(stored);
    }

    const defaultPharmacies = [
        { id: 1, name: "Zanzibar Pharmacy", location: "Stone Town", contact: "+255 712345678", email: "zanzibar.pharmacy@example.com", status: "Active", ownerEmail: "" },
        { id: 2, name: "Island Health Pharmacy", location: "Mlandege", contact: "+255 713456789", email: "island.health@example.com", status: "Active", ownerEmail: "" },
        { id: 3, name: "Ocean Care Pharmacy", location: "Forodhani", contact: "+255 714567890", email: "ocean.care@example.com", status: "Active", ownerEmail: "" }
    ];

    localStorage.setItem("smartDrugPharmacies", JSON.stringify(defaultPharmacies));
    return defaultPharmacies;
}

function getStoredUsers() {
    const stored = localStorage.getItem("smartDrugUsers");
    if (stored) {
        return JSON.parse(stored);
    }

    const defaultUsers = [
        { id: 1, firstName: "Khadija", lastName: "Ali", email: "khadijaali@gmail.com", phone: "+255 712345678", gender: "Female", role: "Patient", password: "khadija123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 2, firstName: "Maryam", lastName: "Ibrahim", email: "maryamibrahim@gmail.com", phone: "+255 713456789", gender: "Female", role: "Pharmacist", password: "maryam123", status: "Active", approved: true, pharmacyIds: [1, 2] },
        { id: 3, firstName: "Ahmed", lastName: "Hassan", email: "ahmedhassan@gmail.com", phone: "+255 714567890", gender: "Male", role: "Delivery Person", password: "ahmed123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 4, firstName: "Latifa", lastName: "Abdul", email: "latifaabdul@gmail.com", phone: "+255 715678901", gender: "Female", role: "Patient", password: "latifa123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 5, firstName: "Admin", lastName: "User", email: "admin@example.com", phone: "+255 700000000", gender: "Male", role: "Admin", password: "admin123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 6, firstName: "Salma", lastName: "Ali", email: "salma.owner@example.com", phone: "+255 722222222", gender: "Female", role: "Pharmacy Owner", password: "owner123", status: "Active", approved: true, pharmacyIds: [1] }
    ];

    localStorage.setItem("smartDrugUsers", JSON.stringify(defaultUsers));
    return defaultUsers;
}

function saveUsers(users) {
    localStorage.setItem("smartDrugUsers", JSON.stringify(users));
}

function savePharmacies(pharmacies) {
    localStorage.setItem("smartDrugPharmacies", JSON.stringify(pharmacies));
}

function toggleRoleFields() {
    if (!roleSelect) {
        return;
    }

    const selectedRole = roleSelect.value;
    const showOwnerFields = selectedRole === "Pharmacy Owner";
    const showPharmacistFields = selectedRole === "Pharmacist";

    if (ownerFields) ownerFields.style.display = showOwnerFields ? "block" : "none";
    if (pharmacistFields) pharmacistFields.style.display = showPharmacistFields ? "block" : "none";

    if (showPharmacistFields) {
        renderPharmacyOptions();
    }
}

function renderPharmacyOptions() {
    if (!pharmacyCheckboxes) {
        return;
    }

    const pharmacies = getStoredPharmacies();
    pharmacyCheckboxes.innerHTML = "";

    if (!pharmacies.length) {
        pharmacyCheckboxes.innerHTML = "<p>No pharmacies are available yet.</p>";
        return;
    }

    pharmacies.forEach((pharmacy) => {
        const option = document.createElement("label");
        option.style.display = "block";
        option.style.marginBottom = "8px";
        option.innerHTML = `<input type="checkbox" name="pharmacySelection" value="${pharmacy.id}"> ${pharmacy.name}`;
        pharmacyCheckboxes.appendChild(option);
    });
}

if (registerForm) {
    toggleRoleFields();

    if (roleSelect) {
        roleSelect.addEventListener("change", toggleRoleFields);
    }

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const firstName = document.getElementById("first_name").value.trim();
        const lastName = document.getElementById("last_name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const gender = document.getElementById("gender").value;
        const role = roleSelect ? roleSelect.value : "Patient";
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm_password").value;

        if (!firstName || !lastName || !email || !phone || !gender || !role || !password || !confirmPassword) {
            alert("Please fill in all required fields.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Password does not match. Please try again.");
            return;
        }

        const users = getStoredUsers();
        const existingUser = users.find((user) => user.email.toLowerCase() === email.toLowerCase());
        if (existingUser) {
            alert("An account with this email already exists.");
            return;
        }

        let newUser = {
            id: users.length ? Math.max(...users.map((user) => user.id)) + 1 : 1,
            firstName,
            lastName,
            email,
            phone,
            gender,
            role,
            password,
            status: "Active",
            approved: true,
            pharmacyIds: []
        };

        if (role === "Pharmacy Owner") {
            const pharmacyNames = document.getElementById("pharmacyNames").value
                .split(/[\n,]+/)
                .map((name) => name.trim())
                .filter(Boolean);
            const location = document.getElementById("pharmacyLocation").value.trim();
            const contact = document.getElementById("pharmacyContact").value.trim();
            const pharmacyEmail = document.getElementById("pharmacyEmail").value.trim();

            if (!pharmacyNames.length) {
                alert("Please enter at least one pharmacy name.");
                return;
            }

            const pharmacies = getStoredPharmacies();
            const ownerPharmacies = pharmacyNames.map((name, index) => ({
                id: pharmacies.length ? Math.max(...pharmacies.map((pharmacy) => pharmacy.id)) + index + 1 : index + 1,
                name,
                location: location || "Not yet set",
                contact: contact || "+255 700000000",
                email: pharmacyEmail || `${name.toLowerCase().replace(/\s+/g, "")}@example.com`,
                status: "Active",
                ownerEmail: email
            }));

            pharmacies.push(...ownerPharmacies);
            savePharmacies(pharmacies);
            newUser.pharmacyIds = ownerPharmacies.map((pharmacy) => pharmacy.id);
            newUser.status = "Active";
            newUser.approved = true;
        }

        if (role === "Pharmacist") {
            const selectedPharmacyIds = Array.from(document.querySelectorAll('input[name="pharmacySelection"]:checked')).map((checkbox) => Number(checkbox.value));
            if (!selectedPharmacyIds.length) {
                alert("Please choose at least one pharmacy to work with.");
                return;
            }
            newUser.pharmacyIds = selectedPharmacyIds;
            newUser.status = "Pending";
            newUser.approved = false;
        }

        users.push(newUser);
        saveUsers(users);

        localStorage.setItem("currentUserName", `${firstName} ${lastName}`);
        localStorage.setItem("currentUserRole", role);
        localStorage.setItem("currentUserEmail", email);

        alert("Registration submitted successfully!");
        window.location.href = "login.html";
    });
}