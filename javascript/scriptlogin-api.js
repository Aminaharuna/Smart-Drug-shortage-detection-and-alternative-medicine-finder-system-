/* ================= API-BASED EMAIL/USERNAME LOGIN ================= */

const API_BASE_URL_CANDIDATES = [
    `${window.location.protocol}//${window.location.hostname}:8000/api`,
    "http://localhost:8000/api",
    "http://127.0.0.1:8000/api"
].filter((value, index, values) => values.indexOf(value) === index);

async function apiFetch(path, options = {}) {
    let lastError = null;

    for (const baseUrl of API_BASE_URL_CANDIDATES) {
        try {
            const response = await fetch(`${baseUrl}${path}`, options);
            if (response.ok || response.status >= 400) {
                return response;
            }
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError || new Error("Unable to reach the API server.");
}

const loginForm = document.getElementById("loginForm");

function clearLoginInputs() {
    const loginInput = document.getElementById("login") || document.getElementById("email");
    const passwordInput = document.getElementById("password");

    if (loginForm) {
        loginForm.reset();
    }

    if (loginInput) loginInput.value = "";
    if (passwordInput) passwordInput.value = "";
}

async function storePharmacistPharmacyContext(userData) {
    const assignedPharmacyIds = Array.isArray(userData.assigned_pharmacy_ids)
        ? userData.assigned_pharmacy_ids.map((id) => Number(id)).filter(Boolean)
        : [];

    if (!assignedPharmacyIds.length) {
        localStorage.removeItem("currentUserPharmacyIds");
        localStorage.removeItem("currentUserPharmacyNames");
        localStorage.removeItem("currentUserPharmacyId");
        localStorage.removeItem("currentUserPharmacyName");
        return;
    }

    localStorage.setItem("currentUserPharmacyIds", JSON.stringify(assignedPharmacyIds));

    try {
        const response = await apiFetch('/pharmacies/');
        const pharmaciesData = await response.json();
        const pharmacies = Array.isArray(pharmaciesData) ? pharmaciesData : (pharmaciesData.results || []);
        const matchedPharmacies = pharmacies.filter((pharmacy) => assignedPharmacyIds.includes(Number(pharmacy.id)));
        const names = matchedPharmacies.map((pharmacy) => pharmacy.name);

        if (names.length) {
            localStorage.setItem("currentUserPharmacyNames", JSON.stringify(names));
            localStorage.setItem("currentUserPharmacyId", String(assignedPharmacyIds[0]));
            localStorage.setItem("currentUserPharmacyName", names[0]);
        } else {
            localStorage.setItem("currentUserPharmacyName", "Your Pharmacy");
        }
    } catch (error) {
        localStorage.setItem("currentUserPharmacyName", "Your Pharmacy");
    }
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

    const loginInput = document.getElementById("login") || document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const roleInput = document.getElementById("role");

    if (loginInput) {
        loginInput.setAttribute("autocomplete", "off");
        loginInput.setAttribute("data-lpignore", "true");
        loginInput.setAttribute("data-bwignore", "true");
    }

    if (passwordInput) {
        passwordInput.setAttribute("autocomplete", "off");
        passwordInput.setAttribute("data-lpignore", "true");
        passwordInput.setAttribute("data-bwignore", "true");
        passwordInput.setAttribute("type", "text");
        passwordInput.style.setProperty("-webkit-text-security", "disc");
        passwordInput.style.setProperty("-moz-text-security", "disc");
    }

    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const loginValue = loginInput.value.trim();
        const password = passwordInput.value.trim();

        if (loginValue === "" || password === "") {
            alert("Please enter your email/username and password.");
            clearLoginInputs();
            return;
        }

        try {
            // Show loading state
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Logging in...";
            submitBtn.disabled = true;

            // Prepare login payload - accept both email and username
            const loginPayload = {
                password: password
            };

            // Check if input is email or username
            if (loginValue.includes('@')) {
                loginPayload.email = loginValue;
            } else {
                loginPayload.username = loginValue;
            }

            // Call login API
            const response = await apiFetch('/users/login/', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(loginPayload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.password ? data.password[0] : "Invalid email or password");
            }

            // Clear inputs and save auth token
            clearLoginInputs();

            // Store user data and token
            localStorage.setItem("authToken", data.token);
            localStorage.setItem("currentUserName", `${data.user.first_name || data.user.username} ${data.user.last_name || ""}`.trim() || data.user.email);
            localStorage.setItem("currentUserRole", data.user.role);
            localStorage.setItem("currentUserEmail", data.user.email);
            localStorage.setItem("currentUserId", data.user.id);

            if (data.user.role === "pharmacist") {
                await storePharmacistPharmacyContext(data.user);
            }

            // Redirect based on role
            const roleRedirects = {
                "patient": "userDashboard.html",
                "pharmacist": "phamacisistDashboard.html",
                "delivery_person": "deliveryDashboard.html",
                "pharmacy_owner": "ownerManagePhamacy.html",
                "admin": "adminDashboard.html"
            };

            const redirectUrl = roleRedirects[data.user.role] || "userDashboard.html";
            window.location.href = redirectUrl;

        } catch (error) {
            console.error("Login error:", error);
            const isNetworkError = error instanceof TypeError || error.message === "Failed to fetch";
            const message = isNetworkError
                ? "Cannot reach the login API. Start Django with `python manage.py runserver` from the smart_api folder, then try again."
                : "Login failed: " + error.message;

            alert(message);
            clearLoginInputs();

            // Restore button
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            submitBtn.textContent = "Login";
            submitBtn.disabled = false;
        }
    });
}

