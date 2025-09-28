import React from "react";
import { fmtPrice } from "../../utils/format.js"; // behåll din prisformattering

// Lokal formatterare: DD-MM-YYYY HH:MM
function fmtDT_DDMMYYYY_HHMM(value) {
    if (!value) return "—";
    const d = new Date(value);
    if (isNaN(d)) return "—";
    const pad = (n) => String(n).padStart(2, "0");
    const DD = pad(d.getDate());
    const MM = pad(d.getMonth() + 1);
    const YYYY = d.getFullYear();
    const HH = pad(d.getHours());
    const mm = pad(d.getMinutes());
    return `${DD}-${MM}-${YYYY} ${HH}:${mm}`;
}

// Truncation av långa texter (slice + “…”)
function truncate(txt, max = 18) {
    if (!txt) return "—";
    return txt.length > max ? txt.slice(0, max - 1) + "…" : txt;
}

export default function Card({ flight, onBook, onCancel }) {
    if (!flight) return null;

    const {
        id,
        flightNumber,
        destination,
        origin,
        departureTime,
        arrivalTime,
        price,
        imageUrl,
        status, // t.ex. "AVAILABLE" / "BOOKED" / "CANCELLED"
    } = flight;

    const title = truncate(destination, 20);
    const dep = fmtDT_DDMMYYYY_HHMM(departureTime);
    const arr = fmtDT_DDMMYYYY_HHMM(arrivalTime);
    const priceText = typeof price === "number" ? fmtPrice(price) : "—";
    const isAvailable = String(status || "").toUpperCase() === "AVAILABLE";

    return (
        <div className="card h-100">
            {imageUrl && (
                <img
                    src={imageUrl}
                    alt={destination || "Flyg"}
                    className="card-img-top"
                    loading="lazy"
                />
            )}

            <div className="card-body d-flex flex-column">
                {/* Titelrad: Destination + #FlightNumber + status-dot */}
                <div className="d-flex align-items-center justify-content-between mb-1">
                    <h5 className="card-title mb-0">
                        {title} {flightNumber ? <span className="text-muted">#{flightNumber}</span> : null}
                    </h5>
                    <span
                        className={`status-dot ${isAvailable ? "green" : "red"}`}
                        title={isAvailable ? "Tillgänglig" : "Ej tillgänglig"}
                        aria-label={isAvailable ? "Tillgänglig" : "Ej tillgänglig"}
                    />
                </div>

                {/* Tider på varsin rad */}
                <p className="card-text mb-2">
                    {dep}
                    <br />
                    {arr}
                </p>

                {/* (Valfritt) Rutt i liten stil */}
                {(origin || destination) && (
                    <div className="small text-muted mb-2">
                        {origin || "—"} → {destination || "—"}
                    </div>
                )}

                {/* Pris + knappar längst ned */}
                <div className="mt-auto d-flex justify-content-between align-items-center">
                    <span className="fw-bold">{priceText}</span>
                    <div className="btn-group">
                        {onBook && (
                            <button
                                className="btn btn-success btn-sm"
                                onClick={() => onBook(id)}
                            >
                                Boka
                            </button>
                        )}
                        {onCancel && (
                            <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => onCancel(id)}
                            >
                                Avboka
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
