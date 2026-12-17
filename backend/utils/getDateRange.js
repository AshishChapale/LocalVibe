function getDateRange(dateFilter) {
    const now = new Date();

    // Convert to Indian calendar time
    const IST_OFFSET = 330 * 60 * 1000;
    const today = new Date(now.getTime() + IST_OFFSET);

    today.setUTCHours(0, 0, 0, 0);

    const start = new Date(today);
    const end = new Date(today);

    if (dateFilter === "today") {
        end.setUTCDate(end.getUTCDate() + 1);
    }

    else if (dateFilter === "tomorrow") {
        start.setUTCDate(start.getUTCDate() + 1);
        end.setUTCDate(end.getUTCDate() + 2);
    }

    else if (dateFilter === "weekend") {
        const day = today.getUTCDay();

        const daysUntilSaturday = day === 0 ? -1 : 6 - day;

        start.setUTCDate(today.getUTCDate() + daysUntilSaturday);

        end.setUTCDate(start.getUTCDate() + 2);
    }

    else {
        return null;
    }

    // Convert boundaries back to UTC
    return {
        start: new Date(start.getTime() - IST_OFFSET),
        end: new Date(end.getTime() - IST_OFFSET)
    };
}

module.exports = getDateRange;