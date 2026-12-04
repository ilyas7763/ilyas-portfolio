import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

let theme = "light";
try {
  theme = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
} catch {}
document.documentElement.dataset.theme = theme;

createRoot(document.getElementById("root")).render(<App />);
