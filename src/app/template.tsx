import type { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return <main className="page-enter">{children}</main>;
}
