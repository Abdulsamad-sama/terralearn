"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import { Icon } from "./learner-icons";
import { useLearner } from "./learner-context";
import { Avatar, type LearnerPicture } from "./picture";

const LINKS = [
  { href: "/dashboard", label: "Home" },
  { href: "/library", label: "Learning Library" },
  { href: "/progress", label: "My Progress" },
] as const;

/** The child's top bar: learning links, and their name with Profile, picture and Log out underneath. */
export function LearnerHeader({ name, picture }: { name: string; picture: LearnerPicture }) {
  const pathname = usePathname();
  const router = useRouter();
  const { openPicture } = useLearner();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !box.current?.contains(event.target instanceof Node ? event.target : null)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const active = (href: string) => (href === "/dashboard" ? pathname === href : pathname.startsWith(href));

  return (
    <header className="lhd">
      <div className="lhd-in">
        <Link href="/dashboard" aria-label="TerraLearn home"><Image className="logo" src="/terralearn-logo.png" alt="TerraLearn" width={520} height={121} priority /></Link>
        <nav aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="lme" ref={box}>
          <button type="button" className="lmebtn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Avatar picture={picture} />
            <span className="lmename">{name}</span>
            <Icon name="chevron" />
          </button>
          {open ? (
            <div className="lmenu" role="menu">
              <Link role="menuitem" href="/profile" onClick={() => setOpen(false)}><Icon name="user" />My profile</Link>
              <button role="menuitem" type="button" onClick={() => { setOpen(false); openPicture(); }}><Icon name="camera" />Change my picture</button>
              <hr />
              <button
                role="menuitem"
                type="button"
                onClick={async () => {
                  await authClient.signOut();
                  router.replace("/log-in");
                  router.refresh();
                }}
              >
                <Icon name="logout" />Log out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
