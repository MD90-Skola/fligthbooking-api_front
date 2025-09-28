import { NavLink } from 'react-router-dom'


export default function UserMenu() {
    return (
        <div className="dropdown">
            <button
                className="btn btn-outline-secondary rounded-circle p-2 usermenu-btn"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
                aria-label="Användarmeny"
            >
                {/* user icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
                    <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            </button>
            <ul className="dropdown-menu dropdown-menu-end shadow">
                <li><h6 className="dropdown-header">Konto</h6></li>
                <li><NavLink className="dropdown-item" to="/login">Logga in</NavLink></li>
                <li><NavLink className="dropdown-item" to="/register">Registrera</NavLink></li>
                <li><hr className="dropdown-divider" /></li>
                <li><NavLink className="dropdown-item" to="/help">Hjälp</NavLink></li>
            </ul>
        </div>
    )
}