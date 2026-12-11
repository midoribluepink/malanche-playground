import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// Punto de entrada que monta la aplicación y aplica los estilos globales.
// StrictMode puede repetir el ciclo de los efectos en desarrollo para detectar
// efectos que necesitan limpieza.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
