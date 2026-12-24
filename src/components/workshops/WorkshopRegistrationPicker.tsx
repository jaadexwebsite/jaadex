"use client";

import { useState } from "react";
import Link from "next/link";
import { RegistrationNotice } from "@/components/workshops/RegistrationNotice";
import { WorkshopRegisterForm } from "@/components/workshops/WorkshopRegisterForm";
import { workshopWhenWhere } from "@/lib/workshops/format";

type RegistrationWorkshop = {
  id: string;
  title: string;
  date: string | null;
  time: string;
  location: string;
};

type Props = {
  workshops: RegistrationWorkshop[];
  user: { name: string; email: string } | null;
  alreadyRegisteredIds: string[];
  loginUrl: string;
};

export function WorkshopRegistrationPicker({ workshops, user, alreadyRegisteredIds, loginUrl }: Props) {
  const [selectedId, setSelectedId] = useState(workshops[0]?.id ?? "");
  const workshop = workshops.find((item) => item.id === selectedId) ?? workshops[0];

  if (!workshop) {
    return <RegistrationNotice title="No workshop selected">Refresh the page and try again.</RegistrationNotice>;
  }

  return (
    <div className="grid gap-5">
      {workshops.length > 1 && (
        <div className="grid gap-1.5">
          <label htmlFor="workshop-registration-choice" className="text-xs font-black text-[#2b3b78]">
            Choose a workshop
          </label>
          <select
            id="workshop-registration-choice"
            className="w-full rounded-xl border border-navy/70 bg-white px-[13px] py-3 text-ink shadow-[0_1px_1px_rgb(7_7_79/0.25)] outline-none focus:border-navy focus:ring-[3px] focus:ring-navy/20"
            value={workshop.id}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            {workshops.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </div>
      )}

      <div>
        <h2 className="font-display text-[20px] font-bold text-navy">{workshop.title}</h2>
        <p className="mt-1 text-[13px] font-bold text-royal">
          {workshopWhenWhere(workshop.date, workshop.location)}{workshop.time ? ` · ${workshop.time}` : ""}
        </p>
      </div>

      {alreadyRegisteredIds.includes(workshop.id) ? (
        <RegistrationNotice title="You're already registered">
          You already have a seat for this workshop. We&apos;ll contact you at the email or phone number you registered with.
        </RegistrationNotice>
      ) : user ? (
        <WorkshopRegisterForm key={workshop.id} workshopId={workshop.id} user={user} />
      ) : (
        <div className="grid justify-items-start gap-4">
          <p className="text-[14px] leading-[1.6] text-muted">Log in to your JaaDeX account to reserve your seat.</p>
          <Link
            href={loginUrl}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange px-6 py-[13px] text-center font-black text-white shadow-pop-orange transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            Log in to register ↗
          </Link>
        </div>
      )}
    </div>
  );
}
