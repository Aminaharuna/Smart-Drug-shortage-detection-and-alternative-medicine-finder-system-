// Render pharmacies from API
const API_BASE_URL = "http://127.0.0.1:8000/api";

(function () {
  async function render() {
    try {
      const token = localStorage.getItem('authToken');
      const container = document.getElementById('pharmacyList');
      if (!container) return;

      if (!token) {
        container.innerHTML = '<p>Authentication required.</p>';
        return;
      }

      const response = await fetch(`${API_BASE_URL}/pharmacies/`, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        container.innerHTML = '<p>Error loading pharmacies.</p>';
        return;
      }

      const pharmacies = await response.json();

      if (!pharmacies.length) {
        container.innerHTML = '<p>No pharmacies found.</p>';
        return;
      }

      const ul = document.createElement('ul');
      pharmacies.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${p.name}</strong> — ${p.address || 'N/A'} | Owner: ${p.owner || 'N/A'}`;
        ul.appendChild(li);
      });
      container.innerHTML = '';
      container.appendChild(ul);
    } catch (error) {
      console.error('Error:', error);
      const container = document.getElementById('pharmacyList');
      if (container) container.innerHTML = '<p>Error loading pharmacies.</p>';
    }
  }

  window.addEventListener('load', render);
})();
