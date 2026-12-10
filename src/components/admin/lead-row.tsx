"use client";

import { useTransition } from "react";
import Link from "next/link";
import { setLeadHandled } from "@/app/admin/actions";
import { huf } from "@/lib/format";
import { KIND_LABEL, STATUS_LABEL } from "@/lib/labels";

type Lead = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  message: string;
  listingTitle: string | null;
  handled: boolean;
  createdAt: string;
};

type LeadListing = {
  id: string;
  title: string;
  slug: string;
  kind: keyof typeof KIND_LABEL;
  status: keyof typeof STATUS_LABEL;
  priceHuf: number;
};

export function LeadRow({ lead, listing }: { lead: Lead; listing: LeadListing | null }) {
  const [pending, start] = useTransition();

  const when = new Date(lead.createdAt).toLocaleString("hu-HU", {
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });

  return (
    <li className={`py-4 ${lead.handled ? "opacity-55" : ""}`}>
      <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="min-w-56 flex-1">
          <p className="font-bold">{lead.name}</p>
          {(listing || lead.listingTitle) && <ListingLine title={lead.listingTitle} listing={listing} />}
          <p className="mt-0.5 text-sm">
            {lead.phone && (
              <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="font-semibold text-brand-ink hover:underline">
                {lead.phone}
              </a>
            )}
            {lead.phone && lead.email && <span className="mx-2 text-rule">·</span>}
            {lead.email && (
              <a href={`mailto:${lead.email}`} className="font-semibold text-brand-ink hover:underline">
                {lead.email}
              </a>
            )}
          </p>
          {lead.message && <p className="mt-1.5 whitespace-pre-line text-sm text-ink-soft">{lead.message}</p>}
        </div>

        <p className="w-32 shrink-0 text-[13px] text-ink-soft">{when}</p>

        <button
          type="button"
          disabled={pending}
          onClick={() => start(() => { void setLeadHandled(lead.id, !lead.handled); })}
          className="shrink-0 rounded-lg border border-rule px-4 py-2 text-sm font-bold hover:bg-sheet disabled:opacity-50"
        >
          {lead.handled ? "Visszanyit" : "Elintézve"}
        </button>
      </div>
    </li>
  );
}

/**
 * Which ad the enquiry was sent from. Several listings share a title, so the title links to
 * that exact listing: the public ad while it's on the site, the edit page once it's hidden
 * (the public page would 404).
 */
function ListingLine({ title, listing }: { title: string | null; listing: LeadListing | null }) {
  const link = "font-semibold text-brand-ink underline decoration-brand/30 underline-offset-2 hover:decoration-brand";

  if (!listing) {
    return (
      <p className="mt-0.5 text-sm text-ink-soft">
        Hirdetés: {title} <span className="text-[13px]">(a hirdetést azóta törölték)</span>
      </p>
    );
  }

  // The title as it was when they wrote; the ad may have been renamed since.
  const shown = title || listing.title;
  const isPublic = listing.status !== "hidden";
  const publicHref = `/${listing.kind === "wheel" ? "felni" : "gumi"}/${listing.slug}`;

  return (
    <p className="mt-0.5 text-sm text-ink-soft">
      {KIND_LABEL[listing.kind]}:{" "}
      {isPublic ? (
        <a href={publicHref} target="_blank" rel="noopener" className={link}>
          {shown}&nbsp;↗
        </a>
      ) : (
        <Link href={`/admin/${listing.id}`} className={link}>{shown}</Link>
      )}
      <span className="mx-1.5 text-rule">·</span>
      {huf(listing.priceHuf)}
      {listing.status !== "active" && (
        <>
          <span className="mx-1.5 text-rule">·</span>
          {STATUS_LABEL[listing.status]}
        </>
      )}
      <span className="mx-1.5 text-rule">·</span>
      <Link href={`/admin/${listing.id}`} className="hover:text-brand-ink hover:underline">
        Szerkesztés
      </Link>
    </p>
  );
}
