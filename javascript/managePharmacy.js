// Render pharmacies owned by current owner or all pharmacies
(function(){
  function getStoredPharmacies(){
    return JSON.parse(localStorage.getItem('smartDrugPharmacies')||'[]');
  }

  function getCurrentOwnerEmail(){
    return localStorage.getItem('currentUserEmail')||'';
  }

  function render(){
    const list = getStoredPharmacies();
    const ownerEmail = getCurrentOwnerEmail().toLowerCase();
    const ownerList = list.filter(p=>p.ownerEmail && p.ownerEmail.toLowerCase()===ownerEmail);
    const container = document.getElementById('pharmacyList');
    if(!container) return;
    if(!ownerList.length) container.innerHTML = '<p>No pharmacies found for this owner.</p>';
    else{
      const ul = document.createElement('ul');
      ownerList.forEach(p=>{
        const li = document.createElement('li');
        li.innerHTML = `<strong>${p.name}</strong> — ${p.location} | ${p.contact} | <span>${p.status}</span>`;
        ul.appendChild(li);
      });
      container.innerHTML=''; container.appendChild(ul);
    }
  }

  window.addEventListener('load', render);
})();
