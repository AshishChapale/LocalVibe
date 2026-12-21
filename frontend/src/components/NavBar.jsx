import { Link, NavLink, useNavigate } from "react-router-dom";
import { MapPin, Plus, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

export default function Navbar() {

    const { user, logout, loading } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <header className="navbar">

            <Link to="/" className="nav-brand">
                <MapPin size={26} />
                LocalVibe
            </Link>

            <nav className="nav-links">

                <NavLink to="/" end>
                    Explore
                </NavLink>

                {user && (
                    <>
                        <NavLink to="/my-events">
                            My Events
                        </NavLink>

                        <NavLink to="/my-rsvps">
                            My RSVPs
                        </NavLink>

                        <NavLink to="/people">
                            People
                        </NavLink>
                    </>
                )}

            </nav>

            <div className="nav-actions">

                {!loading && (
                    user ? (
                        <>
                            <Link
                                to="/create-event"
                                className="nav-primary"
                            >
                                <Plus size={18} />
                                Create Event
                            </Link>

                            <Link
                                to="/profile"
                                className="nav-profile"
                            >
                                <User size={18} />
                                {user.name}
                            </Link>

                            <button
                                className="nav-logout"
                                onClick={handleLogout}
                                aria-label="Logout"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                Sign in
                            </Link>

                            <Link
                                to="/register"
                                className="nav-primary"
                            >
                                Get Started
                            </Link>
                        </>
                    )
                )}

            </div>

        </header>
    );
}