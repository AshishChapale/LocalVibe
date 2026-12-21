import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    CalendarDays,
    MapPin,
    User,
    Star,
    Check,
    Users
} from "lucide-react";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "./EventDEtails.css";

export default function EventDetails() {

    const { id } = useParams();
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [status, setStatus] = useState(null);
    const [attendees, setAttendees] = useState(null);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [rsvpError, setRsvpError] = useState("");

    // Fetch event details
    useEffect(() => {

        const controller = new AbortController();

        const fetchEvent = async () => {

            setLoading(true);
            setError("");
            setEvent(null);

            try {
                const response = await api.get(`/events/${id}`, {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setEvent(response.data);
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch event details."
                    );
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchEvent();

        return () => controller.abort();

    }, [id]);

    // Fetch RSVP status and attendees
    useEffect(() => {

        setStatus(null);
        setAttendees(null);
        setRsvpError("");

        if (!user) return;

        const controller = new AbortController();

        const fetchRSVPData = async () => {

            try {

                const [statusResponse, attendeesResponse] =
                    await Promise.all([
                        api.get(`/events/${id}/rsvp`, {
                            signal: controller.signal
                        }),
                        api.get(`/events/${id}/attendees`, {
                            signal: controller.signal
                        })
                    ]);

                if (!controller.signal.aborted) {
                    setStatus(statusResponse.data.status);
                    setAttendees(attendeesResponse.data);
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    setRsvpError("Unable to load RSVP information.");
                }
            }
        };

        fetchRSVPData();

        return () => controller.abort();

    }, [id, user]);

    // Refresh attendees after RSVP changes
    const refreshAttendees = async () => {

        const response = await api.get(
            `/events/${id}/attendees`
        );

        setAttendees(response.data);
    };

    // Going or Interested
    const handleRSVP = async (newStatus) => {

        if (!user) {
            navigate("/login");
            return;
        }

        setUpdating(true);
        setRsvpError("");

        try {

            const response = await api.put(
                `/events/${id}/rsvp`,
                { status: newStatus }
            );

            setStatus(response.data.rsvp.status);

            await refreshAttendees();

        } catch (error) {

            setRsvpError(
                error.response?.data?.message ||
                "Unable to complete RSVP request."
            );

        } finally {
            setUpdating(false);
        }
    };

    // Cancel RSVP
    const cancelRSVP = async () => {

        setUpdating(true);
        setRsvpError("");

        try {

            await api.delete(`/events/${id}/rsvp`);

            setStatus(null);

            await refreshAttendees();

        } catch (error) {

            setRsvpError(
                error.response?.data?.message ||
                "Unable to cancel RSVP."
            );

        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (date) => {

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "full",
            timeStyle: "short",
            timeZone: "Asia/Kolkata"
        });
    };

    if (loading || authLoading) {
        return (
            <>
                <Navbar />
                <main className="details-container">
                    <p>Loading event details...</p>
                </main>
            </>
        );
    }

    if (error || !event) {
        return (
            <>
                <Navbar />
                <main className="details-container">
                    <p>{error || "Event not found."}</p>
                    <Link to="/">Back to explore</Link>
                </main>
            </>
        );
    }

    const hasEnded = new Date(event.endDate) <= new Date();

    return (
        <>
            <Navbar />

            <main className="details-container">

                <Link to="/" className="details-back">
                    <ArrowLeft size={18} />
                    Back to explore
                </Link>

                <section className="details-banner">

                    {event.image && (
                        <img
                            src={event.image}
                            alt=""
                            onError={e => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    )}

                    <div className="details-banner-content">

                        {event.isFeatured && (
                            <span className="details-featured">
                                <Star size={15} />
                                Featured event
                            </span>
                        )}

                        <p>{event.category}</p>

                        <h1>{event.title}</h1>

                    </div>

                </section>

                <div className="details-layout">

                    <div className="details-main">

                        <section className="details-panel">

                            <h2>Event information</h2>

                            <div className="details-info">

                                <CalendarDays size={22} />

                                <div>
                                    <strong>Starts</strong>
                                    <p>{formatDate(event.startDate)}</p>
                                </div>

                            </div>

                            <div className="details-info">

                                <CalendarDays size={22} />

                                <div>
                                    <strong>Ends</strong>
                                    <p>{formatDate(event.endDate)}</p>
                                </div>

                            </div>

                            <div className="details-info">

                                <MapPin size={22} />

                                <div>
                                    <strong>Location</strong>
                                    <p>{event.address}</p>
                                </div>

                            </div>

                            <div className="details-info">

                                <User size={22} />

                                <div>
                                    <strong>Organized by</strong>
                                    <p>
                                        {event.organizer?.name ||
                                            "Unknown organizer"}
                                    </p>
                                </div>

                            </div>

                        </section>

                        <section className="details-panel">

                            <h2>About this event</h2>

                            <p className="details-description">
                                {event.description}
                            </p>

                        </section>

                        {user && attendees && (
                            <section className="details-panel">

                                <h2>
                                    <Users size={22} />
                                    Attendees
                                </h2>

                                <h3>
                                    Going ({attendees.goingCount})
                                </h3>

                                <div className="attendee-list">

                                    {attendees.going.length === 0 && (
                                        <p>No attendees yet.</p>
                                    )}

                                    {attendees.going.map(person => (
                                        <span key={person._id}>
                                            <User size={16} />
                                            {person.user?.name ||
                                                "Unknown user"}
                                        </span>
                                    ))}

                                </div>

                                <h3>
                                    Interested ({attendees.interestedCount})
                                </h3>

                                <div className="attendee-list">

                                    {attendees.interested.length === 0 && (
                                        <p>No interested users yet.</p>
                                    )}

                                    {attendees.interested.map(person => (
                                        <span key={person._id}>
                                            <User size={16} />
                                            {person.user?.name ||
                                                "Unknown user"}
                                        </span>
                                    ))}

                                </div>

                            </section>
                        )}

                    </div>

                    <aside className="details-panel rsvp-panel">

                        <span className="entry-label">
                            Entry price
                        </span>

                        <h2 className="entry-price">
                            {event.price === 0
                                ? "Free"
                                : `₹${event.price}`}
                        </h2>

                        {hasEnded ? (
                            <p>This event has ended.</p>
                        ) : (
                            <>
                                <button
                                    className={`rsvp-button going-button
                                        ${status === "Going"
                                            ? "rsvp-active"
                                            : ""}`}
                                    disabled={updating}
                                    onClick={() => handleRSVP("Going")}
                                >
                                    <Check size={19} />

                                    {status === "Going"
                                        ? "You're going"
                                        : "Going"}
                                </button>

                                <button
                                    className={`rsvp-button interested-button
                                        ${status === "Interested"
                                            ? "interested-active"
                                            : ""}`}
                                    disabled={updating}
                                    onClick={() => handleRSVP("Interested")}
                                >
                                    <Star size={19} />

                                    {status === "Interested"
                                        ? "You're interested"
                                        : "Interested"}
                                </button>
                            </>
                        )}

                        {status && (
                            <button
                                className="cancel-rsvp"
                                disabled={updating}
                                onClick={cancelRSVP}
                            >
                                Cancel RSVP
                            </button>
                        )}

                        {updating && <p>Updating RSVP...</p>}

                        {rsvpError && (
                            <p className="rsvp-error">
                                {rsvpError}
                            </p>
                        )}

                        {!user && (
                            <p className="rsvp-note">
                                Sign in to participate in this event
                                and view attendees.
                            </p>
                        )}

                        {attendees && (
                            <div className="rsvp-counts">

                                <div>
                                    <strong>
                                        {attendees.goingCount}
                                    </strong>
                                    <span>Going</span>
                                </div>

                                <div>
                                    <strong>
                                        {attendees.interestedCount}
                                    </strong>
                                    <span>Interested</span>
                                </div>

                            </div>
                        )}

                        {user && attendees?.friendsGoingCount > 0 && (
                            <div className="friends-going">
                                <Users size={20} />

                                <div>
                                    <strong>
                                        {attendees.friendsGoingCount}{" "}
                                        {attendees.friendsGoingCount === 1
                                            ? "friend is going"
                                            : "friends are going"}
                                    </strong>

                                    <p>
                                        {attendees.friendsGoing
                                            .map(friend => friend.user.name)
                                            .join(", ")}
                                    </p>
                                </div>
                            </div>
                        )}

                    </aside>


                </div>

            </main>
        </>
    );
}