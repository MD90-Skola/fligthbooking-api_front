// src/Index/Body/Footer.jsx
import React from "react";
import "./Footer.css";

export default function Footer() {
    return (
        <footer className="mt-5 border-top py-3">
            <div className="container d-flex justify-content-between align-items-center">
                <small className="text-muted">© {new Date().getFullYear()} Fligths</small>
                <div className="d-flex gap-3">
                    <a className="text-decoration-none" href="#" aria-label="Terms">
                        Villkor
                    </a>
                    <a className="text-decoration-none" href="#" aria-label="Privacy">
                        Integritet
                    </a>
                </div>
            </div>
        </footer>
    );
}
