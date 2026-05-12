const tableBody = document.querySelector("#customer-table");
const resultCount = document.querySelector("#result-count");
const planFilter = document.querySelector("#plan-filter");
const riskFilter = document.querySelector("#risk-filter");
const stageFilter = document.querySelector("#stage-filter");
const mrrGrowthChart = document.querySelector("#mrr-growth-chart");
const mrrGrowthLabel = document.querySelector("#mrr-growth-label");
const churnRiskChart = document.querySelector("#churn-risk-chart");
const onboardingChart = document.querySelector("#onboarding-chart");
const healthChart = document.querySelector("#health-chart");

const formatCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const formatCompactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1
});

const displayLabels = {
  onboarding_status: {
    Completed: "Completed",
    "In Progress": "In Progress",
    Pending: "Not Started"
  },
  churn_risk: {
    Low: "Low",
    Medium: "Medium",
    High: "High"
  },
  lifecycle_stage: {
    Onboarding: "Onboarding",
    Adoption: "Adoption",
    Expansion: "Expansion",
    Renewal: "Renewal"
  }
};

let customers = [];

async function loadCustomers() {
  const response = await fetch("../data/customers.json");

  if (!response.ok) {
    throw new Error("Customer data request failed");
  }

  customers = await response.json();

  populateFilters(customers);
  updateDashboard(customers);
  renderCharts(customers);
  renderCustomers(customers);
}

function populateFilters(customerData) {
  addOptions(planFilter, uniqueValues(customerData, "plan"));
  addOptions(riskFilter, uniqueValues(customerData, "churn_risk"));
  addOptions(stageFilter, uniqueValues(customerData, "lifecycle_stage"));
}

function uniqueValues(customerData, key) {
  return [...new Set(customerData.map((customer) => customer[key]))].sort();
}

function addOptions(selectElement, values) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = displayValue(selectElement.dataset.field, value);
    selectElement.appendChild(option);
  });
}

function updateDashboard(customerData) {
  const totalMrr = sum(customerData, "mrr");
  const activeCustomers = customerData.length;
  const highRiskCustomers = customerData.filter((customer) => customer.churn_risk === "High").length;
  const averageNps = average(customerData, "nps_score");
  const averageHealth = average(customerData, "health_score");
  const completedOnboarding = percentage(
    customerData.filter((customer) => customer.onboarding_status === "Completed").length,
    activeCustomers
  );

  document.querySelector("#total-mrr").textContent = formatCurrency.format(totalMrr);
  document.querySelector("#active-customers").textContent = activeCustomers;
  document.querySelector("#high-risk").textContent = highRiskCustomers;
  document.querySelector("#average-nps").textContent = averageNps.toFixed(1);
  document.querySelector("#onboarding-completed").textContent = `${completedOnboarding}%`;
  document.querySelector("#average-health").textContent = averageHealth.toFixed(0);
}

function sum(customerData, key) {
  return customerData.reduce((total, customer) => total + customer[key], 0);
}

function average(customerData, key) {
  return sum(customerData, key) / customerData.length;
}

function percentage(value, total) {
  if (!total) {
    return 0;
  }

  return Math.round((value / total) * 100);
}

function renderCharts(customerData) {
  renderMrrGrowthChart(customerData);
  renderChurnRiskChart(customerData);
  renderOnboardingChart(customerData);
  renderHealthChart(customerData);
}

