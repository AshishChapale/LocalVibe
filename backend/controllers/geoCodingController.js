const autocompleteAddress = async (req, res) => {
    try {
        const { text } = req.query;

        if (typeof text !== "string" || text.trim().length < 3 || text.length > 200) {
            return res.status(400).json({
                message: "Enter a valid search address"
            });
        }

        const params = new URLSearchParams({
            text: text.trim(),
            apiKey: process.env.GEOAPIFY_API_KEY,
            filter: "countrycode:in",
            limit: "5",
            format: "json"
        });

        const response = await fetch(
            `https://api.geoapify.com/v1/geocode/autocomplete?${params}`,
            { signal: AbortSignal.timeout(8000) }
        );

        if (!response.ok) {
            return res.status(502).json({
                message: "Geocoding service unavailable"
            });
        }

        const data = await response.json();

        const suggestions = data.results.map(place => ({
            address: place.formatted,
            lat: place.lat,
            lng: place.lon
        }));

        return res.status(200).json(suggestions);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch address suggestions"
        });
    }
};
const reverseGeocode = async (req, res) => {
    try {
        const { lat, lng } = req.query;

        const latitude = Number(lat);
        const longitude = Number(lng);

        if (
            !lat || !lng ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180
        ) {
            return res.status(400).json({
                message: "Invalid coordinates"
            });
        }

        const params = new URLSearchParams({
            lat: String(latitude),
            lon: String(longitude),
            apiKey: process.env.GEOAPIFY_API_KEY,
            format: "json"
        });

        const response = await fetch(
            `https://api.geoapify.com/v1/geocode/reverse?${params}`,
            { signal: AbortSignal.timeout(8000) }
        );

        if (!response.ok) {
            return res.status(502).json({
                message: "Geocoding service unavailable"
            });
        }

        const data = await response.json();

        if (!data.results?.length) {
            return res.status(404).json({
                message: "Address not found"
            });
        }

        const place = data.results[0];

        return res.status(200).json({
            address: place.formatted,
            lat: latitude,
            lng: longitude
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve address"
        });
    }
};

module.exports = {
    autocompleteAddress,
    reverseGeocode
};