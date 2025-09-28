const API_BASE = import.meta.env.VITE_API_BASE || "";

export async function ask(message) {
    // välj GET eller POST beroende på din backend – här visar jag båda
    // GET-exempel (om du har /api/ai/chat?q=...):
    const useGet = true;

    if (useGet) {
        const res = await fetch(`${API_BASE}/api/ai/chat?q=${encodeURIComponent(message)}`);
        if (!res.ok) throw new Error(`Chat GET failed: ${res.status}`);
        // backend kan svara text eller json – hantera båda
        const contentType = res.headers.get("content-type") || "";
        return contentType.includes("application/json") ? res.json() : { reply: await res.text() };
    }

    // POST-exempel (om du har /api/ai/chat som tar {message})
    const res = await fetch(`${API_BASE}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error(`Chat POST failed: ${res.status}`);
    return res.json(); // förvänta { reply: "..." }
}
