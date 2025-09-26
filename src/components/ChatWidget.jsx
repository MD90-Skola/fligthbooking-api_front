// src/components/ChatWidget.jsx
import { useEffect, useRef, useState } from "react";
import { askBot } from "../utils/api.js";
import "./../styles/ChatWidget.css";

function parseFlightsText(raw) {
    // Förväntat mönster: "Lediga flyg: - 1 | FL001 | London | avgång: ... | pris: 199.99 - 2 | FL0.."
    if (!raw?.toLowerCase().startsWith("lediga flyg")) return null;

    const after = raw.split(":").slice(1).join(":").trim(); // allt efter första kolon
    if (!after) return null;

    // splitta på " - " mellan poster, rensa tomma
    const parts = after.split(" - ").map(s => s.trim()).filter(Boolean);

    const items = [];
    for (const p of parts) {
        // varje del: "1 | FL001 | London | avgång: ... | pris: 199.99"
        const cells = p.split("|").map(s => s.trim());
        if (cells.length < 3) continue;

        // plocka ut
        const idxMaybe = cells[0];             // "1" (kan ignoreras)
        const code = cells[1];                 // "FL001"
        const city = cells[2];                 // "London"
        const departCell = cells.find(c => c.toLowerCase().startsWith("avgång"));
        const priceCell  = cells.find(c => c.toLowerCase().startsWith("pris"));

        const departure = departCell?.split(":").slice(1).join(":").trim() ?? "";
        // pris kan vara "pris: 199.99" eller "pris: 199,99"
        let price = priceCell ? priceCell.split(":").slice(1).join(":").trim() : "";
        if (price) {
            price = price.replace(",", "."); // enkel normalisering
        }

        items.push({ code, city, departure, price });
    }

    return items.length ? items : null;
}

export default function ChatWidget() {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [messages, setMessages] = useState([
        { role: "assistant", content: "Hej! Jag är Airlines-bot. Hur kan jag hjälpa till?" },
    ]);
    const inputRef = useRef(null);
    const panelRef = useRef(null);

    // Lyssna på "chatbot:say"
    useEffect(() => {
        const h = async (e) => {
            const text = String(e.detail ?? "").trim();
            if (!text) return;
            setOpen(true);
            await send(text);
        };
        window.addEventListener("chatbot:say", h);
        return () => window.removeEventListener("chatbot:say", h);
    }, []);

    useEffect(() => {
        panelRef.current?.scrollTo({ top: 1e9, behavior: "smooth" });
    }, [messages, open]);

    const send = async (text) => {
        if (!text) return;
        setMessages((m) => [...m, { role: "user", content: text }]);
        setBusy(true);
        try {
            const res = await askBot(text);
            const reply =
                typeof res === "string"
                    ? res
                    : res?.reply || res?.message || "Jag kunde inte tolka svaret.";
            setMessages((m) => [...m, { role: "assistant", content: reply }]);
        } catch {
            setMessages((m) => [...m, { role: "assistant", content: "Jag fick inget svar från servern." }]);
        } finally {
            setBusy(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const v = inputRef.current.value.trim();
        inputRef.current.value = "";
        await send(v);
    };

    const renderMessage = (m, i) => {
        // Om botten skickar "Lediga flyg …" => rendera snygg lista
        const flights = m.role === "assistant" ? parseFlightsText(m.content) : null;
        if (flights) {
            return (
                <div key={i} className={`msg ${m.role}`}>
                    <div className="bubble">
                        <div className="text-muted" style={{marginBottom: 6, fontWeight: 600}}>Lediga flyg</div>
                        <div className="chat-flightlist">
                            {flights.map((f, idx) => (
                                <div key={idx} className="chat-flightitem">
                                    <div className="route">{f.code} · {f.city}</div>
                                    <div className="price">{f.price ? `${f.price} kr` : ""}</div>
                                    <div className="meta">Avgång: {f.departure || "–"}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            );
        }

        // Standardbubbla
        return (
            <div key={i} className={`msg ${m.role}`}>
                <div className="bubble">{m.content}</div>
            </div>
        );
    };

    return (
        <>
            {/* Floating circular launcher */}
            <button
                className={`chat-launcher ${open ? "hidden" : ""}`}
                onClick={() => setOpen(true)}
                aria-label="Öppna chatten"
            >
                💬
            </button>

            {open && (
                <section className="chat-panel ticket-shadow">
                    <header className="chat-header">
                        <div className="title">Airlines-bot</div>
                        <button className="close" aria-label="Stäng" onClick={() => setOpen(false)}>✕</button>
                    </header>

                    <div className="chat-body" ref={panelRef}>
                        {messages.map(renderMessage)}
                        {busy && <div className="thinking">Skriver…</div>}
                    </div>

                    <form className="chat-input" onSubmit={handleSubmit}>
                        <input ref={inputRef} placeholder="Skriv ett meddelande…" aria-label="Skriv ett meddelande" />
                        <button className="send" aria-label="Skicka">➤</button>
                    </form>
                </section>
            )}
        </>
    );
}
