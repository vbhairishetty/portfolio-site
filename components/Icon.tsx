import type { IconName } from "@/lib/data";

const paths: Record<IconName | "arrow" | "arrowLeft" | "arrowUp" | "copy" | "pin" | "github" | "linkedin" | "file" | "down" | "close", string> = {
  agents: "M12 3v4M12 17v4M5 8l3 2M16 14l3 2M19 8l-3 2M8 14l-3 2M12 9a3 3 0 1 1 0 6a3 3 0 0 1 0-6Z",
  network: "M5 5h4v4H5zM15 5h4v4h-4zM10 15h4v4h-4zM7 9v3h10V9M12 12v3",
  gauge: "M4 16a8 8 0 1 1 16 0M12 16l4-5M12 16h.01",
  check: "M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6zM9 12l2 2l4-4",
  loop: "M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4",
  book: "M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM19 4h-4a2 2 0 0 0-2 2M19 4v14h-6",
  people: "M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6ZM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6",
  arrow: "M7 17L17 7M9 7h8v8",
  arrowLeft: "M15 6l-6 6l6 6",
  arrowUp: "M12 19V5M6 11l6-6l6 6",
  down: "M12 5v14M6 13l6 6l6-6",
  copy: "M9 9h10v10H9zM5 15V5h10",
  pin: "M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11ZM12 12a2 2 0 1 0 0-4a2 2 0 0 0 0 4Z",
  github: "M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2c2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2a4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6c-.6.6-.6 1.2-.5 2V21",
  linkedin: "M4 9h4v11H4zM6 4a2 2 0 1 1 0 4a2 2 0 0 1 0-4ZM12 9h4v1.5a4 4 0 0 1 4 3.5V20h-4v-5a2 2 0 0 0-4 0v5h-4V9",
  close: "M6 6l12 12M18 6L6 18",
  file: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
};

export default function Icon({ name, size = 18, className }: { name: keyof typeof paths; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
