// Sample reports data
let reports = [
    { date: '2026-06-20', type: 'User Activity', description: 'New user registered', user: 'Khadija Ali', amount: '' },
    { date: '2026-06-21', type: 'Medicine Stock', description: 'Paracetamol restocked', user: 'Admin', amount: '200' },
    { date: '2026-06-22', type: 'Orders', description: 'Order #1234 placed', user: 'Maryam Ibrahim', amount: '45.00' },
    { date: '2026-07-01', type: 'User Activity', description: 'Password reset', user: 'Latifa Abdul-mahir', amount: '' }
];

const startDate = document.getElementById('startDate');
const endDate = document.getElementById('endDate');
const typeFilter = document.getElementById('typeFilter');
const filterBtn = document.getElementById('filterBtn');
const resetBtn = document.getElementById('resetBtn');
const exportBtn = document.getElementById('exportCsv');
const tableBody = document.getElementById('reportTableBody');

function displayReports(list) {
    tableBody.innerHTML = '';
    if (!list.length) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:20px">No reports found.</td></tr>';
        return;
    }
    list.forEach(r => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${r.date}</td>
            <td>${r.type}</td>
            <td>${r.description}</td>
            <td>${r.user}</td>
            <td>${r.amount}</td>
        `;
        tableBody.appendChild(tr);
    });
}

function filterReports() {
    let filtered = reports.slice();
    if (startDate.value) {
        filtered = filtered.filter(r => r.date >= startDate.value);
    }
    if (endDate.value) {
        filtered = filtered.filter(r => r.date <= endDate.value);
    }
    if (typeFilter.value) {
        filtered = filtered.filter(r => r.type === typeFilter.value);
    }
    displayReports(filtered);
}

function resetFilters() {
    startDate.value = '';
    endDate.value = '';
    typeFilter.value = '';
    displayReports(reports);
}

function exportCSV() {
    const rows = [ ['Date','Type','Description','User','Amount'] ];
    // use currently displayed rows
    const trs = tableBody.querySelectorAll('tr');
    trs.forEach(tr => {
        const cols = Array.from(tr.querySelectorAll('td')).map(td => td.textContent.trim());
        if (cols.length) rows.push(cols);
    });
    const csv = rows.map(r => r.map(c => '"' + c.replace(/"/g,'""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reports.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

filterBtn.addEventListener('click', filterReports);
resetBtn.addEventListener('click', resetFilters);
exportBtn.addEventListener('click', exportCSV);

window.addEventListener('load', function(){ displayReports(reports); });
