import React from "react";
import { fmtPrice, fmtDT } from "../../utils/format.js"; // justera sökväg vid behov
import "./Card-css/cards.css";

export default function Card({ flight, onBook, onCancel }) {
    // Anpassa fältnamn till din backend-respons
    const {
        id, airline, from, to,
        departTime, arrivalTime,
        price, availableSeats,
        imageUrl, destination
    } = flight || {};

    return (
        <div className="card h-100">
            {/* 👇 bilden läggs här, före card-body */}
            {imageUrl && (
                <img src={imageUrl} alt={destination || airline} className="card-img-top" />
            )}

            <div className="card-body d-flex flex-column">
                <h5 className="card-title">{airline || "—"}</h5>
                <p className="card-text mb-2">
                    {from ?? "—"} → {to ?? "—"}
                    <br />
                    {fmtDT(departTime)} → {fmtDT(arrivalTime)}
                </p>
                <div className="small text-muted mb-2">
                    Platser: {typeof availableSeats === "number" ? availableSeats : "—"}
                </div>
                <div className="mt-auto d-flex justify-content-between align-items-center">
                    <span className="fw-bold">{fmtPrice(price)}</span>
                    <div className="btn-group">
                        {onBook && <button className="btn btn-success btn-sm" onClick={() => onBook(id)}>Boka</button>}
                        {onCancel && <button className="btn btn-outline-danger btn-sm" onClick={() => onCancel(id)}>Avboka</button>}
                    </div>
                </div>
            </div>
        </div>
    );
}
