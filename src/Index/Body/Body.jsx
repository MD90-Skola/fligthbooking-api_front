// src/Index/Body/Body.jsx
import React from "react";
import { useLocation } from "react-router-dom";
import "./Body.css"; // 👈 lägg till denna import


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
                    {/* tom just nu – du monterar din flygbot separat */}
                </div>
            )}
        </div>
    );
}
