-- SaaS Customer Journey Dashboard
-- Basic SQL examples for portfolio demonstration.
-- Table assumed: customers

-- 1. Calculate total monthly recurring revenue.
SELECT
  SUM(mrr) AS total_mrr
FROM customers;

-- 2. List customers with high churn risk.
SELECT
  id,
  company_name,
  plan,
  lifecycle_stage,
  health_score,
  support_tickets,
  last_login_days,
  churn_risk
FROM customers
WHERE churn_risk = 'High'
ORDER BY health_score ASC;

-- 3. Calculate average NPS by plan.
SELECT
  plan,
  ROUND(AVG(nps_score), 2) AS average_nps
FROM customers
GROUP BY plan
ORDER BY average_nps DESC;

-- 4. Find customers with pending or incomplete onboarding.
SELECT
  id,
  company_name,
  plan,
  lifecycle_stage,
  onboarding_status,
  health_score
FROM customers
WHERE onboarding_status IN ('Pending', 'In Progress')
ORDER BY onboarding_status, health_score ASC;

-- 5. List customers close to renewal in the next 45 days.
SELECT
  id,
  company_name,
  plan,
  mrr,
  renewal_date,
  churn_risk,
  health_score
FROM customers
WHERE renewal_date <= CURRENT_DATE + INTERVAL '45 days'
ORDER BY renewal_date ASC;

