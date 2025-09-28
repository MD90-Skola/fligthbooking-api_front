// src/Index/Body/Body.jsx
import React from "react";
import { useLocation } from "react-router-dom";
import Chatbot from "../Pages/Chatbot.jsx";

/**
 * Enkel wrapper för sidinnehåll.
 * Visar en flytande chatbox på alla sidor UTOM /chat
 * så du slipper dubbla chat-komponenter där.
 */
export default function Body({ children }) {
    const { pathname } = useLocation();
    const showFloatingChat = pathname !== "/chat";

    return (
        <div className="content-wrapper py-4">
            {children}
            {showFloatingChat && (
                <div
                    style={{
                        position: "fixed",
                        right: "1rem",
                        bottom: "1rem",
                        width: "min(420px, 95vw)",
                        zIndex: 1050,
                    }}
                >
                    <div className="card shadow">
                        <div className="card-header d-flex align-items-center gap-2">
                            <i className="bi bi-robot" aria-hidden="true" />
                            Snabbchat
                        </div>
                        <div className="card-body p-0">
                            {/* Återanvänder din Chatbot-komponent i kompakt läge via CSS override */}
                            <div style={{ maxHeight: 380, overflow: "hidden" }}>
                                <Chatbot />
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
