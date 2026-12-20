import type { ReactNode } from "react";

/** Re-mounts on every navigation, giving a subtle page transition. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="anim-page-in">{children}</div>;
}
