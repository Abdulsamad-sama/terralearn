import type { ReactNode } from "react";
import { LearnerProvider } from "./learner-context";
import { LearnerHeader } from "./learner-header";
import type { LearnerPicture } from "./picture";
import { Icon } from "./learner-icons";

/** The frame around every learner page: header, the video player and the picture changer. */
export function LearnerShell({ name, picture, children }: { name: string; picture: LearnerPicture; children: ReactNode }) {
  return (
    <LearnerProvider picture={picture}>
      <div className="lrn">
        <LearnerHeader name={name} picture={picture} />
        <main className="lmain">{children}</main>
      </div>
    </LearnerProvider>
  );
}

/** Shown in place of the library when the website can't be reached. */
export function LibraryUnavailable() {
  return (
    <div className="lempty" role="status">
      <Icon name="books" />
      <span>The Learning Library is taking a nap. Please try again in a few minutes.</span>
    </div>
  );
}

export function SectionHead({ id, title, intro, children }: { id?: string; title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="lsh">
      <div>
        <h2 id={id}>{title}</h2>
        {intro ? <p>{intro}</p> : null}
      </div>
      {children}
    </div>
  );
}
