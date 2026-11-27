<%@ Page Language="C#" AutoEventWireup="true" CodeFile="DiabetesDashboard.aspx.cs" Inherits="DiabetesDashboard" MasterPageFile="~/Site.Master" %>

<asp:Content ID="HeadContent" ContentPlaceHolderID="HeadContent" Runat="server">
    <!-- Dashboard CSS -->
    <style>
        body { background-color: #F5F7FA; font-family: 'Source Sans Pro', Helvetica, Arial, sans-serif; }
        .filter-bar { padding: 1rem; background-color: #FFFFFF; box-shadow: 0 2px 6px rgba(0,0,0,0.08); margin-bottom: 1rem; border-radius: 0.4rem; display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .filter-bar select, .filter-bar input { padding: 0.4rem 0.6rem; border: 1px solid #CED4DA; border-radius: 0.3rem; }
        .filter-bar button { padding: 0.4rem 1rem; background-color: #0066CC; color: #FFF; border: none; border-radius: 0.3rem; cursor: pointer; }
        .kpi-row { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem; }
        .kpi-card { background-color: #FFF; flex: 1 1 150px; padding: 1rem; border-radius: 0.4rem; box-shadow: 0 2px 6px rgba(0,0,0,0.08); text-align: center; }
        .kpi-value { font-size: 1.8rem; font-weight: 600; color: #212529; }
        .kpi-label { font-size: 0.9rem; color: #495057; }
        .section { background-color: #FFF; padding: 1rem; margin-bottom: 1rem; border-radius: 0.4rem; box-shadow: 0 2px 6px rgba(0,0,0,0.08); }
        .section h3 { margin-top: 0; color: #0066CC; }
        .chart-container { position: relative; height: 300px; margin-top: 1rem; }
    </style>
    <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
</asp:Content>

<asp:Content ID="MainContent" ContentPlaceHolderID="MainContent" Runat="server">
    <!-- Global Filters -->
    <div class="filter-bar" id="filterBar">
        <select id="ddlHospital"><option value="0">All Hospitals</option><option value="1">Saint Mary Hospital</option><option value="2">River Valley Medical Center</option><option value="3">Sunrise Healthcare</option></select>
        <input type="date" id="txtStartDate" />
        <input type="date" id="txtEndDate" />
        <select id="ddlDiabetesType"><option value="">All Types</option><option>Type 1</option><option>Type 2</option><option>Gestational</option></select>
        <select id="ddlGender"><option value="">All Genders</option><option>Male</option><option>Female</option></select>
        <input type="text" id="txtDoctor" placeholder="Doctor name" />
        <button type="button" onclick="applyFilters()">Apply Filter</button>
        <button type="button" onclick="resetFilters()">Reset Filter</button>
    </div>

    <!-- KPI Row -->
    <div class="kpi-row" id="kpiRow"></div>

    <!-- Patient Overview Section (example – other sections follow the same pattern) -->
    <div class="section" id="sectionPatient">
        <h3>Patient Overview</h3>
        <div class="chart-container"><canvas id="chartPatientHospital"></canvas></div>
        <div class="chart-container"><canvas id="chartGender"></canvas></div>
        <div class="chart-container"><canvas id="chartDiabetesType"></canvas></div>
        <div class="chart-container"><canvas id="chartAgeGroup"></canvas></div>
        <div class="chart-container"><canvas id="chartMonthlyRegistrations"></canvas></div>
    </div>

    <!-- Placeholder for further sections (Clinical, Pharmacy, Financial, etc.) -->
</asp:Content>

<script type="text/javascript">
    // Generic AJAX wrapper for PageMethods
    function callServer(method, params, onSuccess) {
        $.ajax({
            type: "POST",
            url: "DiabetesDashboard.aspx/" + method,
            data: JSON.stringify(params),
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            success: function (resp) { onSuccess(resp.d); },
            error: function (xhr, status, err) { console.error(method, status, err); }
        });
    }

    function renderKPIs(kpis) {
        const container = document.getElementById('kpiRow');
        container.innerHTML = '';
        for (const [label, value] of Object.entries(kpis)) {
            const card = document.createElement('div');
            card.className = 'kpi-card';
            const val = document.createElement('div');
            val.className = 'kpi-value';
            val.textContent = value;
            const lbl = document.createElement('div');
            lbl.className = 'kpi-label';
            lbl.textContent = label;
            card.appendChild(val);
            card.appendChild(lbl);
            container.appendChild(card);
        }
    }

    function renderChart(id, type, labels, data, opts) {
        const ctx = document.getElementById(id).getContext('2d');
        new Chart(ctx, {
            type: type,
            data: {
                labels: labels,
                datasets: [{
                    label: opts.datasetLabel || '',
                    data: data,
                    backgroundColor: opts.bgColors || 'rgba(0,102,204,0.5)',
                    borderColor: opts.borderColor || '#0066CC',
                    borderWidth: 1,
                    fill: opts.fill || false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' }, tooltip: { mode: 'nearest' } },
                scales: opts.scales || {}
            }
        });
    }

    function loadDashboard() {
        const p = {
            hospitalId: parseInt(document.getElementById('ddlHospital').value),
            startDate: document.getElementById('txtStartDate').value,
            endDate: document.getElementById('txtEndDate').value,
            diabetesType: document.getElementById('ddlDiabetesType').value,
            gender: document.getElementById('ddlGender').value,
            doctor: document.getElementById('txtDoctor').value
        };
        callServer('GetDashboardData', p, function (json) {
            const d = JSON.parse(json);
            renderKPIs(d.PatientOverviewKPIs);
            renderChart('chartPatientHospital', 'bar', d.PatientByHospital.labels, d.PatientByHospital.data, { datasetLabel: 'Patients', bgColors: 'rgba(0,102,204,0.6)' });
            renderChart('chartGender', 'doughnut', d.GenderDistribution.labels, d.GenderDistribution.data, {});
            renderChart('chartDiabetesType', 'pie', d.DiabetesTypeDistribution.labels, d.DiabetesTypeDistribution.data, {});
            renderChart('chartAgeGroup', 'bar', d.AgeGroupDistribution.labels, d.AgeGroupDistribution.data, { scales: { y: { beginAtZero: true } } });
            renderChart('chartMonthlyRegistrations', 'line', d.MonthlyRegistrations.labels, d.MonthlyRegistrations.data, { fill: false, borderColor: '#2E7D32' });
        });
    }

    function applyFilters() { loadDashboard(); }
    function resetFilters() {
        document.getElementById('ddlHospital').value = '0';
        document.getElementById('txtStartDate').value = '';
        document.getElementById('txtEndDate').value = '';
        document.getElementById('ddlDiabetesType').value = '';
        document.getElementById('ddlGender').value = '';
        document.getElementById('txtDoctor').value = '';
        loadDashboard();
    }

    // Initial load when page is ready
    $(function () { loadDashboard(); });
</script>
