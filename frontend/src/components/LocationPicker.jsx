import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMapEvents
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function LocationMarker({ position, onChange }) {

    useMapEvents({
        click(e) {
            const { lat, lng } = e.latlng;

            onChange([lat, lng]);
        }
    });

    return position ? (
        <Marker position={position}>
            <Popup>Selected event location</Popup>
        </Marker>
    ) : null;
}

export default function LocationPicker({ position, onChange }) {

    return (
        <div>
            <p style={{
                color: "#64748b",
                fontSize: "14px",
                marginBottom: "10px"
            }}>
                Click on the map to select your event location.
            </p>

            <MapContainer
                center={position || [18.5204, 73.8567]}
                zoom={13}
                style={{
                    height: "350px",
                    width: "100%",
                    borderRadius: "12px"
                }}
            >
                <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                <LocationMarker
                    position={position}
                    onChange={onChange}
                />

            </MapContainer>

            {position && (
                <p style={{
                    fontSize: "13px",
                    color: "#15803d",
                    marginTop: "10px"
                }}>
                    Location selected: {position[0].toFixed(5)},
                    {" "}{position[1].toFixed(5)}
                </p>
            )}
        </div>
    );
}