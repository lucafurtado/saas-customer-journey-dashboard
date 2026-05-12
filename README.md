# SaaS Customer Journey Dashboard

A modern front-end dashboard that simulates how a SaaS company can monitor customer health, recurring revenue, onboarding, churn risk, and renewal signals across the customer lifecycle.

This project was built as a portfolio case study for roles in **Customer Success, Revenue Operations, Growth Operations, Customer Experience, CRM Operations, and Digital Operations**.

## Business Context

SaaS teams need a clear operational view of their customer base. Without consolidated visibility into onboarding progress, account health, product engagement, support volume, NPS, churn risk, and renewal timing, teams can miss early risk signals and expansion opportunities.

This dashboard turns a structured customer dataset into an executive view that supports prioritization across Customer Success and RevOps workflows.

## What The Dashboard Shows

- Current monthly recurring revenue (MRR)
- Active customer accounts
- High-risk accounts requiring retention action
- Average NPS and customer sentiment
- Onboarding completion rate
- Average account health score
- MRR growth trend
- Churn risk distribution
- Onboarding progress by status
- Customer health segmentation
- Filterable customer portfolio table

## Business Questions Answered

- Which accounts require proactive retention work?
- How much recurring revenue is currently represented in the portfolio?
- Which customers are still not fully activated?
- How healthy is the customer base overall?
- Which lifecycle stages, plans, or segments may need operational attention?
- Where should CS, RevOps, or Growth teams focus next?

## SaaS And RevOps Positioning

The project reflects how modern SaaS teams connect customer signals with revenue outcomes:

- **Customer Success:** account health, onboarding status, churn risk, NPS, support activity.
- **Revenue Operations:** MRR visibility, renewal tracking, customer segmentation, risk prioritization.
- **Growth Operations:** lifecycle trends, activation progress, customer portfolio analysis.
- **CRM Operations:** structured account records, searchable/filterable views, executive reporting.

## Key Metrics

- **MRR:** recurring revenue currently represented by active accounts.
- **Churn Risk:** account-level risk classification used for retention prioritization.
- **NPS:** customer sentiment indicator.
- **Health Score:** composite signal for account quality and engagement.
- **Onboarding Status:** activation progress across new or early-stage customers.
- **Lifecycle Stage:** customer journey status from onboarding to renewal and expansion.

## Technologies Used

- HTML
- CSS
- JavaScript
- JSON
- SQL

The dashboard is intentionally lightweight. It uses vanilla JavaScript, local JSON data, CSS-based styling, and simple SVG/CSS charts without a front-end framework or external charting library.

## Project Structure

```text
SaaS Customer Journey Dashboard/
|-- index.html
|-- data/
|   `-- customers.json
|-- sql/
|   `-- customer_journey_queries.sql
|-- src/
|   |-- index.html
|   |-- styles.css
|   `-- app.js
`-- README.md
```

## How To Run Locally

Because the dashboard loads customer data from a JSON file, run it with a local static server.

Using Python:

```bash
cd "SaaS Customer Journey Dashboard"
python -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

You can also use the **Live Server** extension in VS Code.

## Portfolio Value

This project demonstrates the ability to combine business thinking with front-end execution. It shows how SaaS customer data can be translated into a clear operational dashboard for executive visibility, CS prioritization, and RevOps decision-making.

It is designed to communicate both technical implementation skills and commercial understanding of SaaS operations.
