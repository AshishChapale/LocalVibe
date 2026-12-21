import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    Sparkles,
    CalendarDays,
    MapPin,
    ArrowRight
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "./RecommendedEvents.css";

export default function RecommendedEvents({ location }) {

    const { user } = useAuth();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const lat = location?.[0];
    const lng = location?.[1];

    useEffect(() => {

        if (!user || lat == null || lng == null) return;

        const controller = new AbortController();

        const fetchRecommendations = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await api.get(
                    "/events/recommended",
                    {
                        params: {
                            lat,
                            lng,
                            radius: 20
                        },
                        signal: controller.signal
                    }
                );

                setEvents(response.data);

            } catch (error) {

                if (!controller.signal.aborted) {
                    setError("Unable to load recommendations.");
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchRecommendations();

        return () => controller.abort();

    }, [user, lat, lng]);

    if (!user || lat == null || lng == null) return null;

    return (

        <section className="recommended-section">

            <div className="recommended-header">

                <div>
                    <h2>
                        <Sparkles size={24} />
                        Recommended for You
                    </h2>

                    <p>
                        Discover nearby events based on your
                        interests and RSVP activity.
                    </p>
                </div>

                <Link to="/profile">
                    Manage Interests
                </Link>

            </div>

            {loading ? (

                <p>Finding events for you...</p>

            ) : error ? (

                <p className="recommended-error">{error}</p>

            ) : events.length === 0 ? (

                <p>No recommended events nearby yet.</p>

            ) : (

                <div className="recommended-grid">

                    {events.slice(0, 4).map(event => (

                        <article
                            key={event._id}
                            className="recommended-card"
                        >

                            <div className="recommended-image">

                                {event.image ? (
                                    <img
                                        src={event.image}
                                        alt={event.title}
                                    />
                                ) : (
                                    <CalendarDays size={36} />
                                )}

                                {event.matchesInterest && (
                                    <span className="interest-match">
                                        <Sparkles size={12} />
                                        Matches your interests
                                    </span>
                                )}

                            </div>

                            <div className="recommended-content">

                                <div className="recommended-meta">

                                    <span>{event.category}</span>

                                    <span>
                                        {event.price === 0
                                            ? "Free"
                                            : `₹${event.price}`}
                                    </span>

                                </div>

                                <h3>{event.title}</h3>

                                <p>
                                    <MapPin size={15} />
                                    {event.distanceKm} km away
                                </p>

                                <p>
                                    <CalendarDays size={15} />

                                    {new Date(
                                        event.startDate
                                    ).toLocaleString("en-IN", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                        timeZone: "Asia/Kolkata"
                                    })}
                                </p>

                                <Link
                                    to={`/events/${event._id}`}
                                    className="recommended-link"
                                >
                                    View Event
                                    <ArrowRight size={16} />
                                </Link>

                            </div>

                        </article>

                    ))}

                </div>

            )}

        </section>
    );
}