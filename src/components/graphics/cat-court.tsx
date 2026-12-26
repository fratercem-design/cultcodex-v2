import Image from "next/image";

/** Full-width frieze of the nine-cat court. Closes a page above the footer. */
export function CatCourt() {
  return (
    <Image
      src="/images/press/cats.svg"
      alt="Nine crowned cats seated on cushions under a golden moon"
      width={1600}
      height={540}
      className="block h-[clamp(200px,34vw,480px)] w-full bg-press-ink object-cover"
    />
  );
}
