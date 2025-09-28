const API_BASE = import.meta.env.VITE_API_BASE || "";

export async function getCheapest() {
    // om du har en dedikerad endpoint: /api/flights/cheapest
    const preferDedicated = true;

    if (preferDedicated) {
        const res = await fetch(`${API_BASE}/api/flights/cheapest`);
        if (!res.ok) throw new Error(`Cheapest failed: ${res.status}`);
        return res.json(); // -> ett flight-objekt
    }

    // fallback: sortera i backend via query (om du stödjer det)
    const res = await fetch(`${API_BASE}/api/flights?sort=priceAsc&limit=1`);
    if (!res.ok) throw new Error(`Cheapest (list) failed: ${res.status}`);
    const list = await res.json();
    return Array.isArray(list) ? list[0] : list; // ta första om lista
}
