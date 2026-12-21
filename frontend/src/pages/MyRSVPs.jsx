import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    CalendarDays,
    MapPin,
    Check,
    Star,
    Eye,
    X
} from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";

import "./MyEvents.css";
import "./MyRSVPs.css";

export default function MyRSVPs() {

    const [rsvps, setRsvps] = useState([]);
    const [filter, setFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    useEffect(() => {

        const fetchRSVPs = async () => {
            try {
                const response = await api.get("/events/my-rsvps");
                setRsvps(response.data);
            } catch (error) {
                setError("Unable to fetch your RSVPs.");
            } finally {
                setLoading(false);
            }
        };

        fetchRSVPs();

    }, []);

    const handleUpdate = async (eventId, status) => {

        setUpdatingId(eventId);
        setError("");

        try {

            const response = await api.put(
                `/events/${eventId}/rsvp`,
                { status }
            );

            setRsvps(prev =>
                prev.map(rsvp =>
                    rsvp.event._id === eventId
                        ? {
                            ...rsvp,
                            status: response.data.rsvp.status
                        }
                        : rsvp
                )
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update RSVP."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleCancel = async (eventId) => {

        if (!window.confirm("Cancel your RSVP?")) return;

        setUpdatingId(eventId);
        setError("");

        try {

            await api.delete(`/events/${eventId}/rsvp`);

            setRsvps(prev =>
                prev.filter(rsvp =>
                    rsvp.event._id !== eventId
                )
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to cancel RSVP."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const goingCount = rsvps.filter(
        rsvp => rsvp.status === "Going"
    ).length;

    const interestedCount = rsvps.filter(
        rsvp => rsvp.status === "Interested"
    ).length;

    const filteredRSVPs = rsvps.filter(
        rsvp => filter === "All" || rsvp.status === filter
    );

    return (
        <>
            <Navbar />

            <main className="my-events-container">

                <header className="my-events-header">
                    <div>
                        <h1>My RSVPs</h1>
                        <p>
                            Keep track of events you are planning
                            to attend.
                        </p>
                    </div>

                    <Link to="/" className="my-events-create">
                        Explore Events
                    </Link>
                </header>

                <div className="rsvp-summary">

                    <div className="rsvp-stat">
                        <CalendarDays size={24} />
                        <h2>{rsvps.length}</h2>
                        <p>Total RSVPs</p>
                    </div>

                    <div className="rsvp-stat going-stat">
                        <Check size={24} />
                        <h2>{goingCount}</h2>
                        <p>Going</p>
                    </div>

                    <div className="rsvp-stat interested-stat">
                        <Star size={24} />
                        <h2>{interestedCount}</h2>
                        <p>Interested</p>
                    </div>

                </div>

                <div className="rsvp-filters">

                    {["All", "Going", "Interested"].map(status => (
                        <button
                            key={status}
                            className={
                                filter === status
                                    ? "rsvp-filter active"
                                    : "rsvp-filter"
                            }
                            onClick={() => setFilter(status)}
                        >
                            {status}
                        </button>
                    ))}

                </div>

                {error && (
                    <p className="my-events-error">{error}</p>
                )}

                {loading ? (

                    <p>Loading your RSVPs...</p>

                ) : filteredRSVPs.length === 0 ? (

                    <div className="my-events-empty">
                        <CalendarDays size={48} />
                        <h2>No RSVPs found</h2>
                        <p>Discover events happening near you.</p>
                        <Link to="/">Explore Events</Link>
                    </div>

                ) : (

                    <div className="my-events-grid">

                        {filteredRSVPs.map(rsvp => {

                            const event = rsvp.event;

                            const hasEnded =
                                new Date(event.endDate) <= new Date();

                            return (

                                <article
                                    className="managed-event-card"
                                    key={rsvp._id}
                                >

                                    <div className="managed-event-image">
                                        {event.image ? (
                                            <img
                                                src={event.image}
                                                alt={event.title}
                                            />
                                        ) : (
                                            <CalendarDays size={44} />
                                        )}
                                    </div>

                                    <div className="managed-event-content">

                                        <div className="managed-event-meta">
                                            <span>{event.category}</span>

                                            <span>
                                                {event.price === 0
                                                    ? "Free"
                                                    : `₹${event.price}`}
                                            </span>
                                        </div>

                                        <h2>{event.title}</h2>

                                        <span
                                            className={
                                                rsvp.status === "Going"
                                                    ? "rsvp-status going-status"
                                                    : "rsvp-status interested-status"
                                            }
                                        >
                                            {rsvp.status}
                                        </span>

                                        {hasEnded && (
                                            <span className="rsvp-ended">
                                                Event ended
                                            </span>
                                        )}

                                        <p>
                                            <CalendarDays size={16} />

                                            {new Date(
                                                event.startDate
                                            ).toLocaleString("en-IN", {
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                                timeZone: "Asia/Kolkata"
                                            })}
                                        </p>

                                        <p>
                                            <MapPin size={16} />
                                            {event.address}
                                        </p>

                                        <div className="managed-event-actions">

                                            <Link
                                                to={`/events/${event._id}`}
                                                className="manage-view"
                                            >
                                                <Eye size={16} />
                                                View
                                            </Link>

                                            {!hasEnded && (
                                                <button
                                                    className="manage-edit"
                                                    disabled={updatingId !== null}
                                                    onClick={() =>
                                                        handleUpdate(
                                                            event._id,
                                                            rsvp.status === "Going"
                                                                ? "Interested"
                                                                : "Going"
                                                        )
                                                    }
                                                >
                                                    {rsvp.status === "Going"
                                                        ? "Interested"
                                                        : "Going"}
                                                </button>
                                            )}

                                            <button
                                                className="manage-delete"
                                                disabled={updatingId !== null}
                                                onClick={() =>
                                                    handleCancel(event._id)
                                                }
                                            >
                                                <X size={16} />
                                                Cancel
                                            </button>

                                        </div>

                                    </div>

                                </article>

                            );
                        })}

                    </div>

                )}

            </main>
        </>
    );
}