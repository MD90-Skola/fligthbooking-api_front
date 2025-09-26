// src/components/buttons.jsx
import "./../styles/buttons.css";

const PRESETS = [
    { label: "Visa lediga flyg", msg: "visa lediga flyg" },
    { label: "Visa alla flyg", msg: "visa alla flyg" },
    { label: "Spanien tidigast möjligt", msg: "Spanien tidigast möjligt" },
    { label: "Spanien 2025-10-15", msg: "visa flyg till Spanien 2025-10-15" },
    { label: "Mina bokningar", msg: "mina bokningar" },
];

export default function QuickButtons() {
    const send = (m) =>
        window.dispatchEvent(new CustomEvent("chatbot:say", { detail: m }));
    return (
        <div className="quick-buttons">
            {PRESETS.map((p) => (
                <button key={p.label} className="bubble" onClick={() => send(p.msg)}>
                    {p.label}
                </button>
            ))}
        </div>
    );
}
