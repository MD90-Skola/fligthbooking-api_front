import React, { useEffect, useRef, useState } from "react";

/**
 * Förbättringar:
 * - Parserar "Lediga flyg:"-listor och gör dem klickbara.
 * - Minns senaste listan; om användaren skriver en siffra (t.ex. "6") så skickas "Boka flight 6".
 * - Assistent = vänster (ljus bubbla), Du = höger (blå bubbla).
 */
export default function ChatUI({
                                   messages = [],
                                   loading = false,
                                   error = null,
                                   onSend,
                                   quick = [],
                                   mode = "compact",
                               }) {
    const [text, setText] = useState("");
    const bodyRef = useRef(null);
    const inputRef = useRef(null);

    // Håller den senaste uppsättningen flygalternativ så vi kan mappa "6" -> flightId 6
    const lastFlightsRef = useRef(null);

    useEffect(() => {
        bodyRef.current && (bodyRef.current.scrollTop = bodyRef.current.scrollHeight);
    }, [messages, loading]);

    // === Parser: extrahera klickbara flighter ur ett bot-svar ===
    const parseFlights = (raw = "") => {
        // Vi letar efter rubriken + rader som "- 1 | FL001 | Destination | avgång: ISO | pris: 199.99"
        if (!/^Lediga flyg:/i.test(raw.trim())) return null;

        const lines = raw.split("\n").map((s) => s.trim());
        const items = [];

        for (const ln of lines) {
            const m = /^-\s*(\d+)\s*\|\s*([A-Z0-9]+)\s*\|\s*([^|]+)\|\s*avgång:\s*([^|]+)\s*\|\s*pris:\s*([0-9]+(?:\.[0-9]+)?)\s*$/i.exec(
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

        if (items.length) {
            lastFlightsRef.current = items; // spara senaste listan
            return items;
        }
        return null;
    };

    const submit = (e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t) return;

        // Om användaren bara skriver en siffra och vi har en aktuell flightlista → boka den
        if (/^\d+$/.test(t) && lastFlightsRef.current?.length) {
            const num = Number(t);
            const match = lastFlightsRef.current.find((f) => f.id === num);
            if (match) {
                onSend?.(`Boka flight ${match.id}`); // låt backend fråga efter e-post eller hantera nästa steg
                setText("");
                return;
            }
        }

        onSend?.(t);
        setText("");
    };

    const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit(e);
        }
    };

    // Klick på ett flightkort
    const handlePickFlight = (f) => {
        onSend?.(`Boka flight ${f.id}`);
    };

    // Renderar en bubble – med specialfall för “Lediga flyg”-lista
    const renderBubble = (m, key) => {
        const isUser = m?.role === "user";
        const content = m?.content ?? m?.text ?? "";
        const flights = !isUser ? parseFlights(content) : null;

        if (flights) {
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
                                        <span className="flight-price">{f.price.toFixed(2)} kr</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="flight-hint">Skriv t.ex. “6” eller klicka på ett alternativ för att boka.</div>
                    </div>
                </div>
            );
        }

        // Vanlig textbubbla
        return (
            <div key={m?.id ?? key} className={`row msg ${isUser ? "from-user" : "from-assistant"}`}>
                <div className={`bubble ${isUser ? "user" : "assistant"}`}>
                    <p className="mb-0">{content}</p>
                </div>
            </div>
        );
    };

    return (
        <div className={`chatui ${mode}`}>
            {/* SCROLL-AREA */}
            <div className="chatui-body" ref={bodyRef} role="log" aria-live="polite">
                {messages?.map((m, i) => renderBubble(m, i))}

                {loading && (
                    <div className="row msg from-assistant">
                        <div className="bubble assistant typing">
                            <span className="dot" /><span className="dot" /><span className="dot" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="row msg from-assistant">
                        <div className="bubble assistant error">Ett fel inträffade. Försök igen.</div>
                    </div>
                )}
            </div>

            {/* FOOTER (snabbknappar + input) */}
            <div className="chatui-footer">
                {quick?.length > 0 && (
                    <div className="quick-inline">
                        {quick.map((q) => (
                            <button
                                key={q.label}
                                type="button"
                                className="chip"
                                onClick={() => onSend?.(q.text)}
                                disabled={loading}
                                title={q.text}
                            >
                                {q.label}
                            </button>
                        ))}
                    </div>
                )}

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
