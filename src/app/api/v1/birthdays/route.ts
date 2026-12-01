import { NextResponse } from "next/server";
import { formatInTimeZone } from "date-fns-tz";
import { authorized } from "@/lib/auth";
import { dbError, failure } from "@/lib/http";
import { ageOn, birthdayFromTitle, isBirthday } from "@/lib/birthdays";

/** Today's birthdays (Vancouver): the owner's and anyone's in Growth. */
export async function GET() {
  try {
    const { db, user } = await authorized();
    const today = formatInTimeZone(
      new Date(),
      "America/Vancouver",
      "yyyy-MM-dd",
    );
    const [profile, contacts, calendars, events] = await Promise.all([
      db
        .from("profiles")
        .select("display_name,birthday")
        .eq("user_id", user.id)
        .maybeSingle(),
      db
        .from("contacts")
        .select("id,name,photo,birthday")
        .eq("user_id", user.id)
        .is("archived_at", null)
        .limit(1000),
      db
        .from("calendars")
        .select("id,sync_enabled")
        .eq("user_id", user.id)
        .limit(100),
      // Birthdays saved in Google Calendar (all-day "Name's birthday").
      db
        .from("calendar_events")
        .select("calendar_id,title,all_day_start,event_status")
        .eq("user_id", user.id)
        .eq("all_day_start", today)
        .limit(200),
    ]);
    dbError(profile.error);
    dbError(contacts.error);
    dbError(calendars.error);
    dbError(events.error);
    const synced = new Set(
      (calendars.data ?? []).filter((c) => c.sync_enabled).map((c) => c.id),
    );
    const own = profile.data?.birthday ?? null;
    return NextResponse.json(
      {
        today,
        owner: isBirthday(own, today)
          ? { name: profile.data?.display_name ?? "", age: ageOn(own!, today) }
          : null,
        people: (() => {
          const people = (contacts.data ?? [])
            .filter((c) => isBirthday(c.birthday, today))
            .map((c) => ({
              id: c.id,
              name: c.name,
              photo: c.photo ?? null,
              age: ageOn(c.birthday!, today),
            }));
          const known = (name: string) =>
            people.find((p) => p.name.toLowerCase() === name.toLowerCase());
          for (const e of events.data ?? []) {
            if (!synced.has(e.calendar_id) || e.event_status === "cancelled")
              continue;
            const name = birthdayFromTitle(e.title);
            if (!name || known(name)) continue;
            // Someone in Growth with that name brings their photo along.
            const contact = (contacts.data ?? []).find(
              (c) => c.name.toLowerCase() === name.toLowerCase(),
            );
            people.push({
              id: contact?.id ?? `calendar:${name}`,
              name,
              photo: contact?.photo ?? null,
              age: null,
            });
          }
          return people;
        })(),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
