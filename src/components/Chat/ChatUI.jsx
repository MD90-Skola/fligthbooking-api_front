import React, { useEffect, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "";

// Hjälp: plocka fram en lista från texten "Lediga flyg:"
function parseFlights(raw = "") {
    if (!/^Lediga flyg:/i.test(String(raw).trim())) return null;
    const lines = raw.split("\n").map((s) => s.trim());
    const items = [];
    for (const ln of lines) {
        const m =
            /^-\s*(\d+)\s*\|\s*([A-Z0-9]+)\s*\|\s*([^|]+)\|\s*avgång:\s*([^|]+)\s*\|\s*pris:\s*([0-9]+(?:\.[0-9]+)?)\s*$/i.exec(
                ln
            );
        if (m) {
            items.push({
                id: Number(m[1]),
                code: m[2].trim(),
                dest: m[3].trim(),
                depart: m[4].trim(),
                price: Number(m[5]),
            });
        }
    }
    return items.length ? items : null;
}

// Litet REST-anrop för avbokning via e-post (ex. "avboka test@ex.se")
async function cancelByEmailDirect(email) {
    const url = `${API_BASE}/api/flights/cancel?email=${encodeURIComponent(
        email
    )}`;
    const res = await fetch(url, { method: "POST" });
    if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Cancel failed: ${res.status} ${txt}`);
    }
}

export default function ChatUI({
                                   messages = [],
                                   loading = false,
                                   error = null,
                                   onSend,
                                   quick = [],
                                   mode = "compact",
                               }) {
    const [clientNotices, setClientNotices] = useState([]); // {type:"success"|"error", text}
    const [text, setText] = useState("");
    const [showCancelPrompt, setShowCancelPrompt] = useState(false);
    const [cancelEmail, setCancelEmail] = useState("");

    const bodyRef = useRef(null);
    const inputRef = useRef(null);
    const lastFlightsRef = useRef(null);     // senaste lista (Lediga flyg)
    const pendingFlightRef = useRef(null);   // flight som är "aktiv" i bokningsflödet

    useEffect(() => {
        // håll autoscroll
        if (bodyRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
    }, [messages, loading, clientNotices]);

    // ===== Helpers
    const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

    const handlePickFlight = (f) => {
        // klick från Lediga flyg-listan
        pendingFlightRef.current = f.id;
        onSend?.(`Boka flight ${f.id}`);
    };

    const handleQuickClick = (q) => {
        if (q.text === "__PROMPT_AVBOKA__") {
            setShowCancelPrompt(true);
            return;
        }
        onSend?.(q.text);
    };

    const submitCancel = async (e) => {
        e.preventDefault();
        const email = cancelEmail.trim();
        if (!EMAIL_RE.test(email)) return;

        try {
            pendingFlightRef.current = null;
            await cancelByEmailDirect(email); // ring REST direkt
            setClientNotices((lst) => [
                ...lst,
                { type: "success", text: `Avbokat för ${email}.` },
            ]);
        } catch (err) {
            console.error(err);
            setClientNotices((lst) => [
                ...lst,
                { type: "error", text: `Kunde inte avboka för ${email}.` },
            ]);
        } finally {
            setCancelEmail("");
            setShowCancelPrompt(false);
        }
    };

    const submit = async (e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t) return;

        // 0) Avboka direkt om texten börjar med "avboka <email>"
        const avbokaMatch = /^avboka\s+(.+)$/i.exec(t);
        if (avbokaMatch) {
            const email = avbokaMatch[1].trim();
            if (EMAIL_RE.test(email)) {
                try {
                    pendingFlightRef.current = null;
                    await cancelByEmailDirect(email);
                    setClientNotices((lst) => [
                        ...lst,
                        { type: "success", text: `Avbokat för ${email}.` },
                    ]);
                } catch (err) {
                    console.error(err);
                    setClientNotices((lst) => [
                        ...lst,
                        { type: "error", text: `Kunde inte avboka för ${email}.` },
                    ]);
                } finally {
                    setText("");
                }
                return;
            }
        }

        // A) Siffra + lagrad lista → boka flight N
        if (/^\d+$/.test(t) && lastFlightsRef.current?.length) {
            const num = Number(t);
            const match = lastFlightsRef.current.find((f) => f.id === num);
            if (match) {
                pendingFlightRef.current = match.id;
                onSend?.(`Boka flight ${match.id}`);
                setText("");
                return;
            }
        }

        // B) Om pending flight & e-post → boka <id> åt <email>
        if (pendingFlightRef.current && EMAIL_RE.test(t)) {
            const id = pendingFlightRef.current;
            onSend?.(`boka ${id} åt ${t}`);
            pendingFlightRef.current = null;
            setText("");
            return;
        }

        // C) Endast e-post, ingen pending → tolka som avboka
        if (!pendingFlightRef.current && EMAIL_RE.test(t)) {
            onSend?.(`avboka ${t}`);
            setText("");
            return;
        }

        // D) Manuell fras "boka flight N" → markera pending
        const m = /^boka\s+flight\s+(\d+)/i.exec(t);
        if (m) pendingFlightRef.current = Number(m[1]);

        // E) Standard
        onSend?.(t);
        setText("");
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit(e);
        }
    };

    // ====== Bubble-renderer: token-kort, lediga-flyg-lista, vanlig text
    const renderBubble = (m, key) => {
        const isUser = m?.role === "user";
        const content = m?.content ?? m?.text ?? "";

        // (1) Fokuserat flight-kort via intern token: "__SHOW_FLIGHT_CARD__:N"
        const token = /^__SHOW_FLIGHT_CARD__:(\d+)$/.exec(String(content).trim());
        if (token) {
            const fid = Number(token[1]);
            return (
                <div key={m?.id ?? key} className="row msg from-assistant">
                    <div className="bubble assistant">
                        <div className="bubble-title">Flight #{fid}</div>
                        <div className="flight-list">
                            <div
                                className="flight-item"
                                style={{ display: "flex", gap: 12, alignItems: "center" }}
                            >
                                <span className="flight-id">#{fid}</span>
                                <span className="flight-dest">Vill du boka?</span>
                                <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                                    <button
                                        type="button"
                                        className="chip"
                                        onClick={() => {
                                            pendingFlightRef.current = fid;
                                            onSend?.(`Boka flight ${fid}`);
                                        }}
                                        disabled={loading}
                                    >
                                        Boka
                                    </button>
                                    <button type="button" className="chip" disabled={loading}>
                                        Avbryt
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="flight-hint">
                            Du kan också skriva din e-post direkt för att slutföra bokningen.
                        </div>
                    </div>
                </div>
            );
        }

        // (2) Lediga flyg-listan (bara assistant-meddelanden parsas)
        const flights = !isUser ? parseFlights(content) : null;
        if (flights) {
            // spara för “skriv siffra”-genväg
            lastFlightsRef.current = flights;
            return (
                <div key={m?.id ?? key} className="row msg from-assistant">
                    <div className="bubble assistant">
                        <div className="bubble-title">Lediga flyg</div>
                        <ul className="flight-list">
                            {flights.map((f) => (
                                <li key={f.id}>
                                    <button
                                        type="button"
                                        className="flight-item"
                                        title={`Boka #${f.id} (${f.code} → ${f.dest})`}
                                        onClick={() => handlePickFlight(f)}
                                        disabled={loading}
                                    >
                                        <span className="flight-id">#{f.id}</span>
                                        <span className="flight-code">{f.code}</span>
                                        <span className="flight-dest">{f.dest}</span>
                                        <span className="flight-depart">Avgång: {f.depart}</span>
                                        <span className="flight-price">
                      {f.price.toFixed(2)} kr
                    </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="flight-hint">
                            Skriv t.ex. “6” eller klicka på ett alternativ för att boka.
                        </div>
                    </div>
                </div>
            );
        }

        // (3) Vanlig bubbla
        return (
            <div
                key={m?.id ?? key}
                className={`row msg ${isUser ? "from-user" : "from-assistant"}`}
            >
                <div className={`bubble ${isUser ? "user" : "assistant"}`}>
                    <p className="mb-0">{content}</p>
                </div>
            </div>
        );
    };

    return (
        <div className={`chatui ${mode}`}>
            {/* BODY */}
            <div className="chatui-body" ref={bodyRef} role="log" aria-live="polite">
                {messages?.map((m, i) => renderBubble(m, i))}

                {loading && (
                    <div className="row msg from-assistant">
                        <div className="bubble assistant typing">
                            <span className="dot" />
                            <span className="dot" />
                            <span className="dot" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="row msg from-assistant">
                        <div className="bubble assistant error">
                            Ett fel inträffade. Försök igen.
                        </div>
                    </div>
                )}
            </div>

            {/* Klient-notiser (t.ex. avbokning klar/misslyckad) */}
            {clientNotices.map((n, i) => (
                <div key={`client-${i}`} className="row msg from-assistant">
                    <div
                        className={`bubble assistant ${
                            n.type === "error" ? "error" : "success"
                        }`}
                    >
                        {n.text}
                    </div>
                </div>
            ))}

            {/* FOOTER */}
            <div className="chatui-footer">
                {/* Snabbknappar */}
                {quick?.length > 0 && (
                    <div className="quick-inline">
                        {quick.map((q) => (
                            <button
                                key={q.label}
                                type="button"
                                className="chip"
                                onClick={() => handleQuickClick(q)}
                                disabled={loading}
                                title={q.text}
                            >
                                {q.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Avboka via prompt */}
                {showCancelPrompt && (
                    <form className="cancel-form" onSubmit={submitCancel}>
                        <input
                            type="email"
                            className="cancel-input"
                            placeholder="Ange e-post för avbokning"
                            value={cancelEmail}
                            onChange={(e) => setCancelEmail(e.target.value)}
                            required
                        />
                        <button type="submit" className="cancel-send">
                            Avboka
                        </button>
                        <button
                            type="button"
                            className="cancel-cancel"
                            onClick={() => setShowCancelPrompt(false)}
                        >
                            ×
                        </button>
                    </form>
                )}

                {/* Huvudinput */}
                <form className="chatui-form" onSubmit={submit}>
          <textarea
              ref={inputRef}
              className="chatui-input"
              placeholder="Skriv ett svar… (Enter skickar, Shift+Enter radbryt)"
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={loading}
          />
                    <button
                        type="submit"
                        className="send-btn"
                        disabled={loading || !text.trim()}
                        aria-label="Skicka"
                        title="Skicka"
                    >
                        ➤
                    </button>
                </form>
            </div>
        </div>
    );
}
