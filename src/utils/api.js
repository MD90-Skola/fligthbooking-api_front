// src/utils/api.js
const BASE = import.meta.env.VITE_API_BASE?.replace(/\/+$/, "") || "";

const get = async (url) => {
    const res = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
};

const post = async (url, body) => {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: body ? JSON.stringify(body) : null,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json().catch(() => ({}));
};

export async function getFlights({ destination = "", from = "", onlyAvailable = false } = {}) {
    const params = new URLSearchParams();
    if (destination) params.set("destination", destination);
    if (from) params.set("from", from);
    if (onlyAvailable) params.set("onlyAvailable", "true");
    // Backend tål /api/flights och kan ignorera okända params – ingen hårdkodning av endpoints
    return get(`${BASE}/api/flights${params.toString() ? `?${params}` : ""}`);
}

export async function bookFlight(flightId) {
    return post(`${BASE}/api/flights/${flightId}/book`);
}

export async function cancelFlight(flightId) {
    return post(`${BASE}/api/flights/${flightId}/cancel`);
}

export async function askBot(message) {
    // enklast via GET q=
    const q = new URLSearchParams({ q: message });
    return get(`${BASE}/api/ai/chat?${q}`);
}
