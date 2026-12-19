// Post dates are calendar days (YYYY-MM-DD); format them in UTC so the
// visitor's time zone can't shift the day.
export const formatPostDate = (date: string, lng: string): string =>
  new Intl.DateTimeFormat(lng, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
