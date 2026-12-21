import { Link } from "react-router-dom";
import {
    CalendarDays,
    MapPin,
    Star,
    Music,
    Trophy,
    Utensils,
    Palette,
    Users,
    Laptop,
    BookOpen
} from "lucide-react";

import "./EventCard.css";

const categoryIcons = {
    Music: Music,
    Sports: Trophy,
    Food: Utensils,
    Art: Palette,
    Community: Users,
    Technology: Laptop,
    Workshops: BookOpen
};

export default function EventCard({
    event,
    isSelected = false,
    onSelectEvent
}) {

    const CategoryIcon = categoryIcons[event.category] || CalendarDays;

    const formattedDate = new Date(event.startDate)
        .toLocaleString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit",
            timeZone: "Asia/Kolkata"
        });

    return (
        <article
            className={`event-card 
                ${event.isFeatured ? "featured-card" : ""}
                ${isSelected ? "selected-card" : ""}`}
        >

            <div className="event-card-banner">

                {event.image ? (
                    <img
                        src={event.image}
                        alt={event.title}
                        loading="lazy"
                        onError={e => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                ) : null}

                <CategoryIcon size={48} />

                {event.isFeatured && (
                    <span className="featured-badge">
                        <Star size={13} />
                        Featured
                    </span>
                )}

                <span className="price-badge">
                    {event.price === 0
                        ? "Free"
                        : `₹${event.price}`}
                </span>

            </div>

            <div className="event-card-body">

                <span className="event-category">
                    {event.category}
                </span>

                <h3>{event.title}</h3>

                <div className="event-meta">
                    <CalendarDays size={16} />
                    <span>{formattedDate}</span>
                </div>

                <div className="event-meta">
                    <MapPin size={16} />
                    <span>{event.address}</span>
                </div>

                <p className="event-description">
                    {event.description}
                </p>

                <div className="event-card-actions">

                    {onSelectEvent && (
                        <button
                            type="button"
                            className="view-map-btn"
                            onClick={() => onSelectEvent(event)}
                        >
                            <MapPin size={16} />
                            View on map
                        </button>
                    )}

                    <Link
                        to={`/events/${event._id}`}
                        className="view-details-btn"
                    >
                        View details
                    </Link>

                </div>

            </div>

        </article>
    );
}