import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import Navbar from "../components/Navbar";
import EventForm from "../components/EventForm";
import api from "../services/api";

import "./CreateEvent.css";

export default function CreateEvent() {

    const navigate = useNavigate();

    const handleCreateEvent = async (payload) => {

        const response = await api.post("/events", payload);

        navigate(`/events/${response.data.event._id}`);
    };

    return (
        <>
            <Navbar />

            <main className="create-event-container">

                <Link to="/" className="create-event-back">
                    <ArrowLeft size={18} />
                    Back to explore
                </Link>

                <header className="create-event-header">

                    <h1>Create an event</h1>

                    <p>
                        Bring your community together.
                        Share your event with people nearby.
                    </p>

                </header>

                <EventForm
                    onSubmit={handleCreateEvent}
                    submitLabel="Create Event"
                />

            </main>
        </>
    );
}