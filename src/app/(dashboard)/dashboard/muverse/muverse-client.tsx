import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  type LucideIcon,
  MessageCircle,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const OUTLINE_ON_BLUE =
  "border-on-brand text-on-brand hover:bg-on-brand hover:text-ring focus-visible:ring-on-brand/60";

interface World {
  title: string;
  description: string;
  icon: LucideIcon;
  planet: string;
  hasRing?: boolean;
  page: string;
  href: string;
}

/** The four parts of µVerse, each with the page that covers it today. */
const WORLDS: World[] = [
  {
    title: "Learning",
    description: "Finish tasks and level up",
    icon: BookOpen,
    planet: "bg-on-brand text-ring",
    page: "µJourney",
    href: "/dashboard/mujourney",
  },
  {
    title: "Collaboration",
    description: "Study with a small group",
    icon: Users,
    planet: "bg-warning text-on-brand",
    hasRing: true,
    page: "Learning Circles",
    href: "/dashboard/learning-circle",
  },
  {
    title: "Networking",
    description: "Find people on µLearn",
    icon: Search,
    planet: "bg-brand-purple text-on-brand",
    page: "Search",
    href: "/dashboard/search",
  },
  {
    title: "Community",
    description: "Join what's happening near you",
    icon: CalendarDays,
    planet: "bg-success text-on-brand",
    hasRing: true,
    page: "Events",
    href: "/dashboard/events",
  },
];

const NEXT_STOPS = [
  {
    title: "Talk about it on Discord",
    description: "Connect your account and join the community.",
    icon: MessageCircle,
    label: "Connect Discord",
    href: "/dashboard/connect-discord",
  },
  {
    title: "Explore interest groups",
    description: "Find the people who share your interests.",
    icon: Sparkles,
    label: "Browse groups",
    href: "/dashboard/interest-groups",
  },
];

/** x, y (percent of the scene) and size of each star. */
const STARS = [
  [6, 6, "size-1"],
  [21, 3, "size-0.5"],
  [38, 8, "size-1"],
  [54, 4, "size-0.5"],
  [64, 17, "size-1"],
  [61, 37, "size-1"],
  [97, 8, "size-1"],
  [98, 42, "size-1"],
  [2, 47, "size-1"],
  [96, 74, "size-1"],
  [2, 80, "size-1"],
] as const;

export function MuversePageClient() {
  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[color-mix(in_oklab,var(--brand-blue)_75%,var(--overlay))] to-brand-blue text-on-brand">
        <div aria-hidden="true">
          {STARS.map(([x, y, size]) => (
            <span
              key={`${x}-${y}`}
              className={cn("absolute rounded-full bg-on-brand/70", size)}
              style={{ left: `${x}%`, top: `${y}%` }}
            />
          ))}
        </div>

        <div className="relative grid items-center gap-6 px-5 pt-7 sm:px-9 sm:pt-9 md:grid-cols-[1fr_auto]">
          <div>
            <span className="inline-flex rounded-full bg-on-brand/20 px-3 py-1 text-xs font-semibold">
              Coming soon
            </span>
            <h1 className="mt-3 font-display text-4xl leading-tight font-bold sm:text-5xl">
              Welcome to µVerse
            </h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base">
              A whole new dimension of the µLearn experience is being crafted.
              µVerse is coming soon.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                asChild
                className="bg-on-brand text-ring hover:bg-on-brand/90"
              >
                <Link href="/dashboard">Back to Home</Link>
              </Button>
              <Button asChild variant="outline" className={OUTLINE_ON_BLUE}>
                <Link href="/dashboard/changelog">See what&apos;s new</Link>
              </Button>
            </div>
          </div>
          <div className="grid size-52 place-items-center justify-self-center overflow-hidden rounded-full bg-on-brand lg:size-72">
            <Image
              src="/images/illustrations/rocket.svg"
              alt=""
              width={500}
              height={500}
              priority
              className="size-[95%]"
            />
          </div>
        </div>

        <div className="relative px-5 pt-7 pb-8 sm:px-9">
          <h2 className="font-display text-xl font-bold">
            Four worlds in one place
          </h2>
          <p className="mt-1 text-sm">
            µVerse will bring these together. You can visit each of them today.
          </p>
          <div className="relative mt-6">
            {/* The route between the planets, once they sit in one row. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-x-0 top-11 hidden h-11 w-full overflow-visible text-on-brand/60 lg:block"
            >
              <path
                d="M12.5 100 C22 100 28 0 37.5 0 S53 100 62.5 100 S78 0 87.5 0"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="2 10"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <ul className="relative grid grid-cols-2 gap-x-3 gap-y-6 lg:grid-cols-4">
              {WORLDS.map((world) => (
                <li
                  key={world.title}
                  className="flex flex-col items-center gap-1 text-center odd:pt-7 lg:odd:pt-11"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative grid size-22 place-items-center rounded-full shadow-[inset_-12px_-12px_0_color-mix(in_oklab,var(--overlay)_12%,transparent)]",
                      world.planet,
                    )}
                  >
                    <world.icon className="size-9" />
                    {world.hasRing && (
                      <span className="absolute h-8 w-32 -rotate-[18deg] rounded-[50%] border-4 border-on-brand/70 [clip-path:inset(45%_0_0_0)]" />
                    )}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold">
                    {world.title}
                  </h3>
                  <p className="text-sm">{world.description}</p>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className={cn("mt-1", OUTLINE_ON_BLUE)}
                  >
                    <Link href={world.href}>
                      {world.page}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {NEXT_STOPS.map((stop) => (
          <Card
            key={stop.href}
            className="flex-row flex-wrap items-center gap-4 rounded-2xl p-4 shadow-none"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <stop.icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 basis-44">
              <h2 className="text-base font-semibold text-foreground">
                {stop.title}
              </h2>
              <p className="text-sm text-muted-foreground">
                {stop.description}
              </p>
            </div>
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href={stop.href}>{stop.label}</Link>
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
