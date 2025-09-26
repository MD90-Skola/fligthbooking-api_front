// src/components/FlightCard.jsx
import FlightTicket from "./FlightTicket.jsx";
import "./../styles/FlightCard.css";

export default function FlightCard(props) {
    return (
        <div className="flight-card">
            <FlightTicket {...props} />
        </div>
    );
}
