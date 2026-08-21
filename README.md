# PTSC M&C Cost Management Suite

Local React/TypeScript prototype for EPC/EPCI/EPCIC cost estimation, benchmarking, scenario analysis, project cost control and management reporting.

## Run locally

```powershell
pnpm install
pnpm dev
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

## Excel → PM Reporting Center

The Reports module includes one governed Excel input template with seven normalized sheets:

`WBS_SCHEDULE`, `COST_EVM`, `DELIVERABLE_WORKFLOW`, `STATUS_HISTORY`, `RESOURCE`, `RISK_REGISTER`, and `MILESTONE_HISTORY`.

Use **Excel template** to download it, update the blue input cells without renaming sheets or headers, then use **Import & refresh**. The browser validates the schema locally and refreshes the company portfolio plus all nine Project Controls reports; no workbook data is uploaded to a server in this prototype.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Administrator | `admin` | `admin123` |
| Cost Estimator | `estimator` | `estimate123` |
| Project Cost Controller | `controller` | `control123` |
| Project Planner | `planner` | `plan123` |

## Verification

```powershell
pnpm test
pnpm build
```

The app stores its prototype state in browser `localStorage`. Authentication and permissions are local demonstrations and are not production security controls. All seeded commercial/project information is synthetic.
