// List pharmacists relevant to the current owner
(function(){
  function getStoredUsers(){
    return JSON.parse(localStorage.getItem('smartDrugUsers')||'[]');
  }
  function getStoredPharmacies(){
    return JSON.parse(localStorage.getItem('smartDrugPharmacies')||'[]');
  }
  function getCurrentOwnerEmail(){
    return localStorage.getItem('currentUserEmail')||'';
  }

  function render(){
    const users = getStoredUsers();
    const pharmacies = getStoredPharmacies();
    const ownerEmail = getCurrentOwnerEmail().toLowerCase();
    const ownerPhIds = pharmacies.filter(p=>p.ownerEmail && p.ownerEmail.toLowerCase()===ownerEmail).map(p=>p.id);
    const list = users.filter(u=>u.role==='Pharmacist' && u.pharmacyIds && u.pharmacyIds.some(id=>ownerPhIds.includes(id)));
    const container = document.getElementById('pharmacistList');
    if(!container) return;
    if(!list.length) container.innerHTML = '<p>No pharmacists assigned to your pharmacies.</p>';
    else{
      const table = document.createElement('table');
      table.innerHTML = '<thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Pharmacies</th></tr></thead>';
      const tbody = document.createElement('tbody');
      list.forEach(u=>{
        const tr = document.createElement('tr');
        const phNames = (u.pharmacyIds||[]).map(id=> (pharmacies.find(p=>p.id===id)||{}).name || id).join(', ');
        tr.innerHTML = `<td>${u.firstName} ${u.lastName}</td><td>${u.email}</td><td>${u.status}</td><td>${phNames}</td>`;
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      container.innerHTML=''; container.appendChild(table);
    }
  }

  window.addEventListener('load', render);
})();
