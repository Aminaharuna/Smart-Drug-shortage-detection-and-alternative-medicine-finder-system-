// Pharmacist data - Fetch from API
const API_BASE_URL = "http://127.0.0.1:8000/api";

(function () {
  async function render() {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        console.log('No auth token');
        return;
      }

      const ownerEmail = localStorage.getItem('currentUserEmail') || '';
      const container = document.getElementById('pharmacistList');
      if (!container) return;

      // Fetch pharmacists from API
      const response = await fetch(`${API_BASE_URL}/users/?role=Pharmacists`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        container.innerHTML = '<p>Error loading pharmacists.</p>';
        return;
      }

      const pharmacists = await response.json();

      if (!pharmacists.length) {
        container.innerHTML = '<p>No pharmacists found.</p>';
        return;
      }

      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Phone</th></tr></thead>';
      const tbody = document.createElement('tbody');

      pharmacists.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${u.username || 'N/A'}</td>
          <td>${u.email}</td>
          <td>Active</td>
          <td>${u.phone || 'N/A'}</td>
        `;
        tbody.appendChild(tr);
      });

      table.appendChild(tbody);
      container.innerHTML = '';
      container.appendChild(table);
    } catch (error) {
      console.error('Error rendering pharmacists:', error);
      const container = document.getElementById('pharmacistList');
      if (container) container.innerHTML = '<p>Error loading pharmacists.</p>';
    }
  }

  window.addEventListener('load', render);
})();
