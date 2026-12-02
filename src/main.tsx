import React from "react"
import ReactDOM from "react-dom/client"

import "./index.css"
import "./modules/reports/reportPeople.css"
import "./modules/reports/reportsLayout.css"
import "./modules/cases/receiptWorkflow.css"
import "./styles/roleWork.css"
import "./styles/workflowFixes.css"

import App from "./App"

import "./styles/sample-theme.css"
import "./styles/workspace-polish.css"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
