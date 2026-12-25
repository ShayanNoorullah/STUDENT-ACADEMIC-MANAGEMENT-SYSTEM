import React, { useEffect, useState } from "react";

// Counts down to the next final examination window (mid May or early December).
function nextFinals(now = new Date()) {
    const y = now.getFullYear();
    const dates = [new Date(y, 4, 15), new Date(y, 11, 1), new Date(y + 1, 4, 15)];
    return dates.find((d) => d > now);
}

function TimeProfile() {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 60000);
        return () => clearInterval(t);
    }, []);

    const diff = nextFinals(now) - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff / 3600000) % 24);

    return (
        <div>
            <h6 className="mb-0">
                Finals in {days} days {hours} hours
            </h6>
        </div>
    );
}

export default TimeProfile;
