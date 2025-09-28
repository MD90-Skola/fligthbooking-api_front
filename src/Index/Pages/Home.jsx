// src/Index/Pages/Home.jsx
import React, { useEffect, useMemo, useState } from "react";
import "./Home.css";
import CardHolder from "../../components/Card/cardHolder.jsx";
import CardSorter from "../../components/Card/cardSorter.jsx";
import CardChosen from "../../components/Card/cardChosen.jsx";

import { getFlights, bookFlight, cancelFlight } from "../../utils/api.js";

export default function Home() {
    const [flights, setFlights] = useState([]);
    const [sort, setSort] = useState("priceAsc");
    const [onlyAvailable, setOnlyAvailable] = useState(false);

    // Pris-bounds (räknas från data) + valt intervall
    const [priceBounds, setPriceBounds] = useState({ min: 0, max: 0 });
    const [priceRange, setPriceRange] = useState({ min: 0, max: 0 });

    // Hämta från backend (utan hårdkodning)
    useEffect(() => {
        getFlights({ onlyAvailable })
            .then((data) => {
                setFlights(data || []);
                // Beräkna bounds från data
                const prices = (data || [])
                    .map((f) => f?.price)
                    .filter((p) => typeof p === "number" && !Number.isNaN(p));
                if (prices.length) {
                    const min = Math.floor(Math.min(...prices));
                    const max = Math.ceil(Math.max(...prices));
                    setPriceBounds({ min, max });
                    // Initiera valt intervall vid första load eller när onlyAvailable ändras
                    setPriceRange((prev) => ({
                        min: prev.min || min,
                        max: prev.max || max,
                    }));
                } else {
                    setPriceBounds({ min: 0, max: 0 });
                    setPriceRange({ min: 0, max: 0 });
                }
            })
            .catch((err) => console.error("Failed to load flights", err));
    }, [onlyAvailable]);

    const onBook = async (id) => {
        try {
            await bookFlight(id);
            const data = await getFlights({ onlyAvailable });
            setFlights(data);
        } catch (e) {
            console.error(e);
        }
    };

    const onCancel = async (id) => {
        try {
            await cancelFlight(id);
            const data = await getFlights({ onlyAvailable });
            setFlights(data);
        } catch (e) {
            console.error(e);
        }
    };

    // Filtrera + sortera i minnet (alternativt kan du skicka min/max till backend)
    const visibleFlights = useMemo(() => {
        let arr = [...flights];

        // prisfilter
        arr = arr.filter((f) => {
            const p = f?.price;
            return (
                typeof p === "number" &&
                p >= (priceRange.min ?? priceBounds.min) &&
                p <= (priceRange.max ?? priceBounds.max)
            );
        });

        // sort
        arr.sort((a, b) => {
            const pa = a?.price ?? 0;
            const pb = b?.price ?? 0;
            const da = new Date(a?.departureTime || 0).getTime();
            const db = new Date(b?.departureTime || 0).getTime();

            switch (sort) {
                case "priceAsc":
                    return pa - pb;
                case "priceDesc":
                    return pb - pa;
                case "departAsc":
                    return da - db;
                case "departDesc":
                    return db - da;
                default:
                    return 0;
            }
        });

        return arr;
    }, [flights, sort, priceRange, priceBounds]);

    return (
        <div className="container py-4">
            <div className="home-hero">
                <h1>Köp dina flygbiljetter ✈️</h1>
                <p>Sök, filtrera och boka — allt live från din backend.</p>
            </div>

            <CardChosen />

            <CardSorter
                sort={sort}
                setSort={setSort}
                onlyAvailable={onlyAvailable}
                setOnlyAvailable={setOnlyAvailable}
                priceRange={priceRange}
                setPriceRange={setPriceRange}
                priceBounds={priceBounds}
                step={10}
            />

            <CardHolder flights={visibleFlights} sort={sort} onBook={onBook} onCancel={onCancel} />
        </div>
    );
}
