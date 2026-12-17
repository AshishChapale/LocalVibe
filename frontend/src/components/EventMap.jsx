import { useState, useEffect } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
    Circle
} from "react-leaflet";
import "leaflet/dist/leaflet.css";


function RecenterMap({ location }) {
    const map = useMap();

    useEffect(() => {
        if (location) {
            map.setView(location, 11);
        }
    }, [location, map]);

    return null;
}

function EventMap() {
    const [radius, setRadius] = useState(5);
    const [events, setEvents] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [category, setCategory] = useState("All");
    const [dateFilter, setDateFilter] = useState("upcoming");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [locationError, setLocationError] = useState(null);

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                setUserLocation([latitude, longitude]);

                console.log("User location:", latitude, longitude);
            },
            (error) => {
                setLocationError(
                    "Location unavailable. Showing events near Pune instead."
                );

                setUserLocation([18.5204, 73.8567]);

                console.error("Location error:", error.message);
            }
        );
    }, []);

    useEffect(() => {
        if (!userLocation) return;

        const fetchEvents = async () => {
            setLoading(true);
            setError(null);
            try {
                const [lat, lng] = userLocation;

                const response = await fetch(
                    `http://localhost:5000/api/events/nearby?lat=${lat}&lng=${lng}&radius=${radius}&category=${category}&dateFilter=${dateFilter}`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch nearby events");
                }

                const data = await response.json();

                setEvents(data);
                console.log("Nearby events:", data);

            } catch (error) {
                setError(error.message);
                console.error("Error fetching events:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, [userLocation, radius, category, dateFilter]);
    return (
        <>
            <label>Search Radius: </label>

            <select
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
            >
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={15}>15 km</option>
                <option value={20}>20 km</option>
            </select>

            <label>Category: </label>

            <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
            >
                <option value="All">All Categories</option>
                <option value="Music">Music</option>
                <option value="Sports">Sports</option>
                <option value="Food">Food</option>
                <option value="Art">Art</option>
                <option value="Community">Community</option>
            </select>
            <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
            >
                <option value="All Upcoming">All Upcoming</option>
                <option value="Today">Today</option>
                <option value="Tommorrow">Tommorrow</option>
                <option value="weekend">This Weekend</option>
            </select>

            {loading && (
                <p>Finding events near you...</p>
            )}

            {!loading && error && (
                <p style={{ color: "red" }}>
                    {error}
                </p>
            )}

            {!loading && !error && userLocation && events.length === 0 && (
                <p>No nearby events found. Try changing your filters.</p>
            )}

            {!loading && !error && events.length > 0 && (
                <p>{events.length} nearby events found.</p>
            )}
            {locationError && (
                <p style={{ color: "red" }}>
                    {locationError}
                </p>
            )}

            <MapContainer
                center={[18.5204, 73.8567]}
                zoom={13}
                style={{ height: "500px", width: "100%" }}
            >
                <RecenterMap location={userLocation} />
                {userLocation && (
                    <Circle
                        center={userLocation}
                        radius={radius * 1000}
                        pathOptions={{
                            color: "blue",
                            fillColor: "blue",
                            fillOpacity: 0.1
                        }}
                    />
                )}
                {userLocation && (
                    <Marker position={userLocation}>
                        <Popup>
                            {locationError ? "Default search location" : "You are here"}
                        </Popup>
                    </Marker>
                )}
                <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {events.map((event) => (
                    <Marker
                        key={event._id}
                        position={[
                            event.location.coordinates[1],
                            event.location.coordinates[0]
                        ]}
                    >
                        <Popup>
                            <h3>{event.title}</h3>
                            <p>Category: {event.category}</p>
                            <p>Price: ₹{event.price}</p>
                            <p>{event.description}</p>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </>
    );
}

export default EventMap; 