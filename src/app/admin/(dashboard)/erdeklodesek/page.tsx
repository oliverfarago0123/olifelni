import { desc, eq } from "drizzle-orm";
import { db, leads, listings } from "@/lib/db";
import { emailConfigured } from "@/lib/notify";
import { LeadRow } from "@/components/admin/lead-row";

export default async function LeadsPage() {
  // The listing is joined in so each enquiry links to the exact ad. Titles repeat across
  // listings, so the stored title alone can't tell the owner which one was meant.
  const rows = await db
    .select({
      lead: leads,
      listing: {
        id: listings.id,
        title: listings.title,
        slug: listings.slug,
        kind: listings.kind,
        status: listings.status,
        priceHuf: listings.priceHuf,
      },
    })
    .from(leads)
    .leftJoin(listings, eq(listings.id, leads.listingId))
    .orderBy(desc(leads.createdAt))
    .limit(200);
  const pending = rows.filter((r) => !r.lead.handled).length;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Érdeklődések</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {rows.length} üzenet · {pending} elintézetlen
      </p>

      {!rows.length ? (
        <p className="py-16 text-center text-ink-soft">
          Még nem érkezett üzenet. Amit a látogatók a weboldal űrlapján küldenek, itt jelenik meg.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-rule-soft border-y border-rule-soft">
          {rows.map(({ lead, listing }) => (
            <LeadRow
              key={lead.id}
              lead={{ ...lead, createdAt: lead.createdAt.toISOString() }}
              listing={listing}
            />
          ))}
        </ul>
      )}

      <p className="mt-8 text-[13px] text-ink-soft">
        {emailConfigured
          ? "A weboldal űrlapjáról érkező üzenetek ide kerülnek, és e-mailben is értesítünk róluk."
          : "A weboldal űrlapjáról érkező üzenetek ide kerülnek. Érdemes naponta ránézni — e-mail értesítés jelenleg nincs beállítva."}
      </p>
    </div>
  );
}
