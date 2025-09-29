import React, { useEffect, useRef, useState } from "react";
const API_BASE = import.meta.env.VITE_API_BASE || "";



export default function ChatUI({
                                   messages = [],
                                   loading = false,
                                   error = null,
                                   onSend,
                                   quick = [],
                                   mode = "compact",
                               }) {
    const [clientNotices, setClientNotices] = useState([]); // {type:"success"|"error", text:string}
    const [text, setText] = useState("");
    const [showCancelPrompt, setShowCancelPrompt] = useState(false);
    const [cancelEmail, setCancelEmail] = useState("");
    const bodyRef = useRef(null);
    const inputRef = useRef(null);


    // Minns senaste flyglista och ev. pågående "boka flight N"
    const lastFlightsRef = useRef(null);
    const pendingFlightRef = useRef(null);

    useEffect(() => {
        bodyRef.current && (bodyRef.current.scrollTop = bodyRef.current.scrollHeight);
    }, [messages, loading]);

    // === Parser: gör "Lediga flyg:" klickbart ===
    const parseFlights = (raw = "") => {
        if (!/^Lediga flyg:/i.test(raw.trim())) return null;
        const lines = raw.split("\n").map((s) => s.trim());
        const items = [];
        for (const ln of lines) {
            const m = /^-\s*(\d+)\s*\|\s*([A-Z0-9]+)\s*\|\s*([^|]+)\|\s*avgång:\s*([^|]+)\s*\|\s*pris:\s*([0-9]+(?:\.[0-9]+)?)\s*$/i.exec(ln);
            if (m) {
                items.push({ id: Number(m[1]), code: m[2].trim(), dest: m[3].trim(), depart: m[4].trim(), price: Number(m[5]) });
            }
        }
        if (items.length) {
            lastFlightsRef.current = items;
            return items;
        }
        return null;
    };





    async function cancelByEmailDirect(email) {
        const url = `${API_BASE}/api/flights/cancel?email=${encodeURIComponent(email)}`;
        const res = await fetch(url, { method: "POST" });
        if (!res.ok) {
            const txt = await res.text().catch(() => "");
            throw new Error(`Cancel failed: ${res.status} ${txt}`);
        }
    }















// Hjälp-regex
    const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;


    const submit = async (e) => {
        e.preventDefault();
        const t = text.trim();
        if (!t) return;

        // 0) AVBOKA PRIORITET: "avboka <email>" → ring REST direkt
        const avbokaMatch = /^avboka\s+(.+)$/i.exec(t);
        if (avbokaMatch) {
            const email = avbokaMatch[1].trim();
            if (EMAIL_RE.test(email)) {
                try {
                    pendingFlightRef.current = null;
                    await cancelByEmailDirect(email);  // 🔴 direkt REST
                    setClientNotices((lst) => [...lst, { type: "success", text: `Avbokat för ${email}.` }]);
                } catch (err) {
                    console.error(err);
                    setClientNotices((lst) => [...lst, { type: "error", text: `Kunde inte avboka för ${email}.` }]);
                } finally {
                    setText("");
                }
                return; // klart
            }
            // om texten börjar med "avboka" men saknar giltig e-post, låt AI/regex svara
        }
        // A) Siffra + aktuell lista -> "boka flight N"
        if (/^\d+$/.test(t) && lastFlightsRef.current?.length) {
            const num = Number(t);
            const match = lastFlightsRef.current.find((f) => f.id === num);
            if (match) {
                pendingFlightRef.current = match.id;
                onSend?.(`boka flight ${match.id}`);
                setText("");
                return;
            }
        }

        // B) Väntar på bokningsinfo + e-post -> "boka <id> åt <t>"
        if (pendingFlightRef.current && EMAIL_RE.test(t)) {
            const id = pendingFlightRef.current;
            onSend?.(`boka ${id} åt ${t}`);
            pendingFlightRef.current = null;
            setText("");
            return;
        }

        // C) Om bara e-post och INTE pending -> tolka som avboka
        if (!pendingFlightRef.current && EMAIL_RE.test(t)) {
            pendingFlightRef.current = null;   // säkerställ
            onSend?.(`avboka ${t}`);
            setText("");
            return;
        }

        // D) Om användaren skriver "boka flight N" manuellt -> markera pending
        const m = /^boka\s+flight\s+(\d+)/i.exec(t);
        if (m) {
            pendingFlightRef.current = Number(m[1]);
        }

        // Standard
        onSend?.(t);
        setText("");
    };















    const onKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit(e);
        }
    };

    // Klick på flightkort
    const handlePickFlight = (f) => {
        pendingFlightRef.current = f.id;
        onSend?.(`Boka flight ${f.id}`);
    };

    // Klick på "snabbknapp"
    const handleQuickClick = (q) => {
        if (q.text === "__PROMPT_AVBOKA__") {
            setShowCancelPrompt(true);
            return;
        }
        // övriga knappar skickas rakt
        onSend?.(q.text);
    };





// Skicka avbokning efter prompt
    const submitCancel = async (e) => {
        e.preventDefault();
        const email = cancelEmail.trim();
        if (!EMAIL_RE.test(email)) return;

        try {
            pendingFlightRef.current = null; // lämna bokningsläge
            await cancelByEmailDirect(email); // 🔴 ring API direkt (ingen AI inblandad)

            // Visa bekräftelse i chatten (klient-lokal bubbla)
            setClientNotices((lst) => [...lst, { type: "success", text: `Avbokat för ${email}.` }]);
        } catch (err) {
            console.error(err);
            setClientNotices((lst) => [...lst, { type: "error", text: `Kunde inte avboka för ${email}.` }]);
        } finally {
            setCancelEmail("");
            setShowCancelPrompt(false);
        }
    };






    // Rendera bot- eller user-bubbla (+ flight-lista)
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


            {clientNotices.map((n, i) => (
                <div key={`client-${i}`} className="row msg from-assistant">
                    <div className={`bubble assistant ${n.type === "error" ? "error" : "success"}`}>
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

                {/* Avboka-prompt (visas när man klickar Avboka) */}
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
                        <button type="submit" className="cancel-send">Avboka</button>
                        <button type="button" className="cancel-cancel" onClick={() => setShowCancelPrompt(false)}>×</button>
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
