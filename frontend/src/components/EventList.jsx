import { LoaderCircle, CalendarX, AlertCircle } from "lucide-react";
import EventCard from "./EventCard";
import "./EventList.css";

export default function EventList({
    events = [],
    loading,
    error,
    selectedEvent,
    onSelectEvent
}) {

    if (loading) {
        return (
            <div className="event-list-state">
                <LoaderCircle
                    size={32}
                    className="loading-spinner"
                />
                <h3>Finding nearby events...</h3>
                <p>Discovering experiences around you.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="event-list-state">
                <AlertCircle size={36} color="#dc2626" />
                <h3>Something went wrong</h3>
                <p>{error}</p>
            </div>
        );
    }

    if (events.length === 0) {
        return (
            <div className="event-list-state">
                <CalendarX size={42} />
                <h3>No nearby events found</h3>
                <p>
                    Try increasing your search radius
                    or changing your filters.
                </p>
            </div>
        );
    }

    return (
        <div className="event-list">

            {events.map(event => (
                <EventCard
                    key={event._id}
                    event={event}
                    isSelected={
                        selectedEvent?._id === event._id
                    }
                    onSelectEvent={onSelectEvent}
                />
            ))}

        </div>
    );
}