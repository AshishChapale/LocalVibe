import { useState, useEffect } from "react";
import {
    User,
    Mail,
    Music,
    Trophy,
    Utensils,
    Palette,
    Users,
    Laptop,
    BookOpen,
    Check,
    Sparkles
} from "lucide-react";

import Navbar from "../components/Navbar";
import api from "../services/api";

import "./Profile.css";

const categories = [
    { name: "Music", icon: Music },
    { name: "Sports", icon: Trophy },
    { name: "Food", icon: Utensils },
    { name: "Art", icon: Palette },
    { name: "Community", icon: Users },
    { name: "Technology", icon: Laptop },
    { name: "Workshops", icon: BookOpen }
];

export default function Profile() {

    const [profile, setProfile] = useState(null);
    const [interests, setInterests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {

        const fetchProfile = async () => {
            try {

                const response = await api.get("/users/profile");

                setProfile(response.data);
                setInterests(response.data.interests || []);

            } catch (error) {
                setError("Unable to load your profile.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

    const toggleInterest = (category) => {

        setSuccess("");
        setError("");

        setInterests(prev =>
            prev.includes(category)
                ? prev.filter(item => item !== category)
                : [...prev, category]
        );
    };

    const handleSave = async () => {

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            const response = await api.patch(
                "/users/interests",
                { interests }
            );

            setInterests(response.data.interests);

            setProfile(prev => ({
                ...prev,
                interests: response.data.interests
            }));

            setSuccess("Your interests have been saved!");

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save interests."
            );

        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <Navbar />

            <main className="profile-container">

                <header className="profile-header">
                    <h1>My Profile</h1>
                    <p>
                        Manage your account and personalize
                        your event discovery experience.
                    </p>
                </header>

                {error && (
                    <p className="profile-error">{error}</p>
                )}

                {loading ? (

                    <p>Loading profile...</p>

                ) : profile && (

                    <>

                        <section className="profile-card">

                            <div className="profile-avatar">
                                {profile.name.charAt(0).toUpperCase()}
                            </div>

                            <h2>{profile.name}</h2>

                            <div className="profile-info">
                                <User size={18} />
                                {profile.name}
                            </div>

                            <div className="profile-info">
                                <Mail size={18} />
                                {profile.email}
                            </div>

                        </section>

                        <section className="profile-card">

                            <div className="interest-heading">
                                <Sparkles size={24} />
                                <h2>Your Interests</h2>
                            </div>

                            <p className="interest-description">
                                Select the categories you enjoy.
                                We'll recommend relevant events
                                happening near you.
                            </p>

                            <div className="interest-grid">

                                {categories.map(({ name, icon: Icon }) => {

                                    const selected =
                                        interests.includes(name);

                                    return (

                                        <button
                                            key={name}
                                            type="button"
                                            disabled={saving}
                                            aria-pressed={selected}
                                            className={
                                                selected
                                                    ? "interest-option selected"
                                                    : "interest-option"
                                            }
                                            onClick={() =>
                                                toggleInterest(name)
                                            }
                                        >
                                            <Icon size={28} />

                                            <span>{name}</span>

                                            {selected && (
                                                <Check
                                                    size={16}
                                                    className="interest-check"
                                                />
                                            )}

                                        </button>

                                    );
                                })}

                            </div>

                            <p className="interest-count">
                                {interests.length} interests selected
                            </p>

                            {success && (
                                <p
                                    className="profile-success"
                                    role="status"
                                >
                                    {success}
                                </p>
                            )}

                            <button
                                className="profile-save"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : "Save Interests"}
                            </button>

                        </section>

                    </>

                )}

            </main>
        </>
    );
}