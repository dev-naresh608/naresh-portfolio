import { useEffect, useState } from 'react';

const format = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Kolkata',
});

// Current time in Ahmedabad, refreshed every 20 seconds.
export const LocalTime = ({ className = '' }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(id);
  }, []);

  return (
    <time dateTime={now.toISOString()} className={`tabular-nums ${className}`}>
      {format.format(now)}
    </time>
  );
};
