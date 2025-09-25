import axios from "axios";

export const api = axios.create({
    baseURL: "/api", // Vite-proxy -> http://localhost:8080
    headers: { "Content-Type": "application/json" },
});

export const getFlights = () => api.get("/flights");
export const askBot = (q) => api.get("/ai/chat", { params: { q } });
