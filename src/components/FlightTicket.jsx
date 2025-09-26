// src/components/FlightTicket.jsx
import { fmtDT, fmtPrice } from "../utils/format.js";
import "./../styles/FlightTicket.css";

export default function FlightTicket({ flight, onBook, onCancel }) {
    const isBooked = flight?.status === "BOOKED";
    const isAvailable = flight?.status === "AVAILABLE";

    const handleBook = () => {
        window.dispatchEvent(
            new CustomEvent("chatbot:say", { detail: `boka ${flight.id}` })
        );
        onBook?.(flight.id);
    };

    const handleCancel = () => {
        window.dispatchEvent(
            new CustomEvent("chatbot:say", { detail: `avboka ${flight.id}` })
        );
        onCancel?.(flight.id);
    };

    return (
        <article className="ticket card ticket-shadow">
            <header className="ticket__header">
                <div className="ticket__route">
                    <span className="code">{flight.flightNumber}</span>
                    <span className="to">{flight.destination}</span>
                </div>
                <div className={`badge ${isBooked ? "bad--booked" : isAvailable ? "bad--avail" : "bad--other"}`}>
                    {flight.status}
                </div>
            </header>

            <div className="ticket__body">
                <div className="col">
                    <div className="label">Avgång</div>
                    <div className="value">{fmtDT(flight.departureTime)}</div>
                </div>
                <div className="col">
                    <div className="label">Ankomst</div>
                    <div className="value">{fmtDT(flight.arrivalTime)}</div>
                </div>
                <div className="col">
                    <div className="label">Pris</div>
                    <div className="value price">{fmtPrice(flight.price)}</div>
                </div>
            </div>

            <footer className="ticket__footer">
                {!isBooked ? (
                    <button className="cta book" onClick={handleBook}>
                        Boka
                    </button>
                ) : (
                    <button className="cta cancel" onClick={handleCancel}>
                        Avboka
                    </button>
                )}
            </footer>
        </article>
    );
}
