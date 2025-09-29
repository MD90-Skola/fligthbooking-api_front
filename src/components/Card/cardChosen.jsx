import React, { useEffect, useState } from "react";
import { getCheapest } from "../../services/flightsApi";
import { fmtPrice, fmtDT } from "../../utils/format";
import "./Card-css/cardChosen.css";


export default function CardChosen() {
    const [flight, setFlight] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]   = useState(null);










    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const f = await getCheapest();
                if (alive) setFlight(f || null);
            } catch (e) {
                if (alive) setError("Kunde inte hämta rekommenderad resa.");
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => { alive = false; };
    }, []);

    if (loading) return <div className="card hero loading">Laddar kampanj…</div>;
    if (error)   return <div className="card hero error">{error}</div>;
    if (!flight) return <div className="card hero empty">Inga kampanjer just nu.</div>;

    const {
        imageUrl,
        destination,
        origin,
        price,
        departureTime,
        arrivalTime,
    } = flight;

    return (
        <div className="card hero">
            {imageUrl && <img src={imageUrl} alt={destination || "Resa"} className="hero-img" />}
            <div className="hero-body">
                <h2>Boka vinterns äventyr idag</h2>
                <div className="hero-sub">
                    <span>Flygresor, enkelresa</span>
                    <span className="hero-price">FRÅN {fmtPrice(price)}</span>
                </div>
                <p className="hero-meta">
                    {origin ?? "—"} → {destination ?? "—"} · {fmtDT(departureTime)} → {fmtDT(arrivalTime)}
                </p>
                <div className="hero-cta">
                    <a
                        className="btn-primary"
                        href={`/flights/${flight.id}`}
                        onClick={(e) => {
                            e.preventDefault();
                            const human = flight?.flightNumber
                                ? String(parseInt(String(flight.flightNumber).replace(/\D/g, ''), 10))
                                : String(flight?.id);

                            window.dispatchEvent(new Event("ui:openChat"));
                            window.dispatchEvent(new CustomEvent("chat:showCard", {
                                detail: { id: Number(human) }
                            }));



                        // optional navigate after a moment:
                            // setTimeout(() => (window.location.href = `/flights/${flight.id}`), 300);
                        }}

                    >
                        Boka nu
                    </a>
                </div>

            </div>
        </div>
    );
}
