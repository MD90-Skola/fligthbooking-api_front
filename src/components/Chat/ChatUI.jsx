import React, { useEffect, useRef } from "react";

export default function ChatUI({ messages, loading, error, onSend, mode = "compact" }) {
    const listRef = useRef(null);

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages, loading]);

    function handleSubmit(e) {
        e.preventDefault();
        const input = e.currentTarget.elements.chatmsg;
        const val = input.value.trim();
        if (!val) return;
        onSend(val);
        input.value = "";
    }

    return (
        <div className={`chat-wrap ${mode}`}>
            <div className="chat-messages" ref={listRef} role="log" aria-live="polite">
                {messages.map((m, i) => (
                    <div key={i} className={`bubble ${m.role === "user" ? "user" : "assistant"}`}>
                        {m.text}
                    </div>
                ))}
                {loading && <div className="bubble assistant">Skriver…</div>}
            </div>

            {error && <div className="chat-error">{error}</div>}

            <form className="chat-inputbar" onSubmit={handleSubmit}>
                <input name="chatmsg" className="chat-input" placeholder="Skriv ett meddelande…" disabled={loading} />
                <button className="chat-send" type="submit" disabled={loading}>Skicka</button>
            </form>
        </div>
    );
}
