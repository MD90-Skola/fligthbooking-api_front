// src/Index/Body/Header.jsx
import React from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";

// 👇 Lägg flygboten i headern så den monteras överallt
import Flybot from "../../components/Flybot/flybot.jsx";

export default function Header() {
    return (
        <>
            <nav className="navbar navbar-expand-lg bg-light border-bottom sticky-top app-header">
                <div className="container">
                    <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
                        <i className="bi bi-airplane" aria-hidden="true" />
                        Fligths
                    </Link>

                    <button
                        className="navbar-toggler"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#mainNav"
                        aria-controls="mainNav"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    <div className="collapse navbar-collapse" id="mainNav">
                        <ul className="navbar-nav ms-auto">
                            <li className="nav-item">
                                <NavLink end to="/" className="nav-link">Hem</NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink to="/chat" className="nav-link">Chatbot</NavLink>
                            </li>
                            <li className="nav-item">
                                <NavLink to="/admin" className="nav-link">Admin</NavLink>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>

            {/* 👇 Den runda flygbotsknappen + panel (fast fixed i nedre högra hörnet) */}
            <Flybot />
        </>
    );
}
