import { Button } from "@/components/ui/button";
import { CLASS_STYLES, type PackOption, type Room } from "../../../shared/studio.ts";

export function StudioHero() {
  return (
    <section id="studio" className="border-b py-8 sm:py-10" aria-labelledby="studio-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-primary uppercase">418 Alder Street · Pilates, Yoga &amp; Mobility</p>
          <h1 id="studio-heading" className="mb-3 font-serif text-3xl leading-tight font-normal tracking-tight sm:text-4xl">Quiet neighborhood movement in two sunlit rooms.</h1>
          <p className="mb-5 max-w-prose text-base text-muted-foreground">Cedar Studio is a neighborhood Pilates, Yoga, and Mobility studio with two small-group rooms — Sun Room (10 spots) and Timber Room (6 spots). Check live openings across the week without signing in.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="min-h-11"><a href="#timetable">View weekly timetable</a></Button>
            <span className="text-sm text-muted-foreground">Open daily 06:30–20:30 · Live availability</span>
          </div>
        </div>
        <figure className="overflow-hidden rounded-lg border bg-card p-3" aria-label="Architectural floor plan of Sun Room and Timber Room">
          <svg viewBox="0 0 420 210" className="block h-auto w-full" fill="none" role="img" aria-label="Sun Room holds 10 spots and Timber Room holds 6 spots">
            <rect x="1" y="1" width="418" height="208" rx="8" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
            <rect x="16" y="18" width="234" height="174" rx="6" fill="var(--bg)" stroke="var(--muted)" strokeWidth="1.3" />
            <polygon points="16,18 96,18 52,192 16,192" fill="var(--surface-warm)" opacity="0.7" />
            <polygon points="118,18 182,18 138,192 74,192" fill="var(--surface-warm)" opacity="0.5" />
            <g fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.2">
              {[34, 76, 118, 160, 202].map((x) => <rect key={`s1-${x}`} x={x} y="54" width="32" height="18" rx="2" />)}
              {[34, 76, 118, 160, 202].map((x) => <rect key={`s2-${x}`} x={x} y="92" width="32" height="18" rx="2" />)}
            </g>
            <text x="34" y="40" fill="var(--text)" style={{ fontFamily: "var(--font-head)" }} fontSize="14">Sun Room</text>
            <text x="34" y="174" fill="var(--muted)" style={{ fontFamily: "var(--font-body)" }} fontSize="11">10 spots · South windows &amp; cork floor</text>
            <rect x="266" y="18" width="138" height="174" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.3" />
            <g fill="var(--surface)" stroke="var(--muted)" strokeWidth="1.2">
              {[54, 88, 122].map((y) => <rect key={`t1-${y}`} x="284" y={y} width="44" height="20" rx="2" />)}
              {[54, 88, 122].map((y) => <rect key={`t2-${y}`} x="342" y={y} width="44" height="20" rx="2" />)}
            </g>
            <text x="284" y="40" fill="var(--text)" style={{ fontFamily: "var(--font-head)" }} fontSize="14">Timber Room</text>
            <text x="284" y="174" fill="var(--muted)" style={{ fontFamily: "var(--font-body)" }} fontSize="11">6 spots · Cedar walls</text>
          </svg>
          <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
            <span><strong className="font-semibold text-foreground">16 total spots</strong> across two quiet rooms</span>
            <span>No private member names shown publicly</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

export function RoomsSection({ rooms }: { rooms: readonly Room[] }) {
  return (
    <section id="rooms" className="border-b py-8" aria-labelledby="rooms-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4">
          <h2 id="rooms-heading" className="font-serif text-2xl font-normal sm:text-3xl">Our Rooms</h2>
          <p className="mt-1 text-sm text-muted-foreground">Two small-group spaces kept intentionally intimate so every class has room to breathe.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {rooms.map((room) => (
            <article key={room.id} className="rounded-lg border bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-xl font-normal">{room.name}</h3>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-foreground tabular-nums">{room.capacity} spots</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{room.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ClassStylesSection() {
  return (
    <section id="styles" className="border-b py-8" aria-labelledby="styles-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4">
          <h2 id="styles-heading" className="font-serif text-2xl font-normal sm:text-3xl">Class Styles</h2>
          <p className="mt-1 text-sm text-muted-foreground">Three complementary disciplines taught across both rooms each week.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {CLASS_STYLES.map((style) => (
            <article key={style.name} className="rounded-lg border bg-card p-5">
              <h3 className="font-serif text-xl font-normal">{style.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{style.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PassPacksSection({ packs }: { packs: readonly PackOption[] }) {
  return (
    <section id="packs" className="border-t py-8" aria-labelledby="packs-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5">
          <h2 id="packs-heading" className="font-serif text-2xl font-normal sm:text-3xl">Class Packs</h2>
          <p className="mt-1 text-sm text-muted-foreground">Transparent pass packs paid in person at the studio desk — no online card checkout.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {packs.map((pack) => (
            <article key={pack.id} className={`rounded-lg border p-5 ${pack.featured ? "bg-accent" : "bg-card"}`}>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-xl font-normal">{pack.name}</h3>
                  {pack.featured && <span className="rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-primary">Most chosen</span>}
                </div>
                <span className="font-serif text-2xl tabular-nums">${pack.price}</span>
              </div>
              <p className="mt-2 text-sm text-foreground">{pack.classes} {pack.classes === 1 ? "class" : "classes"} · Valid {pack.validDays} days</p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">{pack.classes === 1 ? "Single visit" : `$${Math.round(pack.price / pack.classes)} per class`}</p>
            </article>
          ))}
        </div>
        <div className="mt-5 rounded-lg border bg-secondary p-5">
          <h3 className="font-serif text-lg font-normal">Studio Pass Notes</h3>
          <div className="mt-2 grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
            <p><strong className="font-semibold text-foreground">In-person payment:</strong> Passes are paid in person at the studio desk with no online checkout.</p>
            <p><strong className="font-semibold text-foreground">Class-date validity:</strong> Pass validity is checked on the date of class.</p>
            <p><strong className="font-semibold text-foreground">6-hour cancellations:</strong> Cancellations at least 6 hours before start are refunded.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
