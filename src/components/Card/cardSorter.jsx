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
                                       onlyAvailable,
                                       setOnlyAvailable,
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
            {/* Sortering */}
            <div className="cs-group">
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

            {/* Endast lediga */}
            <div className="cs-group cs-inline">
                <input
                    id="onlyAvail"
                    className="form-check-input"
                    type="checkbox"
                    checked={!!onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                />
                <label className="form-check-label" htmlFor="onlyAvail">Endast lediga</label>
            </div>

            {/* Prisfilter */}
            <div className="cs-group cs-flex">
                <div className="cs-label-row">
                    <span className="cs-label">Prisintervall</span>
                    <button type="button" className="btn btn-link btn-sm p-0 cs-reset" onClick={resetPrice}>
                        Nollställ
                    </button>
                </div>

                <div className="cs-slider-row">
                    <div className="cs-values">
                        <span>{current.min} kr</span>
                        <span>{current.max} kr</span>
                    </div>

                    {/* Dubbel-slider */}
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
                </div>
            </div>
        </div>
    );
}
