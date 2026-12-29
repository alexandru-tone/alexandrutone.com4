import { ReactNode } from "react";
import SocialLinks from "./SocialLinks";

/** Two columns: a side column (optional extra content, then social links) and the page. */
export default function SideLayout({ side, children }: { side?: ReactNode; children: ReactNode }) {
  return (
    <>
      <div className="col-md-2">
        <div className="side-sticky">
          {side}
          <SocialLinks />
        </div>
      </div>
      <div className="col-md-10">{children}</div>
    </>
  );
}
