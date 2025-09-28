import { NavLink } from 'react-router-dom'


export default function LeftNav() {
    const offcanvasId = 'offcanvasMainNav'


    return (
        <>
            {/* Mobile hamburger (hidden ≥lg) */}
            <button
                className="btn btn-outline-secondary d-lg-none"
                type="button"
                data-bs-toggle="offcanvas"
                data-bs-target={`#${offcanvasId}`}
                aria-controls={offcanvasId}
                aria-label="Öppna huvudmeny"
            >
                {/* hamburger icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
                    <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
            </button>


            {/* Desktop inline menu (hidden <lg) */}
            <ul className="navbar-nav d-none d-lg-flex ms-3 gap-2">
                <li className="nav-item"><NavLink className="nav-link" to="/">Hem</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/cv">Cv</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/projects">Projects</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/faq">FAQ</NavLink></li>
                <li className="nav-item"><NavLink className="nav-link" to="/store">Store</NavLink></li>
            </ul>


            {/* Offcanvas for mobile */}
            <div className="offcanvas offcanvas-start" tabIndex="-1" id={offcanvasId} aria-labelledby="offcanvasMainNavLabel">
                <div className="offcanvas-header">
                    <h5 className="offcanvas-title" id="offcanvasMainNavLabel">Meny</h5>
                    <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
                </div>
                <div className="offcanvas-body">
                    <ul className="navbar-nav gap-1">
                        <li className="nav-item" data-bs-dismiss="offcanvas"><NavLink className="nav-link" to="/">Hem</NavLink></li>
                        <li className="nav-item" data-bs-dismiss="offcanvas"><NavLink className="nav-link" to="/cv">Cv</NavLink></li>
                        <li className="nav-item" data-bs-dismiss="offcanvas"><NavLink className="nav-link" to="/projects">Projects</NavLink></li>
                        <li className="nav-item" data-bs-dismiss="offcanvas"><NavLink className="nav-link" to="/faq">FAQ</NavLink></li>
                        <li className="nav-item" data-bs-dismiss="offcanvas"><NavLink className="nav-link" to="/store">Store</NavLink></li>
                    </ul>
                </div>
            </div>
        </>
    )
}