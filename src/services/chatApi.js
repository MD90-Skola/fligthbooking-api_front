// src/services/chatApi.js (eller var du har den)
const API_BASE = import.meta.env.VITE_API_BASE || "";

// Normalisera svaret så fronten alltid får { reply: string }
function normalizeReply(data, rawText) {
    if (typeof data === "string") return { reply: data };
    if (data && typeof data.reply === "string") return { reply: data.reply };
    if (rawText) return { reply: rawText };
    return { reply: "" };
}

export async function ask(message, { signal, useGet = true, timeoutMs = 15000 } = {}) {
    if (!message || !message.trim()) return { reply: "" };

    // Timeout (och stöd för eventuell extern AbortSignal)
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(new DOMException("Timeout", "AbortError")), timeoutMs);
    const combined = signal
        ? new AbortController()
        : ac;

    // Om extern signal finns: abortera båda när någon avbryts
    if (signal) {
        const ac2 = combined;
        const onAbort = () => ac2.abort(signal.reason || new DOMException("Aborted", "AbortError"));
        signal.addEventListener("abort", onAbort, { once: true });
        // chain both: if ac aborts, it’s fine; we mainly care about external
    }

    try {
        let res;
        if (useGet) {
            const url = `${API_BASE}/api/ai/chat?q=${encodeURIComponent(message)}`;
            res = await fetch(url, { signal: combined.signal });
        } else {
            const url = `${API_BASE}/api/ai/chat`;
            res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message }),
                signal: combined.signal,
            });
        }

        if (!res.ok) {
            // Försök plocka text för bättre felmeddelande
            const errText = await res.text().catch(() => "");
            throw new Error(`Chat request failed: ${res.status} ${res.statusText} ${errText}`);
        }

        const ct = res.headers.get("content-type") || "";
        if (ct.includes("application/json")) {
            const json = await res.json();
            return normalizeReply(json);
        } else {
            const text = await res.text();
            return normalizeReply(null, text);
        }
    } catch (err) {
        if (err?.name === "AbortError") {
            return { reply: "⏳ Förfrågan avbröts (timeout)." };
        }
        // Logga gärna mer i konsolen, men returnera ett snällt fel till UI
        console.error("chatApi.ask error:", err);
        return { reply: "❌ Kunde inte nå AI just nu." };
    } finally {
        clearTimeout(timer);
    }
}
