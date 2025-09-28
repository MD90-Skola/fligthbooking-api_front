import React, { useEffect, useRef, useState } from "react";
import "./flybot.css";
import ChatContainer from "../Chat/ChatContainer";

export default function Flybot() {
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && setOpen(false);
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
                onClick={() => setOpen((v) => !v)}
                title={open ? "Stäng flygbot" : "Öppna flygbot"}
            >
                <span className="plane" aria-hidden="true">✈️</span>
                <span className="sr-only">{open ? "Stäng flygbot" : "Öppna flygbot"}</span>
            </button>

            {open && (
                <div className="flybot-backdrop" onClick={() => setOpen(false)}>
                    <div
                        id="flybot-panel"
                        className="flybot-panel"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Flygbot"
                        ref={panelRef}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <header className="flybot-header">
                            <div className="flybot-title">
                                <span className="plane small" aria-hidden="true">✈️</span>
                                <span>Flygbot</span>
                            </div>
                            <button
                                className="flybot-close"
                                onClick={() => setOpen(false)}
                                aria-label="Stäng"
                                title="Stäng"
                            >
                                ×
                            </button>
                        </header>

                        <div className="flybot-body">
                            <ChatContainer mode="compact" />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
