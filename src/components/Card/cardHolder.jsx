import React, { useMemo } from "react";
import Card from "./cards.jsx";
import "./Card-css/cardHolder.css"

function by(a, b) { return a - b; }

export default function CardHolder({ flights = [], sort = "priceAsc", onBook, onCancel }) {
    const sorted = useMemo(() => {
        const arr = [...flights];
        switch (sort) {
            case "priceAsc":   arr.sort((a,b) => (a.price ?? 9e15) - (b.price ?? 9e15)); break;
            case "priceDesc":  arr.sort((a,b) => (b.price ?? -1)   - (a.price ?? -1)); break;
            case "departAsc":  arr.sort((a,b) => new Date(a.departTime||0) - new Date(b.departTime||0)); break;
            case "departDesc": arr.sort((a,b) => new Date(b.departTime||0) - new Date(a.departTime||0)); break;
            default: break;
        }
        return arr;
    }, [flights, sort]);

    return (
        <div className="row g-3">
            {sorted.map((f) => (
                <div className="col-md-4" key={f.id ?? Math.random()}>
                    <Card flight={f} onBook={onBook} onCancel={onCancel} />
                </div>
            ))}
            {sorted.length === 0 && (
                <div className="text-muted">Inga flyg matchar din filtrering.</div>
            )}
        </div>
    );
}
