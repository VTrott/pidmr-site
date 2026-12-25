const API_KEY = import.meta.env.GOOGLE_API_KEY;
const CALENDAR_ID = import.meta.env.CALENDAR_ID;

export const TIMEZONE = "America/New_York";

export function dayParts(date) {
    const parts= new Intl.DateTimeFormat("en-US",{
        timeZone: TIMEZONE, year:"numeric", month:"numeric", day: "numeric"
    }).formatToParts(date);
    const get = (type) => Number(parts.find((p)=> p.type === type).value);
    return { year:get("year"), month:get("month"), day:get("day")};
}

export function dayKey({ year, month, day}){
    return`${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

export function timeLabel(date) {
    return new Intl.DateTimeFormat("en-US",{
        timeZone:TIMEZONE, hour:"numeric",minute:"2-digit"
    }).format(date);
}

export async function getEvents() {
    if(!API_KEY || !CALENDAR_ID) {
        throw new Error("GOOGLE_API_KEY or CALENDAR_ID is missing. Add them to .env (or to the server's environment variables ).")
    }

    const from = new Date();
    from.setDate(1);
    const to = new Date(from);
    to.setMonth(to.getMonth() +3);

    const url =new URL(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events`);
    url.searchParams.set("key",API_KEY);
    url.searchParams.set("singleEvents",true);
    url.searchParams.set("orderBy","startTime");
    url.searchParams.set("timeMin",from.toISOString());
    url.searchParams.set("timeMax",to.toISOString());
    url.searchParams.set("maxResults","250");

    const response = await fetch(url);
    if(!response.ok){
        throw new Error(`Google Calendar said ${response.status}. Check the key and calendar ID in .env`);
    }
    const data = await response.json();

    return data.items.map((item) => ({
        title: item.summary ?? "Class",
        location: item.location ?? "",
        allDay: Boolean(item.start.date),
        start: new Date(item.start.dateTime ?? `${item.start.date}T12:00:00`)
    }));
}