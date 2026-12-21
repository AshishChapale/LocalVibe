import { useState, useEffect } from "react";
import {
    useParams,
    useNavigate,
    Link
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

import Navbar from "../components/Navbar";
import EventForm from "../components/EventForm";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "./CreateEvent.css";

export default function EditEvent() {

    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchEvent = async () => {

            try {

                const response = await api.get(`/events/${id}`);

                setEvent(response.data);

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch event."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchEvent();

    }, [id]);

    const handleUpdateEvent = async (payload) => {

        await api.patch(`/events/${id}`, payload);

        navigate("/my-events");
    };

    const organizerId =
        event?.organizer?._id || event?.organizer;

    const isOwner =
        event && organizerId === (user?.id || user?._id);

    return (
        <>
            <Navbar />

            <main className="create-event-container">

                <Link
                    to="/my-events"
                    className="create-event-back"
                >
                    <ArrowLeft size={18} />
                    Back to My Events
                </Link>

                <header className="create-event-header">

                    <h1>Edit Event</h1>

                    <p>
                        Update your event information.
                    </p>

                </header>

                {loading ? (

                    <p>Loading event...</p>

                ) : error ? (

                    <p className="form-error">{error}</p>

                ) : !isOwner ? (

                    <p className="form-error">
                        You are not authorized to edit this event.
                    </p>

                ) : (

                    <EventForm
                        key={event._id}
                        initialData={event}
                        onSubmit={handleUpdateEvent}
                        submitLabel="Save Changes"
                    />

                )}

            </main>
        </>
    );
}