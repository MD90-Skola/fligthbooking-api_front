// src/components/FlightsGrid.jsx
import FlightsContainer from "./FlightsContainer.jsx";
import FlightCard from "./FlightCard.jsx";
import "./../styles/FlightsGrid.css";

export default function FlightsGrid({ flights, loading, onBook, onCancel }) {
    if (loading) {
        return <div className="grid-loading">Laddar flyg…</div>;
    }
    if (!flights || flights.length === 0) {
        return <div className="grid-empty">Inga flyg matchar din sökning.</div>;
    }
    return (
        <FlightsContainer>
            <div className="grid">
                {flights.map((f) => (
                    <FlightCard
                        key={f.id}
                        flight={f}
                        onBook={onBook}
                        onCancel={onCancel}
                    />
                ))}
            </div>
        </FlightsContainer>
    );
}
