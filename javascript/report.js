// Simple reports for owner's pharmacies
(function(){
  function getStoredUsers(){ return JSON.parse(localStorage.getItem('smartDrugUsers')||'[]'); }
  function getStoredPharmacies(){ return JSON.parse(localStorage.getItem('smartDrugPharmacies')||'[]'); }
  function getCurrentOwnerEmail(){ return localStorage.getItem('currentUserEmail')||''; }

  function render(){
    const users = getStoredUsers();
    const pharmacies = getStoredPharmacies();
    const ownerEmail = getCurrentOwnerEmail().toLowerCase();
    const ownerPh = pharmacies.filter(p=>p.ownerEmail && p.ownerEmail.toLowerCase()===ownerEmail);
    const ownerPhIds = ownerPh.map(p=>p.id);

    const pharmacists = users.filter(u=>u.role==='Pharmacist' && u.pharmacyIds && u.pharmacyIds.some(id=>ownerPhIds.includes(id)));
    const pending = users.filter(u=>u.role==='Pharmacist' && u.status==='Pending' && u.pharmacyIds && u.pharmacyIds.some(id=>ownerPhIds.includes(id)));

    const section = document.getElementById('reportSection');
    if(!section) return;
    section.innerHTML = `
      <div class="report-cards">
        <div class="card"><h3>My Pharmacies</h3><p>${ownerPh.length}</p></div>
        <div class="card"><h3>Active Pharmacists</h3><p>${pharmacists.length}</p></div>
        <div class="card"><h3>Pending Approvals</h3><p>${pending.length}</p></div>
      </div>
      <h4>Pharmacies</h4>
      <ul>${ownerPh.map(p=>`<li>${p.name} — ${p.status}</li>`).join('')}</ul>
    `;
  }

  window.addEventListener('load', render);
})();
