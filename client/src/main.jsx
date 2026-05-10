import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "react-phone-input-2/lib/style.css";
import { AuthProvider } from "@/context/AuthContext.jsx";
import { ThemeProvider } from "@/context/ThemeContext.jsx";
import App from "./App.jsx";
import "@/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3800,
            style: {
              background: "#ffffff",
              color: "#1a1a2e",
              border: "1px solid #e5e7eb",
            },
            success: {
              iconTheme: { primary: "#52b788", secondary: "#ffffff" },
            },
            error: {
              iconTheme: { primary: "#e76f51", secondary: "#ffffff" },
            },
          }}
        />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
