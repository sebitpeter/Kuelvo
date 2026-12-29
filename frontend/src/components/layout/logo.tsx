import { APP_CONFIG } from "@/config/app";

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M10 8V32M30 8L15 20L30 32"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="5" r="2" fill="#A7F3D0" />
        </svg>
      </div>

      <span className="text-2xl font-bold tracking-tight">
        {APP_CONFIG.name.toLowerCase()}
        <span className="text-primary">.</span>
      </span>
    </div>
  );
}