function renderMrrGrowthChart(customerData) {
  const currentMrr = sum(customerData, "mrr");
  const monthlyMrr = [0.78, 0.82, 0.87, 0.91, 0.96, 1].map((factor) => Math.round(currentMrr * factor));
  const labels = lastSixMonthLabels();
  const latestMrr = monthlyMrr[monthlyMrr.length - 1];
  const growthRate = percentage(latestMrr - monthlyMrr[0], monthlyMrr[0]);
  const maxValue = Math.max(...monthlyMrr);
  const minValue = Math.min(...monthlyMrr);
  const width = 640;
  const height = 220;
  const padding = 28;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const points = monthlyMrr.map((value, index) => {
    const x = padding + (chartWidth / (monthlyMrr.length - 1)) * index;
    const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue || 1)) * chartHeight;
    return { x, y, value, label: labels[index] };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const lastPoint = points[points.length - 1];
  const areaPath = `${linePath} L ${lastPoint.x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  mrrGrowthLabel.textContent = `${growthRate}% growth`;
  mrrGrowthChart.innerHTML = `
    <svg class="line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="MRR growth over six months">
      <path class="chart-grid-line" d="M ${padding} ${padding} H ${width - padding}" />
      <path class="chart-grid-line" d="M ${padding} ${height / 2} H ${width - padding}" />
      <path class="chart-grid-line" d="M ${padding} ${height - padding} H ${width - padding}" />
      <path class="chart-area" d="${areaPath}" />
      <path class="chart-line" d="${linePath}" />
      ${points
        .map(
          (point) => `
            <g>
              <circle class="chart-point" cx="${point.x}" cy="${point.y}" r="4" />
              <text class="chart-axis-label" x="${point.x}" y="${height - 8}" text-anchor="middle">${point.label}</text>
            </g>
          `
        )
        .join("")}
      <text class="chart-value-label" x="${padding}" y="18">${formatCompactCurrency.format(maxValue)}</text>
      <text class="chart-value-label" x="${padding}" y="${height - padding - 8}">${formatCompactCurrency.format(minValue)}</text>
    </svg>
  `;
}

function lastSixMonthLabels() {
  const formatter = new Intl.DateTimeFormat("en-US", { month: "short" });
  const today = new Date();

  return Array.from({ length: 6 }, (_, index) => {
    const month = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    return formatter.format(month);
  });
}

function renderChurnRiskChart(customerData) {
  const riskCounts = countBy(customerData, "churn_risk");
  const total = customerData.length;
  const low = percentage(riskCounts.Low || 0, total);
  const medium = percentage(riskCounts.Medium || 0, total);
  const high = percentage(riskCounts.High || 0, total);

  churnRiskChart.innerHTML = `
    <div class="donut-chart" style="--low: ${low}; --medium: ${medium}; --high: ${high}">
      <div>
        <strong>${riskCounts.High || 0}</strong>
        <span>High Risk</span>
      </div>
    </div>
    ${chartLegend([
      ["Low", riskCounts.Low || 0, "success"],
      ["Medium", riskCounts.Medium || 0, "warning"],
      ["High", riskCounts.High || 0, "danger"]
    ])}
  `;
}

function renderOnboardingChart(customerData) {
  const statusCounts = countBy(customerData, "onboarding_status");
  const total = customerData.length;
  const completed = percentage(statusCounts.Completed || 0, total);
  const inProgress = percentage(statusCounts["In Progress"] || 0, total);
  const notStarted = percentage(statusCounts.Pending || 0, total);

  onboardingChart.innerHTML = `
    <div class="progress-summary">
      <strong>${completed}%</strong>
      <span>completed onboarding</span>
    </div>
    <div class="stacked-bar" aria-label="Onboarding progress distribution">
      <span class="segment success" style="width: ${completed}%"></span>
      <span class="segment warning" style="width: ${inProgress}%"></span>
      <span class="segment danger" style="width: ${notStarted}%"></span>
    </div>
    ${chartLegend([
      ["Completed", statusCounts.Completed || 0, "success"],
      ["In Progress", statusCounts["In Progress"] || 0, "warning"],
      ["Not Started", statusCounts.Pending || 0, "danger"]
    ])}
  `;
}

function renderHealthChart(customerData) {
  const segments = [
    ["Healthy", customerData.filter((customer) => customer.health_score >= 80).length, "success"],
    [
      "Watchlist",
      customerData.filter((customer) => customer.health_score >= 60 && customer.health_score < 80).length,
      "warning"
    ],
    ["Critical", customerData.filter((customer) => customer.health_score < 60).length, "danger"]
  ];
  const maxCount = Math.max(...segments.map((segment) => segment[1]), 1);

  healthChart.innerHTML = `
    <div class="bar-chart" aria-label="Customer health segmentation">
      ${segments
        .map(
          ([label, count, tone]) => `
            <div class="bar-row">
              <span>${label}</span>
              <div class="bar-track">
                <span class="bar-fill ${tone}" style="width: ${(count / maxCount) * 100}%"></span>
              </div>
              <strong>${count}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function chartLegend(items) {
  return `
    <div class="chart-legend">
      ${items
        .map(
          ([label, value, tone]) => `
            <span><i class="${tone}"></i><em>${label}</em><strong>${value}</strong></span>
          `
        )
        .join("")}
    </div>
  `;
}

function countBy(customerData, key) {
  return customerData.reduce((counts, customer) => {
    counts[customer[key]] = (counts[customer[key]] || 0) + 1;
    return counts;
  }, {});
}

function applyFilters() {
  const selectedPlan = planFilter.value;
  const selectedRisk = riskFilter.value;
  const selectedStage = stageFilter.value;

  const filteredCustomers = customers.filter((customer) => {
    const matchesPlan = selectedPlan === "All" || customer.plan === selectedPlan;
    const matchesRisk = selectedRisk === "All" || customer.churn_risk === selectedRisk;
    const matchesStage = selectedStage === "All" || customer.lifecycle_stage === selectedStage;

    return matchesPlan && matchesRisk && matchesStage;
  });

  renderCustomers(filteredCustomers);
}

function renderCustomers(customerData) {
  tableBody.innerHTML = "";
  resultCount.textContent = `${customerData.length} account${customerData.length === 1 ? "" : "s"} displayed`;

  customerData.forEach((customer) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <div class="company">
          <strong>${customer.company_name}</strong>
          <span>${customer.id}</span>
        </div>
      </td>
      <td>${customer.segment}</td>
      <td>${customer.plan}</td>
      <td class="metric">${formatCurrency.format(customer.mrr)}</td>
      <td>${displayValue("lifecycle_stage", customer.lifecycle_stage)}</td>
      <td>${statusPill(customer.onboarding_status, "onboarding_status")}</td>
      <td>${customer.nps_score}</td>
      <td class="metric">${customer.health_score}</td>
      <td>${customer.last_login_days} days</td>
      <td>${customer.support_tickets}</td>
      <td>${formatDate(customer.renewal_date)}</td>
      <td>${statusPill(customer.churn_risk, "churn_risk")}</td>
    `;

    tableBody.appendChild(row);
  });
}

function statusPill(value, field) {
  const className = value.toLowerCase().replace(/\s+/g, "-");
  return `<span class="pill ${className}">${displayValue(field, value)}</span>`;
}

function displayValue(field, value) {
  return displayLabels[field]?.[value] ?? value;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  }).format(new Date(dateString));
}

[planFilter, riskFilter, stageFilter].forEach((filter) => {
  filter.addEventListener("change", applyFilters);
});

loadCustomers().catch(() => {
  resultCount.textContent = "Unable to load customer data. Please run the project with a local server.";
});
