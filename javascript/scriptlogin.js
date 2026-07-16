/* ================= LOGIN ================= */

function getStoredUsers() {
    const stored = localStorage.getItem("smartDrugUsers");
    if (stored) {
        return JSON.parse(stored);
    }

    return [
        { id: 1, firstName: "Khadija", lastName: "Ali", email: "khadijaali@gmail.com", phone: "+255 712345678", gender: "Female", role: "Patient", password: "khadija123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 2, firstName: "Maryam", lastName: "Ibrahim", email: "maryamibrahim@gmail.com", phone: "+255 713456789", gender: "Female", role: "Pharmacist", password: "maryam123", status: "Active", approved: true, pharmacyIds: [1, 2] },
        { id: 3, firstName: "Ahmed", lastName: "Hassan", email: "ahmedhassan@gmail.com", phone: "+255 714567890", gender: "Male", role: "Delivery Person", password: "ahmed123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 4, firstName: "Latifa", lastName: "Abdul", email: "latifaabdul@gmail.com", phone: "+255 715678901", gender: "Female", role: "Patient", password: "latifa123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 5, firstName: "Admin", lastName: "User", email: "admin@example.com", phone: "+255 700000000", gender: "Male", role: "Admin", password: "admin123", status: "Active", approved: true, pharmacyIds: [] },
        { id: 6, firstName: "Salma", lastName: "Ali", email: "salma.owner@example.com", phone: "+255 722222222", gender: "Female", role: "Pharmacy Owner", password: "owner123", status: "Active", approved: true, pharmacyIds: [1] }
    ];
}

function getStoredPharmacies() {
    const stored = localStorage.getItem("smartDrugPharmacies");
    if (stored) {
        return JSON.parse(stored);
    }

    return [
        { id: 1, name: "Zanzibar Pharmacy", location: "Stone Town", contact: "+255 712345678", email: "zanzibar.pharmacy@example.com", status: "Active", ownerEmail: "" },
        { id: 2, name: "Island Health Pharmacy", location: "Mlandege", contact: "+255 713456789", email: "island.health@example.com", status: "Active", ownerEmail: "" },
        { id: 3, name: "Ocean Care Pharmacy", location: "Forodhani", contact: "+255 714567890", email: "ocean.care@example.com", status: "Active", ownerEmail: "" }
    ];
}

function getPharmacyNamesFromIds(pharmacyIds) {
    const pharmacyList = getStoredPharmacies();
    const ids = Array.isArray(pharmacyIds) ? pharmacyIds.map(id => Number(id)).filter(Boolean) : [];

    return ids.map(id => {
        const pharmacy = pharmacyList.find(item => Number(item.id) === id);
        return pharmacy ? pharmacy.name : `Pharmacy ${id}`;
    });
}

const users = getStoredUsers();
const loginForm = document.getElementById("loginForm");

function clearLoginInputs() {
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    if (loginForm) {
        loginForm.reset();
    }

    if (emailInput) emailInput.value = "";
    if (passwordInput) passwordInput.value = "";
}

window.addEventListener("DOMContentLoaded", () => {
    clearLoginInputs();
    setTimeout(clearLoginInputs, 100);
});

window.addEventListener("pageshow", () => {
    clearLoginInputs();
});

if (loginForm) {
    loginForm.setAttribute("autocomplete", "off");
    loginForm.setAttribute("novalidate", "true");

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    if (emailInput) {
        emailInput.setAttribute("autocomplete", "off");
        emailInput.setAttribute("data-lpignore", "true");
        emailInput.setAttribute("data-bwignore", "true");
    }

    if (passwordInput) {
        passwordInput.setAttribute("autocomplete", "off");
        passwordInput.setAttribute("data-lpignore", "true");
        passwordInput.setAttribute("data-bwignore", "true");
        passwordInput.setAttribute("type", "text");
        passwordInput.style.setProperty("-webkit-text-security", "disc");
        passwordInput.style.setProperty("-moz-text-security", "disc");
    }

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (email === "" || password === "") {
            alert("Please enter your email and password.");
            clearLoginInputs();
            return;
        }

        const matchedUser = users.find(user =>
            user.email.toLowerCase() === email.toLowerCase() && user.password === password
        );

        if (!matchedUser) {
            alert("Invalid email or password. Please try again.");
            clearLoginInputs();
            return;
        }

        clearLoginInputs();

        localStorage.setItem("currentUserName", `${matchedUser.firstName || matchedUser.name || matchedUser.email.split("@")[0]} ${matchedUser.lastName || ""}`.trim());
        localStorage.setItem("currentUserRole", matchedUser.role);
        localStorage.setItem("currentUserEmail", matchedUser.email);

        const pharmacyIds = Array.isArray(matchedUser.pharmacyIds) ? matchedUser.pharmacyIds : [];
        const pharmacyNames = getPharmacyNamesFromIds(pharmacyIds);
        localStorage.setItem("currentUserPharmacyIds", JSON.stringify(pharmacyIds));
        localStorage.setItem("currentUserPharmacyNames", JSON.stringify(pharmacyNames));
        localStorage.setItem("currentUserPharmacyId", pharmacyIds[0] ? String(pharmacyIds[0]) : "");
        localStorage.setItem("currentUserPharmacyName", pharmacyNames[0] || "Your Pharmacy");

        if (matchedUser.role === "Patient") {
            window.location.href = "userDashboard.html";
        } else if (matchedUser.role === "Pharmacist") {
            window.location.href = "phamacisistDashboard.html";
        } else if (matchedUser.role === "Delivery Person") {
            window.location.href = "deliveryDashboard.html";
        } else if (matchedUser.role === "Pharmacy Owner") {
            window.location.href = "ownerManagePhamacy.html";
        } else if (matchedUser.role === "Admin") {
            window.location.href = "adminDashboard.html";
        } else {
            alert(`Logged in as ${matchedUser.role}, but no dashboard is configured for this role.`);
        }
    });
}
