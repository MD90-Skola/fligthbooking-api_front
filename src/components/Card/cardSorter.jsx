import React, { useMemo } from "react";
import "./Card-CSS/cardSorter.css";

/**
 * Props:
 * - sort, setSort
 * - onlyAvailable, setOnlyAvailable
 * - priceRange, setPriceRange       -> {min, max}
 * - priceBounds                     -> {min, max} (räknad från data)
 * - step                            -> number (steg för slider)
 */
export default function CardSorter({
                                       sort,
                                       setSort,
                                       priceRange,
                                       setPriceRange,
                                       priceBounds,
                                       step = 10,
                                   }) {
    const bounds = useMemo(
        () => ({
            min: priceBounds?.min ?? 0,
            max: priceBounds?.max ?? 0,
        }),
        [priceBounds]
    );

    const current = useMemo(
        () => ({
            min: Math.max(bounds.min, Math.min(priceRange?.min ?? bounds.min, bounds.max)),
            max: Math.max(bounds.min, Math.min(priceRange?.max ?? bounds.max, bounds.max)),
        }),
        [priceRange, bounds]
    );

    const onMinChange = (e) => {
        const newMin = Number(e.target.value);
        setPriceRange({ min: Math.min(newMin, current.max), max: current.max });
    };

    const onMaxChange = (e) => {
        const newMax = Number(e.target.value);
        setPriceRange({ min: current.min, max: Math.max(newMax, current.min) });
    };

    const resetPrice = () => setPriceRange({ min: bounds.min, max: bounds.max });

    return (
        <div className="card-sorter">
            {/* Sortera */}
            <div className="cs-section cs-sort">
                <label className="form-label m-0">Sortera:</label>
                <select
                    className="form-select form-select-sm"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="priceAsc">Pris ↑</option>
                    <option value="priceDesc">Pris ↓</option>
                    <option value="departAsc">Avgångstid ↑</option>
                    <option value="departDesc">Avgångstid ↓</option>
                </select>
            </div>

            {/* Pris (värden) */}
            <div className="cs-section cs-price">
                <span className="cs-label">Pris:</span>
                <span className="cs-values">{current.min}–{current.max} kr</span>
            </div>

            {/* Prisintervall (etikett) */}
            <div className="cs-section">
                <span className="cs-label">Prisintervall</span>
            </div>

            {/* Slider (fyller ut mitten) */}
            <div className="cs-sliders">
                <input
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={step}
                    value={current.min}
                    onChange={onMinChange}
                    aria-label="Minpris"
                />
                <input
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={step}
                    value={current.max}
                    onChange={onMaxChange}
                    aria-label="Maxpris"
                />
            </div>

            {/* Reset till höger om slidern */}
            <button type="button" className="btn btn-sm cs-reset" onClick={resetPrice}>
                Nollställ
            </button>
        </div>
    );


}
