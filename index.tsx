
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ConvexProvider, ConvexReactClient } from "convex/react";

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Initialize Convex Client
// Graceful fallback if env var is missing during initial setup
const convexUrl = import.meta.env.VITE_CONVEX_URL || "https://mock-convex-url.convex.cloud";
const convex = new ConvexReactClient(convexUrl);

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ConvexProvider client={convex}>
      <App />
    </ConvexProvider>
  </React.StrictMode>
);
