import { NextResponse } from "next/server";
import { formatInTimeZone } from "date-fns-tz";
import { authorized } from "@/lib/auth";
import { dbError, failure } from "@/lib/http";
import { ageOn, isBirthday } from "@/lib/birthdays";

/** Today's birthdays (Vancouver): the owner's and anyone's in Growth. */
export async function GET() {
  try {
    const { db, user } = await authorized();
    const today = formatInTimeZone(
      new Date(),
      "America/Vancouver",
      "yyyy-MM-dd",
    );
    const [profile, contacts] = await Promise.all([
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
    ]);
    dbError(profile.error);
    dbError(contacts.error);
    const own = profile.data?.birthday ?? null;
    return NextResponse.json(
      {
        today,
        owner: isBirthday(own, today)
          ? { name: profile.data?.display_name ?? "", age: ageOn(own!, today) }
          : null,
        people: (contacts.data ?? [])
          .filter((c) => isBirthday(c.birthday, today))
          .map((c) => ({
            id: c.id,
            name: c.name,
            photo: c.photo ?? null,
            age: ageOn(c.birthday!, today),
          })),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return failure(e);
  }
}
