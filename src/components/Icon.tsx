import type { SVGProps } from "react";

export type IconName =
  | "arrow-left"
  | "arrow-right"
  | "arrow-up-right"
  | "bookmark"
  | "calendar"
  | "check"
  | "chevron-down"
  | "close"
  | "heart"
  | "menu"
  | "minus"
  | "pin"
  | "plus"
  | "search"
  | "trash"
  | "move-up"
  | "move-down";

const paths: Record<IconName, React.ReactNode> = {
  "arrow-left": <path d="m14 18-6-6 6-6" />,
  "arrow-right": <path d="m10 18 6-6-6-6" />,
  "arrow-up-right": <path d="M7 17 17 7M8 7h9v9" />,
  bookmark: <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.8L6 21z" />,
  calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" /></>,
  check: <path d="m5 12 4.2 4.2L19 6.5" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  heart: <path d="M20.4 8.5c0 5.2-8.4 10.2-8.4 10.2S3.6 13.7 3.6 8.5A4.5 4.5 0 0 1 12 6.4a4.5 4.5 0 0 1 8.4 2.1Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  minus: <path d="M5 12h14" />,
  pin: <><path d="M19 10.1c0 5.1-7 10.4-7 10.4S5 15.2 5 10.1a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.1" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  search: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m16 16 4.2 4.2" /></>,
  trash: <><path d="M4 7h16M10 11v6m4-6v6M6.5 7l.8 13h9.4l.8-13M9 7V4h6v3" /></>,
  "move-up": <><path d="m7 11 5-5 5 5M12 6v12" /><path d="M5 20h14" /></>,
  "move-down": <><path d="m7 13 5 5 5-5M12 18V6" /><path d="M5 4h14" /></>,
};

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export function Icon({ name, size = 20, ...props }: Props) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}