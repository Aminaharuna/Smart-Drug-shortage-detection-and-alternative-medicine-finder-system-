// Reports for pharmacy owners
(function () {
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

  async function render() {
    const section = document.getElementById('reportSection');
    if (!section) return;

    const token = localStorage.getItem('authToken');
    const currentRole = localStorage.getItem('currentUserRole');

    if (!token || currentRole !== 'pharmacy_owner') {
      section.innerHTML = '<p>Access denied. Only pharmacy owners can view this report.</p>';
      return;
    }

    try {
      section.innerHTML = '<p>Loading report...</p>';

      const response = await apiFetch('/users/medicines_report/', {
        headers: {
          'Authorization': `Token ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to load medicine report');
      }

      const data = await response.json();
      const medicines = data.medicines || [];

      if (!medicines.length) {
        section.innerHTML = '<p>No medicines found in your pharmacies.</p>';
        return;
      }

      // Group medicines by pharmacy
      const medicinesByPharmacy = {};
      medicines.forEach(med => {
        const pharmacyName = med.pharmacy__name;
        if (!medicinesByPharmacy[pharmacyName]) {
          medicinesByPharmacy[pharmacyName] = [];
        }
        medicinesByPharmacy[pharmacyName].push(med);
      });

      // Build report HTML
      let reportHTML = '<div class="report-content">';

      Object.entries(medicinesByPharmacy).forEach(([pharmacyName, meds]) => {
        reportHTML += `
          <div class="pharmacy-section">
            <h3>${pharmacyName}</h3>
            <table class="medicines-table">
              <thead>
                <tr>
                  <th>Medicine Name</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Quality</th>
                </tr>
              </thead>
              <tbody>
                ${meds.map(med => `
                  <tr>
                    <td>${med.name}</td>
                    <td>${med.description}</td>
                    <td>TSh ${Number(med.price).toFixed(2)}</td>
                    <td>${med.quantity}</td>
                    <td><span class="quality-badge quality-${med.quality}">${med.quality.charAt(0).toUpperCase() + med.quality.slice(1)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      });

      reportHTML += '</div>';
      section.innerHTML = reportHTML;

    } catch (error) {
      console.error('Report error:', error);
      section.innerHTML = '<p>Unable to load report. Make sure the backend is running.</p>';
    }
  }

  window.addEventListener('load', render);
})();
