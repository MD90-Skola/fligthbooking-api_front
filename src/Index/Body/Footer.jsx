// src/Index/Body/Footer.jsx
import React from "react";
import "./Footer.css";

export default function Footer() {
    return (
        <footer className="app-footer">
            <div className="container d-flex justify-content-between align-items-center">
                <span className="footer-brand">
                    <i className="bi bi-airplane" aria-hidden="true" /> Fligths
                </span>

                <ul className="footer-links d-flex gap-3 mb-0">
                    <li>
                        <a href="#" aria-label="Terms">Villkor</a>
                    </li>
                    <li>
                        <a href="#" aria-label="Privacy">Integritet</a>
                    </li>
                </ul>
            </div>
        </footer>
    );
}