/* ================= REGISTRATION HANDLER ================= */

const registrationForm = document.getElementById("registrationForm");
const regRole = document.getElementById("regRole");
const ownerRegistrationFields = document.getElementById("ownerRegistrationFields");
const pharmacistRegistrationFields = document.getElementById("pharmacistRegistrationFields");
const pharmacySelectionOptions = document.getElementById("pharmacySelectionOptions");

async function loadPharmaciesForSelection() {
    if (!pharmacySelectionOptions) {
        return;
    }

    try {
        pharmacySelectionOptions.innerHTML = "<p>Loading pharmacies...</p>";
        const response = await apiFetch('/pharmacies/');
        const pharmaciesData = await response.json();
        const list = Array.isArray(pharmaciesData) ? pharmaciesData : (pharmaciesData.results || []);

        if (!list.length) {
            pharmacySelectionOptions.innerHTML = "<p>No pharmacies available yet.</p>";
            return;
        }

        pharmacySelectionOptions.innerHTML = list.map((pharmacy) => `
            <label style="display:block; margin-bottom:10px; padding:8px; border:1px solid #ddd; border-radius:4px; cursor:pointer;">
                <input type="checkbox" name="selected_pharmacy_ids" value="${pharmacy.id}"> <strong>${pharmacy.name}</strong><br>
                <span style="font-size:12px; color:#666; margin-left:20px;">${pharmacy.address || pharmacy.location || 'Address not specified'}</span>
            </label>
        `).join('');
    } catch (error) {
        console.error("Error loading pharmacies:", error);
        pharmacySelectionOptions.innerHTML = "<p style='color:red;'>Unable to load pharmacies. Please make sure the backend server is running.</p>";
    }
}

function toggleRegistrationFields() {
    const role = regRole?.value || "patient";
    const showOwner = role === "pharmacy_owner";
    const showPharmacist = role === "pharmacist";

    if (ownerRegistrationFields) {
        ownerRegistrationFields.style.display = showOwner ? "block" : "none";
    }
    if (pharmacistRegistrationFields) {
        pharmacistRegistrationFields.style.display = showPharmacist ? "block" : "none";
    }

    if (showPharmacist) {
        loadPharmaciesForSelection();
    }
}

if (regRole) {
    regRole.addEventListener("change", toggleRegistrationFields);
}

