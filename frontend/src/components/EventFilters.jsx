import { Search, SlidersHorizontal, Star } from "lucide-react";
import { CATEGORIES } from "../constants/categories";
import "./EventFilters.css";

export default function EventFilters({
    filters,
    setFilters
}) {

    const updateFilter = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const resetFilters = () => {
        setFilters({
            search: "",
            radius: 5,
            category: "All",
            dateFilter: "upcoming",
            priceType: "all",
            maxPrice: "",
            featured: false
        });
    };

    return (
        <section className="event-filters">

            <div className="filter-heading">
                <h3>
                    <SlidersHorizontal size={20} />
                    Discover events
                </h3>

                <button
                    className="reset-filters"
                    onClick={resetFilters}
                >
                    Reset filters
                </button>
            </div>

            <div className="event-search">
                <Search size={20} />

                <input
                    type="search"
                    aria-label="Search events"
                    placeholder="Search events, locations, activities..."
                    value={filters.search}
                    onChange={e =>
                        updateFilter("search", e.target.value)
                    }
                />
            </div>

            <div className="filter-grid">

                <label>
                    Category

                    <select
                        value={filters.category}
                        onChange={e =>
                            updateFilter("category", e.target.value)
                        }
                    >
                        <option value="All">All Categories</option>

                        {CATEGORIES.map(category => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Distance

                    <select
                        value={filters.radius}
                        onChange={e =>
                            updateFilter("radius", Number(e.target.value))
                        }
                    >
                        {[5, 10, 15, 20, 50].map(radius => (
                            <option key={radius} value={radius}>
                                Within {radius} km
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Date

                    <select
                        value={filters.dateFilter}
                        onChange={e =>
                            updateFilter("dateFilter", e.target.value)
                        }
                    >
                        <option value="upcoming">All Upcoming</option>
                        <option value="today">Today</option>
                        <option value="tomorrow">Tomorrow</option>
                        <option value="weekend">This Weekend</option>
                    </select>
                </label>

                <label>
                    Price

                    <select
                        value={filters.priceType}
                        onChange={e =>
                            updateFilter("priceType", e.target.value)
                        }
                    >
                        <option value="all">Any Price</option>
                        <option value="free">Free Events</option>
                        <option value="paid">Paid Events</option>
                    </select>
                </label>

                <label>
                    Maximum Price (₹)

                    <input
                        type="number"
                        min="0"
                        placeholder="No limit"
                        value={filters.maxPrice}
                        onChange={e =>
                            updateFilter("maxPrice", e.target.value)
                        }
                    />
                </label>

            </div>

            <label className="featured-filter">

                <input
                    type="checkbox"
                    checked={filters.featured}
                    onChange={e =>
                        updateFilter("featured", e.target.checked)
                    }
                />

                <Star size={17} color="#d97706" />

                Featured events only

            </label>

        </section>
    );
}