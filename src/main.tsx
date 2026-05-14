import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./app.tsx";

const root = document.getElementById("root");

if (root === null) {
  throw new Error("Root element is required.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
