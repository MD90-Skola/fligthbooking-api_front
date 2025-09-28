import React from "react";
import "./Hero.css";
import HeroImg from "./Hero.jpg";

export default function Hero() {
    return (
        <div className="container py-4">
            <div className="hero-wrap" aria-label="Hero image">
                {/* Bilden renderas i originalstorlek (ingen scaling). Det som inte får plats beskärs. */}
                <img className="hero-img" src={HeroImg} alt="Hero" draggable="false" />
            </div>
        </div>
    );
}
