import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { ClassroomProvider } from "./classroom";
import { ThemeProvider } from "./theme";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <ClassroomProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ClassroomProvider>
    </ThemeProvider>
  </StrictMode>,
);
