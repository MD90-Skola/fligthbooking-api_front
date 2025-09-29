import React from "react";
import { openChat, showFlightCard } from "../../services/chatBus";
import { fmtPrice } from "../../utils/format.js";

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

// Trunca långa texter
function truncate(txt, max = 18) {
    if (!txt) return "—";
    return txt.length > max ? txt.slice(0, max - 1) + "…" : txt;
}

// Extrahera ett "mänskligt" flightnummer (t.ex. "FL006" → 6)
function getHumanFlightNo(flightNumber, fallbackId) {
    if (flightNumber) {
        const digits = String(flightNumber).replace(/\D/g, "");
        if (digits) return Number.parseInt(digits, 10);
    }
    return Number(fallbackId);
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
        status, // "AVAILABLE" / "BOOKED" / "CANCELLED"
    } = flight;

    const title = truncate(destination, 20);
    const dep = fmtDT_DDMMYYYY_HHMM(departureTime);
    const arr = fmtDT_DDMMYYYY_HHMM(arrivalTime);
    const priceText = typeof price === "number" ? fmtPrice(price) : "—";
    const isAvailable = String(status || "").toUpperCase() === "AVAILABLE";

    const handleBookClick = () => {
        // Öppna chatten + visa bara detta flight som fokuserat kort
        const human = getHumanFlightNo(flightNumber, id);
        openChat();
        showFlightCard(human);

        // Valfritt: låt appens egna onBook fortsätta göra sitt (t.ex. navigera/logga)
        onBook?.(id);
    };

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
                {/* Titelrad */}
                <div className="d-flex align-items-center justify-content-between mb-1">
                    <h5 className="card-title mb-0">
                        {title}{" "}
                        {flightNumber ? (
                            <span className="text-muted">#{flightNumber}</span>
                        ) : null}
                    </h5>
                    <span
                        className={`status-dot ${isAvailable ? "green" : "red"}`}
                        title={isAvailable ? "Tillgänglig" : "Ej tillgänglig"}
                        aria-label={isAvailable ? "Tillgänglig" : "Ej tillgänglig"}
                    />
                </div>

                {/* Tider */}
                <p className="card-text mb-2">
                    {dep}
                    <br />
                    {arr}
                </p>

                {/* Rutt */}
                {(origin || destination) && (
                    <div className="small text-muted mb-2">
                        {origin || "—"} → {destination || "—"}
                    </div>
                )}

                {/* Pris + knappar */}
                <div className="mt-auto d-flex justify-content-between align-items-center">
                    <span className="fw-bold">{priceText}</span>
                    <div className="btn-group">
                        {onBook && (
                            <button className="btn btn-success btn-sm" onClick={handleBookClick}>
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
