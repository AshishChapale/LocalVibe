import { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Compass } from "lucide-react";

import Navbar from "../components/Navbar";
import EventFilters from "../components/EventFilters";
import EventList from "../components/EventList";
import EventMap from "../components/EventMap";
import RecommendedEvents from "../components/RecommendedEvents";

import api from "../services/api";
import "./Home.css";

export default function Home() {

    const [events, setEvents] = useState([]);
    const [userLocation, setUserLocation] = useState(null);
    const [locationError, setLocationError] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [filters, setFilters] = useState({
        search: "",
        radius: 5,
        category: "All",
        dateFilter: "upcoming",
        priceType: "all",
        maxPrice: "",
        featured: false
    });

    const [debouncedSearch, setDebouncedSearch] = useState("");

    const mapRef = useRef(null);

    // Get user's current location
    const detectLocation = () => {

        setLocationError(null);

        const useFallback = (error) => {

            console.error("Geolocation error:", error?.message);
            console.log("Error code:", error?.code);

            setLocationError(
                "Location unavailable. Showing events near Pune instead."
            );

            setUserLocation([18.5204, 73.8567]);
            setSelectedEvent(null);
        };

        if (!navigator.geolocation) {
            useFallback();
            return;
        }

        navigator.geolocation.getCurrentPosition(
            position => {
                setUserLocation([
                    position.coords.latitude,
                    position.coords.longitude
                ]);

                setSelectedEvent(null);
            },
            useFallback,
            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 60000
            }
        );
    };

    useEffect(() => {
        detectLocation();
    }, []);

    // Debounce keyword search
    useEffect(() => {

        const timer = setTimeout(() => {
            setDebouncedSearch(filters.search);
        }, 400);

        return () => clearTimeout(timer);

    }, [filters.search]);

    // Fetch nearby events
    useEffect(() => {

        if (!userLocation) return;

        const controller = new AbortController();

        const fetchEvents = async () => {

            setLoading(true);
            setError(null);
            setSelectedEvent(null);
            setEvents([]);

            try {

                const [lat, lng] = userLocation;

                const params = {
                    lat,
                    lng,
                    radius: filters.radius,
                    category: filters.category,
                    dateFilter: filters.dateFilter,
                    search: debouncedSearch,
                    priceType: filters.priceType,
                    featured: filters.featured
                };

                if (filters.maxPrice !== "") {
                    params.maxPrice = filters.maxPrice;
                }

                const response = await api.get("/events/nearby", {
                    params,
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setEvents(response.data);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch nearby events."
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchEvents();

        return () => controller.abort();

    }, [
        userLocation,
        filters.radius,
        filters.category,
        filters.dateFilter,
        filters.priceType,
        filters.maxPrice,
        filters.featured,
        debouncedSearch
    ]);

    const handleSelectEvent = (event) => {

        setSelectedEvent(event);

        mapRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    };

    return (
        <>
            <Navbar />

            <main className="home-container">

                <section className="home-hero">

                    <div className="hero-content">

                        <span className="hero-tag">
                            <Compass size={16} />
                            Explore your neighborhood
                        </span>

                        <h1>
                            Find your next local experience.
                        </h1>

                        <p>
                            Discover exciting events, meet new people
                            and experience what's happening around you.
                        </p>

                        <div className="hero-location">

                            <MapPin size={18} />

                            <span>
                                {!userLocation
                                    ? "Detecting location..."
                                    : locationError
                                        ? "Exploring Pune"
                                        : "Using your current location"}
                            </span>

                            <button onClick={detectLocation}>
                                <Navigation size={15} />
                                Locate me
                            </button>

                        </div>

                    </div>

                </section>

                {locationError && (
                    <div className="location-warning">
                        {locationError}
                    </div>
                )}

                <RecommendedEvents location={userLocation} />

                <EventFilters
                    filters={filters}
                    setFilters={setFilters}
                />

                <div className="results-heading">

                    <h2>Events near you</h2>

                    {!loading && !error && (
                        <span>
                            {events.length} events within {filters.radius} km
                        </span>
                    )}

                </div>

                <section className="discovery-layout">

                    <div className="discovery-list">

                        <EventList
                            events={events}
                            loading={loading}
                            error={error}
                            selectedEvent={selectedEvent}
                            onSelectEvent={handleSelectEvent}
                        />

                    </div>

                    <div
                        className="discovery-map"
                        ref={mapRef}
                    >

                        <EventMap
                            events={events}
                            userLocation={userLocation}
                            radius={filters.radius}
                            locationError={locationError}
                            selectedEvent={selectedEvent}
                            onSelectEvent={setSelectedEvent}
                        />

                    </div>

                </section>

            </main>
        </>
    );
}