import Link from "next/link";
import Image from "next/image";
import { PersonSigil } from "@/components/ui/person-sigil";
import { PERSON_TYPE_LABEL } from "@/lib/people/person-type";
import type { PersonType } from "@/generated/prisma/client";

interface PersonCardProps {
  person: {
    displayName: string;
    slug: string;
    shortBio: string | null;
    loreSummary?: string | null;
    avatarUrl?: string | null;
    personType: PersonType;
    appearanceCount: number;
  };
}

/** Unprofiled guests/mentioned → compiled "the rest" entry instead of individual page */
function personHref(p: PersonCardProps["person"]): string {
  const isProfiled = Boolean(p.loreSummary) || Boolean(p.shortBio);
  if (!isProfiled && (p.personType === "guest" || p.personType === "mentioned")) {
    return "/people/the-rest";
  }
  return `/people/${p.slug}`;
}

export function PersonCard({ person }: PersonCardProps) {
  return (
    <Link href={personHref(person)} className="group flex items-start gap-4 border-b border-line-strong py-4">
      {person.avatarUrl ? (
        <Image
          src={person.avatarUrl}
          alt=""
          width={56}
          height={56}
          unoptimized
          className="h-14 w-14 shrink-0 rounded-full border-2 border-ink object-cover"
        />
      ) : (
        <PersonSigil
          slug={person.slug}
          name={person.displayName}
          personType={person.personType}
          size={56}
          decorative
          className="shrink-0 rounded-full border-2 border-ink p-1"
        />
      )}
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-xl font-semibold leading-tight group-hover:text-evidence">{person.displayName}</h3>
        <p className="mt-0.5 text-base text-ink-2">
          {PERSON_TYPE_LABEL[person.personType]}, {person.appearanceCount.toLocaleString("en-US")}{" "}
          {person.appearanceCount === 1 ? "appearance" : "appearances"}
        </p>
        {person.shortBio && <p className="mt-1.5 line-clamp-2 text-[17px] leading-snug">{person.shortBio}</p>}
      </div>
    </Link>
  );
}
