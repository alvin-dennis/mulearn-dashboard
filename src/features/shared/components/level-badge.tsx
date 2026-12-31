import Image from "next/image";

const MAX_LEVEL = 7;

/** The level's badge image with its name. Levels without a number are text. */
export function LevelBadge({ level }: { level: string }) {
  const number = Number(level.match(/\d+/)?.[0] ?? 0);
  return (
    <span className="inline-flex items-center gap-2">
      {number > 0 && (
        <Image
          src={`/images/levels/level${Math.min(number, MAX_LEVEL)}.webp`}
          alt=""
          width={32}
          height={32}
          className="size-8 object-contain"
        />
      )}
      {level}
    </span>
  );
}
