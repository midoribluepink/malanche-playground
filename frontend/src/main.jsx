import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";

// BrowserRouter usa la URL del navegador para resolver las rutas de App.
// En desarrollo, StrictMode puede ejecutar los efectos un ciclo adicional para
// detectar problemas de limpieza.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
