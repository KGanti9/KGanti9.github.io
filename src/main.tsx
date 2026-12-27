import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter, MemoryRouter } from "react-router";
import "./styles/tokens.css"; import "./styles/site.css"; import "./styles/pages.css";
import { App } from "./App";
import { PREVIEW } from "./utils";
const el = document.getElementById("root")!, Router = PREVIEW ? MemoryRouter : BrowserRouter;
const app = <StrictMode><Router><App /></Router></StrictMode>;
if (el.firstElementChild && !document.documentElement.dataset.fallback) hydrateRoot(el, app); else { el.textContent = ""; createRoot(el).render(app); }
