import { useState, useEffect } from "react";
import { MapPin, LoaderCircle } from "lucide-react";
import api from "../services/api";
import "./AddressAutocomplete.css";

export default function AddressAutocomplete({
    value,
    onChange,
    onSelect
}) {
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isOpen || value.trim().length < 3) {
            setSuggestions([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get(
                    "/geocoding/autocomplete",
                    {
                        params: { text: value },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setSuggestions(response.data);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setSuggestions([]);
                    setError("Address search unavailable. Enter manually.");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 500);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [value, isOpen]);

    const handleSelect = (place) => {
        setIsOpen(false);
        setSuggestions([]);
        setError("");
        onSelect(place);
    };

    return (
        <div className="address-autocomplete">
            <div className="address-input-wrapper">
                <input
                    type="text"
                    name="address"
                    value={value}
                    placeholder="Search venue or address..."
                    autoComplete="off"
                    required
                    onChange={(e) => {
                        onChange(e.target.value);
                        setSuggestions([]);
                        setError("");
                        setIsOpen(true);
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            setIsOpen(false);
                        }
                    }}
                    onBlur={() => setIsOpen(false)}
                />

                {loading && (
                    <LoaderCircle
                        size={18}
                        className="address-spinner"
                    />
                )}
            </div>

            {isOpen && suggestions.length > 0 && (
                <div className="address-suggestions">
                    {suggestions.map((place, index) => (
                        <button
                            type="button"
                            key={index}
                            className="address-suggestion"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelect(place)}
                        >
                            <MapPin size={18} />
                            <span>{place.address}</span>
                        </button>
                    ))}
                </div>
            )}

            {error && (
                <small className="address-error">
                    {error}
                </small>
            )}
        </div>
    );
}