import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Set title
document.title = "FinLend Pro | Digital Lending Platform";

// Add Google Fonts
const fontLink = document.createElement("link");
fontLink.href = "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Roboto+Mono:wght@400;500&display=swap";
fontLink.rel = "stylesheet";
document.head.appendChild(fontLink);

// Add Material Icons
const materialIconsLink = document.createElement("link");
materialIconsLink.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
materialIconsLink.rel = "stylesheet";
document.head.appendChild(materialIconsLink);

// Set theme color
const themeColorMeta = document.createElement("meta");
themeColorMeta.name = "theme-color";
themeColorMeta.content = "#1E4D8C";
document.head.appendChild(themeColorMeta);

// Set application description
const descriptionMeta = document.createElement("meta");
descriptionMeta.name = "description";
descriptionMeta.content = "A secure, scalable, and RBI-compliant digital lending platform for warehouse receipt financing";
document.head.appendChild(descriptionMeta);

createRoot(document.getElementById("root")!).render(<App />);
