import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Plus,
    Pencil,
    Trash2,
    CalendarDays,
    MapPin,
    Eye
} from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";

import "./MyEvents.css";

export default function MyEvents() {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    useEffect(() => {

        const fetchEvents = async () => {
            try {
                const response = await api.get("/events/my-events");
                setEvents(response.data);
            } catch (error) {
                setError("Unable to fetch your events.");
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();

    }, []);

    const handleDelete = async (id) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmed) return;

        setDeletingId(id);
        setError("");

        try {

            await api.delete(`/events/${id}`);

            setEvents(prev =>
                prev.filter(event => event._id !== id)
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete event."
            );

        } finally {
            setDeletingId(null);
        }
    };

    return (
        <>
            <Navbar />

            <main className="my-events-container">

                <header className="my-events-header">

                    <div>
                        <h1>My Events</h1>
                        <p>Manage the events you have organized.</p>
                    </div>

                    <Link
                        to="/create-event"
                        className="my-events-create"
                    >
                        <Plus size={18} />
                        Create Event
                    </Link>

                </header>

                {error && (
                    <p className="my-events-error">{error}</p>
                )}

                {loading ? (
                    <p>Loading your events...</p>
                ) : events.length === 0 ? (

                    <div className="my-events-empty">
                        <CalendarDays size={48} />
                        <h2>No events yet</h2>
                        <p>Create your first community event.</p>

                        <Link to="/create-event">
                            Create an event
                        </Link>
                    </div>

                ) : (

                    <div className="my-events-grid">

                        {events.map(event => (

                            <article
                                className="managed-event-card"
                                key={event._id}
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

                                        <Link
                                            to={`/events/${event._id}/edit`}
                                            className="manage-edit"
                                        >
                                            <Pencil size={16} />
                                            Edit
                                        </Link>

                                        <button
                                            className="manage-delete"
                                            onClick={() =>
                                                handleDelete(event._id)
                                            }
                                            disabled={deletingId !== null}
                                        >
                                            <Trash2 size={16} />

                                            {deletingId === event._id
                                                ? "Deleting..."
                                                : "Delete"}
                                        </button>

                                    </div>

                                </div>

                            </article>

                        ))}

                    </div>

                )}

            </main>
        </>
    );
}