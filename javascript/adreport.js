// Admin Reports - Data from API
const API_BASE_URL = "http://127.0.0.1:8000/api";

let reports = [];
let allActivities = [];

const startDate = document.getElementById('startDate');
const endDate = document.getElementById('endDate');
const typeFilter = document.getElementById('typeFilter');
const filterBtn = document.getElementById('filterBtn');
const resetBtn = document.getElementById('resetBtn');
const exportBtn = document.getElementById('exportCsv');
const tableBody = document.getElementById('reportTableBody');

// Check authentication
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('currentUserRole');
    if (!token || role !== 'admin') {
        alert('Access denied. Admin only.');
        window.location.href = '../html/login.html';
    }
}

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
            <td>${r.amount || ''}</td>
        `;
        tableBody.appendChild(tr);
    });
}

function filterReports() {
    let filtered = reports.slice();
    if (startDate.value) {
        filtered = filtered.filter(r => new Date(r.date) >= new Date(startDate.value));
    }
    if (endDate.value) {
        filtered = filtered.filter(r => new Date(r.date) <= new Date(endDate.value));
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
    const rows = [['Date', 'Type', 'Description', 'User', 'Amount']];
    const trs = tableBody.querySelectorAll('tr');
    trs.forEach(tr => {
        const cols = Array.from(tr.querySelectorAll('td')).map(td => td.textContent.trim());
        if (cols.length) rows.push(cols);
    });
    const csv = rows.map(r => r.map(c => '"' + c.replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'admin_reports.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

async function loadReports() {
    try {
        const token = localStorage.getItem('authToken');
        if (!token) {
            console.log('No authentication token. Reports will be empty.');
            displayReports([]);
            return;
        }

        // Fetch user activities (new endpoint)
        const activitiesRes = await fetch(`${API_BASE_URL}/users/user_activities/`, {
            headers: { 'Authorization': `Token ${token}` }
        });

        let activities = [];
        if (activitiesRes.ok) {
            activities = await activitiesRes.json();
        }

        // Transform activities into report format
        reports = [];

        activities.forEach(activity => {
            const timestamp = new Date(activity.timestamp);
            reports.push({
                date: timestamp.toISOString().split('T')[0],
                type: 'User Activity',
                description: `${activity.action}: ${activity.description || ''}`,
                user: activity.user_email,
                amount: ''
            });
        });

        // Sort by date (newest first)
        reports.sort((a, b) => new Date(b.date) - new Date(a.date));

        displayReports(reports);
    } catch (error) {
        console.error('Error loading reports:', error);
        displayReports([]);
    }
}

filterBtn.addEventListener('click', filterReports);
resetBtn.addEventListener('click', resetFilters);
exportBtn.addEventListener('click', exportCSV);

window.addEventListener('load', function () {
    checkAuth();
    loadReports();
});
