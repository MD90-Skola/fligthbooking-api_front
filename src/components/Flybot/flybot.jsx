import React, { useState, useEffect, useRef } from "react";
import ChatContainer from "../Chat/ChatContainer";

export default function Flybot() {
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);

    useEffect(() => {
        function onKey(e) { if (e.key === "Escape") setOpen(false); }
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    return (
        <>
            <button
                className="flybot-fab"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls="flybot-panel"
                onClick={() => setOpen(v => !v)}
                title="Öppna chatt"
            >
                💬
            </button>

            {open && (
                <div
                    id="flybot-panel"
                    className="flybot-panel"
                    role="dialog"
                    aria-modal="true"
                    ref={panelRef}
                >
                    <div className="flybot-header">
                        <span>Flygassistent</span>
                        <button className="flybot-close" onClick={() => setOpen(false)} aria-label="Stäng">✕</button>
                    </div>
                    <ChatContainer mode="compact" />
                </div>
            )}
        </>
    );
}
