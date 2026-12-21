import { useState, useEffect } from "react";
import { Search, Users, UserPlus, UserMinus } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import "./People.css";

function People() {
    const [search, setSearch] = useState("");
    const [results, setResults] = useState([]);
    const [following, setFollowing] = useState([]);
    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");

    const fetchFollowing = async () => {
        try {
            const response = await api.get("/users/following");
            setFollowing(response.data);
        } catch (err) {
            setError("Unable to fetch followed users");
        }
    };

    useEffect(() => {
        fetchFollowing();
    }, []);

    useEffect(() => {
        if (search.trim().length < 2) {
            setResults([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setError("");

        const timer = setTimeout(async () => {
            try {
                const response = await api.get("/users/search", {
                    params: { search: search.trim() },
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setResults(response.data);
                }
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError("Unable to search users");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [search]);

    const handleFollow = async (person) => {
        setUpdatingId(person.id);
        setError("");

        try {
            await api.put(`/users/${person.id}/follow`);
            await fetchFollowing();
        } catch (err) {
            setError("Unable to follow user");
        } finally {
            setUpdatingId(null);
        }
    };

    const handleUnfollow = async (person) => {
        setUpdatingId(person.id);
        setError("");

        try {
            await api.delete(`/users/${person.id}/follow`);
            await fetchFollowing();
        } catch (err) {
            setError("Unable to unfollow user");
        } finally {
            setUpdatingId(null);
        }
    };

    const followingIds = new Set(
        following.map(person => person.id)
    );

    const renderPerson = (person) => {
        const isFollowing = followingIds.has(person.id);

        return (
            <div className="person-card" key={person.id}>
                <div className="person-avatar">
                    {person.name
                        .split(" ")
                        .filter(Boolean)
                        .map(word => word[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                </div>

                <div className="person-info">
                    <h3>{person.name}</h3>
                    <p>
                        {isFollowing
                            ? "Following"
                            : "LocalVibe member"}
                    </p>
                </div>

                <button
                    className={
                        isFollowing
                            ? "unfollow-btn"
                            : "follow-btn"
                    }
                    disabled={updatingId !== null}
                    onClick={() =>
                        isFollowing
                            ? handleUnfollow(person)
                            : handleFollow(person)
                    }
                >
                    {isFollowing
                        ? <UserMinus size={16} />
                        : <UserPlus size={16} />}

                    {updatingId === person.id
                        ? "Updating..."
                        : isFollowing
                            ? "Unfollow"
                            : "Follow"}
                </button>
            </div>
        );
    };

    return (
        <>
            <Navbar />

            <main className="people-container">
                <div className="people-header">
                    <Users size={32} />
                    <h1>Discover People</h1>
                    <p>
                        Connect with people and discover
                        events together.
                    </p>
                </div>

                {error && (
                    <p className="people-error">{error}</p>
                )}

                <div className="people-search">
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Search people by name..."
                        value={search}
                        maxLength={100}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {search.trim().length >= 2 && (
                    <section className="people-section">
                        <h2>Search results</h2>

                        {loading ? (
                            <p>Searching...</p>
                        ) : results.length === 0 ? (
                            <p>No users found.</p>
                        ) : (
                            results.map(renderPerson)
                        )}
                    </section>
                )}

                <section className="people-section">
                    <h2>Following ({following.length})</h2>

                    {following.length === 0 ? (
                        <p>You haven't followed anyone yet.</p>
                    ) : (
                        following.map(renderPerson)
                    )}
                </section>
            </main>
        </>
    );
}

export default People;