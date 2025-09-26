// src/App.jsx
import { useEffect, useMemo, useState } from "react";
import SortBar from "./components/SortBar.jsx";
import FlightsGrid from "./components/FlightsGrid.jsx";
import ChatWidget from "./components/ChatWidget.jsx";
import QuickButtons from "./components/buttons.jsx";

import { getFlights, bookFlight, cancelFlight } from "./utils/api.js";
import "./App.css";
import "./styles/FlightsContainer.css"; // baslayout
import "./styles/FlightsGrid.css";
import "./styles/FlightTicket.css";
import "./styles/ChatWidget.css";
import "./styles/buttons.css";
import "./styles/SortBar.css";

export default function App() {
    const [flights, setFlights] = useState([]);
    const [loading, setLoading] = useState(false);

    const [query, setQuery] = useState({
        destination: "",
        from: "",
        onlyAvailable: false,
    });
    const [sortBy, setSortBy] = useState("departure");
    const [sortDir, setSortDir] = useState("asc");

    const reload = async () => {
        setLoading(true);
        try {
            const data = await getFlights(query);
            setFlights(Array.isArray(data) ? data : []);
        } catch {
            setFlights([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        reload();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const sortedFlights = useMemo(() => {
        const cp = [...flights];
        const dir = sortDir === "asc" ? 1 : -1;
        cp.sort((a, b) => {
            if (sortBy === "price") return (a.price - b.price) * dir;
            if (sortBy === "destination")
                return a.destination.localeCompare(b.destination) * dir;
            return (
                (new Date(a.departureTime) - new Date(b.departureTime)) * dir
            );
        });
        return cp;
    }, [flights, sortBy, sortDir]);

    const handleBook = async (id) => {
        await bookFlight(id);
        await reload();
    };
    const handleCancel = async (id) => {
        await cancelFlight(id);
        await reload();
    };

    return (
        <div className="app sky-theme">
            <SortBar
                value={query}
                onChange={setQuery}
                sortBy={sortBy}
                onSortBy={setSortBy}
                sortDir={sortDir}
                onSortDir={setSortDir}
                onSearch={reload}
            />

            <QuickButtons />

            <FlightsGrid
                flights={sortedFlights}
                loading={loading}
                onBook={handleBook}
                onCancel={handleCancel}
            />

            <ChatWidget />
        </div>
    );
}
