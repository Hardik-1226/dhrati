const eventTypes = ['Pollution', 'Storm', 'Fish Kill', 'Algae Bloom', 'Shipwreck'];

export const mockReports = Array.from({ length: 40 }).map((_, idx) => {
  const latitude = -60 + Math.random() * 120; // -60..60
  const longitude = -150 + Math.random() * 300; // -150..150
  const type = eventTypes[idx % eventTypes.length];
  return {
    id: String(idx + 1),
    userName: `user_${(idx % 9) + 1}`,
    timestamp: Date.now() - idx * 3600 * 1000,
    description: `${type} reported near coordinates (${latitude.toFixed(2)}, ${longitude.toFixed(2)}).`,
    eventType: type,
    sentiment: Math.random() * 2 - 1,
    verified: Math.random() > 0.25,
    location: { latitude, longitude },
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80&auto=format&fit=crop',
    },
  };
});

export const mockEventTypeDistribution = eventTypes.reduce((acc, type, idx) => {
  acc[type] = 5 + idx * 3;
  return acc;
}, {});

