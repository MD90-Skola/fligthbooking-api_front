// src/api.js
import axios from "axios";

export const api = axios.create({
    baseURL: "/api",
    headers: { "Content-Type": "application/json" },
});

export const getFlights = () => api.get("/flights");
export const askBot = (q) => api.get("/ai/chat", { params: { q } });
