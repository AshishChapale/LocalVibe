import { useState } from "react";
import LocationPicker from "./LocationPicker";
import "./EventForm.css";
import AddressAutocomplete from "./AddressAutocomplete";

const categories = [
    "Music",
    "Sports",
    "Food",
    "Art",
    "Community",
    "Technology",
    "Workshops"
];

function toLocalDateTime(date) {
    if (!date) return "";

    const local = new Date(date);

    local.setMinutes(
        local.getMinutes() - local.getTimezoneOffset()
    );

    return local.toISOString().slice(0, 16);
}

export default function EventForm({
    initialData = null,
    onSubmit,
    submitLabel = "Create Event"
}) {

    const [formData, setFormData] = useState({
        title: initialData?.title || "",
        description: initialData?.description || "",
        category: initialData?.category || "",
        startDate: toLocalDateTime(initialData?.startDate),
        endDate: toLocalDateTime(initialData?.endDate),
        address: initialData?.address || "",
        price: initialData?.price ?? 0,
        image: initialData?.image || ""
    });

    const coordinates = initialData?.location?.coordinates;

    const [position, setPosition] = useState(
        coordinates
            ? [coordinates[1], coordinates[0]]
            : null
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const start = new Date(formData.startDate);
    const handleAddressSelect = (place) => {
        setFormData(prev => ({
            ...prev,
            address: place.address
        }));

        setPosition([place.lat, place.lng]);
    };
    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (
            !formData.title.trim() ||
            !formData.description.trim() ||
            !formData.address.trim() ||
            !formData.category
        ) {
            setError("Please fill all required fields.");
            return;
        }

        if (!position) {
            setError("Please select an event location on the map.");
            return;
        }

        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);
        const now = new Date();

        // Debug date validation
        console.log("Form start date:", formData.startDate);
        console.log("Parsed start date:", start);
        console.log("Current date:", now);
        console.log("Is past:", start < now);

        if (
            !Number.isFinite(start.getTime()) ||
            !Number.isFinite(end.getTime())
        ) {
            setError("Please enter valid dates.");
            return;
        }

        if (end <= start) {
            setError("End date must be after start date.");
            return;
        }

        if (!initialData && start < now) {
            setError("Start date cannot be in the past.");
            return;
        }

        const price = Number(formData.price);

        if (!Number.isFinite(price) || price < 0) {
            setError("Please enter a valid price.");
            return;
        }

        const payload = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            category: formData.category,
            startDate: start.toISOString(),
            endDate: end.toISOString(),
            address: formData.address.trim(),
            price,
            image: formData.image.trim(),

            location: {
                type: "Point",
                coordinates: [
                    position[1],
                    position[0]
                ]
            }
        };

        setLoading(true);

        try {

            await onSubmit(payload);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save event. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            className="event-form"
            onSubmit={handleSubmit}
        >

            <section className="form-section">

                <h2>Basic information</h2>

                <label>Event title *</label>

                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Pune Developers Meetup"
                    maxLength={120}
                    required
                />

                <label>Description *</label>

                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Tell people about your event..."
                    rows={5}
                    maxLength={5000}
                    required
                />

                <label>Category *</label>

                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select category</option>

                    {categories.map(category => (
                        <option
                            key={category}
                            value={category}
                        >
                            {category}
                        </option>
                    ))}
                </select>

            </section>

            <section className="form-section">

                <h2>Date and time</h2>

                <div className="form-grid">

                    <div>
                        <label>Start date and time *</label>

                        <input
                            type="datetime-local"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>End date and time *</label>

                        <input
                            type="datetime-local"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            min={formData.startDate}
                            required
                        />
                    </div>

                </div>

            </section>

            <section className="form-section">

                <h2>Event location</h2>

                <label>Venue address *</label>

                <AddressAutocomplete
                    value={formData.address}
                    onChange={(address) => {
                        setFormData(prev => ({
                            ...prev,
                            address
                        }));
                    }}
                    onSelect={handleAddressSelect}
                />

                <LocationPicker
                    position={position}
                    onChange={setPosition}
                />

            </section>

            <section className="form-section">

                <h2>Pricing and media</h2>

                <label>Entry price (₹) *</label>

                <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                />

                <p className="form-hint">
                    Enter 0 if your event is free.
                </p>

                <label>Event image URL (optional)</label>

                <input
                    type="url"
                    name="image"
                    value={formData.image}
                    onChange={handleChange}
                    placeholder="https://example.com/event.jpg"
                />

                {formData.image && (
                    <img
                        key={formData.image}
                        className="event-image-preview"
                        src={formData.image}
                        alt="Event preview"
                        onError={e => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                )}

            </section>

            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            <button
                type="submit"
                className="event-submit-button"
                disabled={loading}
            >
                {loading ? "Saving event..." : submitLabel}
            </button>

        </form>
    );
}