if (registrationForm) {
    toggleRegistrationFields();

    registrationForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("regEmail")?.value.trim();
        const username = document.getElementById("regUsername")?.value.trim();
        const password = document.getElementById("regPassword")?.value.trim();
        const password2 = document.getElementById("regConfirmPassword")?.value.trim();
        const phone = document.getElementById("regPhone")?.value.trim();
        const role = document.getElementById("regRole")?.value || "patient";
        const pharmacyName = document.getElementById("regPharmacyName")?.value.trim();
        const pharmacyAddress = document.getElementById("regPharmacyAddress")?.value.trim();
        const pharmacyContact = document.getElementById("regPharmacyContact")?.value.trim();
        const pharmacyEmail = document.getElementById("regPharmacyEmail")?.value.trim();
        const selectedPharmacyIds = Array.from(document.querySelectorAll('input[name="selected_pharmacy_ids"]:checked')).map((checkbox) => Number(checkbox.value));

        if (!email || !username || !password || !password2) {
            alert("Please fill in all required fields");
            return;
        }

        if (password !== password2) {
            alert("Passwords do not match");
            return;
        }

        if (role === "pharmacy_owner" && !pharmacyName) {
            alert("Please enter the pharmacy name for your pharmacy owner account.");
            return;
        }

        if (role === "pharmacist" && !selectedPharmacyIds.length) {
            alert("Please choose at least one pharmacy to work with.");
            return;
        }

        try {
            const submitBtn = registrationForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = "Registering...";
            submitBtn.disabled = true;

            const response = await apiFetch('/users/register/', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email,
                    username: username,
                    password: password,
                    password2: password2,
                    phone: phone,
                    role: role,
                    pharmacy_name: pharmacyName || "",
                    pharmacy_address: pharmacyAddress || "",
                    pharmacy_contact: pharmacyContact || "",
                    pharmacy_email: pharmacyEmail || "",
                    selected_pharmacy_ids: selectedPharmacyIds
                })
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMsg = Object.values(data).flat().join(", ");
                throw new Error(errorMsg);
            }

            alert("Registration successful! Redirecting to login...");

            // Clear all form fields explicitly
            if (registrationForm) {
                registrationForm.reset();
                // Clear individual fields to ensure they're empty
                document.getElementById("regEmail").value = "";
                document.getElementById("regUsername").value = "";
                document.getElementById("regPhone").value = "";
                document.getElementById("regRole").value = "patient";
                document.getElementById("regPassword").value = "";
                document.getElementById("regConfirmPassword").value = "";
                document.getElementById("regPharmacyName").value = "";
                document.getElementById("regPharmacyAddress").value = "";
                document.getElementById("regPharmacyContact").value = "";
                document.getElementById("regPharmacyEmail").value = "";

                // Clear pharmacy selection checkboxes
                document.querySelectorAll('input[name="selected_pharmacy_ids"]').forEach(checkbox => {
                    checkbox.checked = false;
                });
            }

            // Redirect to login page after a brief delay
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1000);

        } catch (error) {
            console.error("Registration error:", error);
            alert("Registration failed: " + error.message);

            const submitBtn = registrationForm.querySelector('button[type="submit"]');
            submitBtn.textContent = "Register";
            submitBtn.disabled = false;
        }
    });
}

/* ================= LOGOUT HANDLER ================= */

function logout() {
    const token = localStorage.getItem("authToken");

    if (token) {
        apiFetch('/users/logout/', {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Token ${token}`
            }
        }).catch(err => console.error("Logout error:", err));
    }

    // Clear all stored data
    localStorage.removeItem("authToken");
    localStorage.removeItem("currentUserName");
    localStorage.removeItem("currentUserRole");
    localStorage.removeItem("currentUserEmail");
    localStorage.removeItem("currentUserId");
    localStorage.removeItem("currentUserPharmacyIds");
    localStorage.removeItem("currentUserPharmacyNames");
    localStorage.removeItem("currentUserPharmacyId");
    localStorage.removeItem("currentUserPharmacyName");

    // Redirect to login
    window.location.href = "login.html";
}

// Make logout available globally
window.logout = logout;
