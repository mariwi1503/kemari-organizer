import Image from "next/image";

interface LogoMarkProps {
  size?: "sm" | "md" | "lg";
  showSubtitle?: boolean;
}

export function LogoMark({ size = "md", showSubtitle = true }: LogoMarkProps) {
  const dimensions =
    size === "sm"
      ? "h-10 w-10"
      : size === "lg"
        ? "h-16 w-16"
        : "h-12 w-12";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border border-gold/40 bg-ivory shadow-sm ${dimensions}`}
      >
        <Image
          src="/images/logo.png"
          alt="Logo Kemari Wedding Organizer Surabaya"
          fill
          sizes="64px"
          className="object-cover"
          priority
        />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="font-serif text-xl font-semibold tracking-wide text-espresso sm:text-2xl">
          Kemari
        </span>
        {showSubtitle && (
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-gold-dark">
            Wedding Organizer
          </span>
        )}
      </div>
    </div>
  );
}
