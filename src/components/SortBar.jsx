// src/components/SortBar.jsx
import { useId } from "react";
import "./../styles/SortBar.css";

export default function SortBar({
                                    value,
                                    onChange,
                                    sortBy,
                                    onSortBy,
                                    sortDir,
                                    onSortDir,
                                    onSearch,
                                }) {
    const idDest = useId();
    const idFrom = useId();
    const idAvail = useId();

    const update = (patch) => onChange({ ...value, ...patch });

    return (
        <section className="sortbar ticket-shadow">
            <div className="row">
                <label className="lbl" htmlFor={idDest}>Destination (t.ex. Spanien)</label>
                <div className="field">
                    <input
                        id={idDest}
                        value={value.destination || ""}
                        onChange={(e) => update({ destination: e.target.value })}
                        placeholder="Spanien"
                    />
                    <button className="icon-btn" aria-label="Sök" onClick={onSearch}>🔎</button>
                </div>

                <label className="lbl" htmlFor={idFrom}>Från</label>
                <div className="field">
                    <input
                        id={idFrom}
                        type="datetime-local"
                        value={value.from || ""}
                        onChange={(e) => update({ from: e.target.value })}
                    />
                </div>

                <button
                    className={`pill ${value.onlyAvailable ? "on" : ""}`}
                    onClick={() => update({ onlyAvailable: !value.onlyAvailable })}
                    aria-pressed={value.onlyAvailable}
                >
                    Visa bara lediga
                </button>

                <div className="sort-controls">
                    <select
                        value={sortBy}
                        onChange={(e) => onSortBy(e.target.value)}
                        aria-label="Sortera efter"
                    >
                        <option value="departure">Avgång</option>
                        <option value="price">Pris</option>
                        <option value="destination">Destination</option>
                    </select>

                    <button
                        className="icon-btn"
                        title={sortDir === "asc" ? "Stigande" : "Fallande"}
                        onClick={() => onSortDir(sortDir === "asc" ? "desc" : "asc")}
                    >
                        {sortDir === "asc" ? "↑" : "↓"}
                    </button>

                    <button className="primary" onClick={onSearch}>Uppdatera</button>
                </div>
            </div>
        </section>
    );
}
