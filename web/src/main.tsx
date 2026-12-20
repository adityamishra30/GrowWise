import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { initOptionalAnalytics } from "./lib/analytics";
import "./index.css";

initOptionalAnalytics();

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
