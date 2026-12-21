import L from "leaflet";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
    Circle
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
const defaultIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIconRetina,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});const featuredIcon = L.divIcon({
    className: "featured-map-marker",
    html: `
        <div style="
            background: #f59e0b;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            border: 3px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 3px 10px rgba(0,0,0,0.3);
            color: white;
            font-size: 23px;
        ">
            ★
        </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -24]
});

function RecenterMap({ location }) {
    const map = useMap();

    useEffect(() => {
        if (location) {
            map.setView(location, 11);
        }
    }, [location, map]);

    return null;
}

function FocusEvent({ event }) {
    const map = useMap();

    useEffect(() => {
        if (event) {
            const [lng, lat] = event.location.coordinates;

            map.flyTo([lat, lng], 15, {
                duration: 0.8
            });
        }
    }, [event, map]);

    return null;
}

function EventMarker({ event, selectedEvent, onSelectEvent }) {


    const markerRef = useRef(null);

    useEffect(() => {
        if (selectedEvent?._id === event._id) {
            markerRef.current?.openPopup();
        }
    }, [selectedEvent, event._id]);

    return (
        <Marker
            ref={markerRef}
            icon={event.isFeatured ? featuredIcon : defaultIcon}
            zIndexOffset={event.isFeatured ? 1000 : 0}
            position={[
                event.location.coordinates[1],
                event.location.coordinates[0]
            ]}
            eventHandlers={{
                click: () => onSelectEvent(event)
            }}
        >
            <Popup>
                {event.isFeatured && (
                    <strong>⭐ Featured Event</strong>
                )}

                <h3>{event.title}</h3>

                <p>Category: {event.category}</p>

                <p>
                    {event.price === 0
                        ? "Free"
                        : `₹${event.price}`}
                </p>

                <p>{event.address}</p>

                <Link to={`/events/${event._id}`}>
                    View event details
                </Link>
            </Popup>
        </Marker>
    );
}

function EventMap({
    events = [],
    userLocation,
    radius = 5,
    locationError,
    selectedEvent,
    onSelectEvent = () => { }
}) {
    return (
        <MapContainer
            center={[18.5204, 73.8567]}
            zoom={13}
            style={{
                height: "550px",
                width: "100%",
                borderRadius: "12px"
            }}
        >
            <TileLayer
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            <RecenterMap location={userLocation} />

            <FocusEvent event={selectedEvent} />

            {userLocation && (
                <>
                    <Circle
                        center={userLocation}
                        radius={radius * 1000}
                        pathOptions={{
                            color: "#4f46e5",
                            fillColor: "#6366f1",
                            fillOpacity: 0.1
                        }}
                    />

                    <Marker position={userLocation}>
                        <Popup>
                            {locationError
                                ? "Default search location"
                                : "You are here"}
                        </Popup>
                    </Marker>
                </>
            )}

            {events.map(event => (
                <EventMarker
                    key={event._id}
                    event={event}
                    selectedEvent={selectedEvent}
                    onSelectEvent={onSelectEvent}
                />
            ))}

        </MapContainer>
    );
}

export default EventMap;