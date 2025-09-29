import React, { useEffect, useRef, useState } from "react";
import "./flybot.css";
import { BsRobot, BsX } from "react-icons/bs";
import ChatContainer from "../Chat/ChatContainer";

export default function Flybot() {
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);
    const fabRef = useRef(null);

    // ESC stänger
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);




    // klick utanför stänger
    useEffect(() => {
        if (!open) return;
        const onDoc = (e) => {
            const inPanel = panelRef.current?.contains(e.target);
            const inFab = fabRef.current?.contains(e.target);
            if (!inPanel && !inFab) setOpen(false);
        };
        document.addEventListener("mousedown", onDoc);
        return () => document.removeEventListener("mousedown", onDoc);
    }, [open]);


// öppnar chatten vid kick på buttons
    useEffect(() => {
        const openHandler = () => setOpen(true);
        window.addEventListener("ui:openChat", openHandler);
        return () => window.removeEventListener("ui:openChat", openHandler);
    }, []);


    useEffect(() => {
        const openHandler = () => setOpen(true);
        window.addEventListener("ui:openChat", openHandler);
        return () => window.removeEventListener("ui:openChat", openHandler);
    }, []);





    const quick = [
        { label: "Lediga flyg",       text: "visa lediga flyg idag" },
        { label: "Flyg till Spanien", text: "visa flyg till spanien" },
        { label: "Avboka",            text: "__PROMPT_AVBOKA__" }, // öppnar e-postprompt i ChatUI
    ];



    return (
        <div className={`flybot-root ${open ? "is-open" : ""}`}>
            {/* Rund robot-FAB */}
            <button
                ref={fabRef}
                type="button"
                className={`flybot-fab ${open ? "active" : ""}`}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls="flybot-panel"
                onClick={() => setOpen((v) => !v)}
                title={open ? "Stäng assistent" : "Öppna assistent"}
            >
                <BsRobot className="flybot-fab-icon" aria-hidden />
                <span className="sr-only">{open ? "Stäng assistent" : "Öppna assistent"}</span>
            </button>

            {/* Panel (gradient på hela) */}
            <section
                id="flybot-panel"
                ref={panelRef}
                className={`flybot-panel ${open ? "show" : ""}`}
                role="dialog"
                aria-modal="false"
                aria-label="AI-assistent"
            >
                <header className="flybot-header">
                    <div className="header-left">
                        <div className="icon-wrap"><BsRobot aria-hidden /></div>
                        <div className="titles">
                            <strong className="title">AI Assistant</strong>
                            <span className="subtitle">Fråga om lediga flyg, avgångar m.m.</span>
                        </div>
                    </div>
                    <button
                        className="flybot-close"
                        onClick={() => setOpen(false)}
                        aria-label="Stäng"
                        title="Stäng"
                        type="button"
                    >
                        <BsX />
                    </button>
                </header>

                {/* Innehåll: ChatUI sköter allt (scroll + footer med input och 3 knappar) */}
                <div className="flybot-body">
                    <ChatContainer mode="compact" quick={quick} />
                </div>
            </section>
        </div>
    );
}
