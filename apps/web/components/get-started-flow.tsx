"use client";

import React, { useState } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { Container } from "@/components/ui/Container";

const PATHWAYS = {
  student: {
    title: "Learn together at home",
    intro:
      "A parent or guardian is the first step for learners joining from home. They can explore courses with you and help you choose activities that fit your age.",
    steps: [
      "Choose a course that sparks your curiosity.",
      "Try the activity with an adult nearby.",
      "Talk about what you noticed and what you would try next.",
    ],
    action: "Explore STEM courses",
    href: "/courses",
  },
  teacher: {
    title: "Bring your class into the discovery",
    intro:
      "Teachers guide students through practical activities, then connect what they discover to classroom STEM.",
    steps: [
      "Tell us about your class and teaching context.",
      "Coordinate teacher access with TerraLearn.",
      "Invite and support students in hands-on lessons.",
    ],
    action: "Ask about teacher access",
    href: "mailto:hello@terralearn.org?subject=Teacher%20access%20enquiry",
  },
  school: {
    title: "Set up learning across your school",
    intro:
      "A school contact coordinates onboarding for teachers. Teachers then introduce students to the activities and courses.",
    steps: [
      "Choose a school lead to coordinate setup.",
      "Plan which teachers and classes will take part.",
      "Teachers onboard and guide their students.",
    ],
    action: "Discuss school onboarding",
    href: "mailto:hello@terralearn.org?subject=School%20onboarding%20enquiry",
  },
  ngo: {
    title: "Plan an outreach for your community",
    intro:
      "NGOs can bring the free SDG learning experience to children through a local outreach. Share the community you hope to reach in your email to TerraLearn.",
    steps: [
      "Choose the community or area for your outreach.",
      "Coordinate the plan with TerraLearn.",
      "Bring animated SDG stories and practical ideas to local learners.",
    ],
    action: "Ask about community outreach",
    href: "",
  },
} as const;

type RoleKey = keyof typeof PATHWAYS;

export function GetStartedFlow({ initialRole = "" }: { initialRole?: string }) {
  const validInitial = initialRole in PATHWAYS ? (initialRole as RoleKey) : "";
  const [role, setRole] = useState<RoleKey | "">(validInitial);
  const [community, setCommunity] = useState("");

  const selected = role ? PATHWAYS[role] : null;
  const outreachHref = `mailto:hello@terralearn.org?subject=${encodeURIComponent(
    "Community outreach enquiry",
  )}&body=${encodeURIComponent(
    `Community or area: ${community || "[add community or area]"}\n\nI would like to discuss a TerraLearn outreach.`,
  )}`;

  return (
    <section className="bg-paper py-12 sm:py-16">
      <Container>
        {selected ? (
          <div className="max-w-3xl mx-auto rounded-3xl border border-line bg-paper p-6 sm:p-10 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setRole("");
                setCommunity("");
              }}
              className="text-sm font-bold text-ink hover:text-teal transition-colors mb-6 cursor-pointer"
            >
              ← Choose a different path
            </button>

            <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal mb-2">
              YOUR NEXT STEPS
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink">{selected.title}</h2>
            <p className="text-muted mt-3 leading-relaxed">{selected.intro}</p>

            <ol className="my-6 space-y-3">
              {selected.steps.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-3.5 rounded-2xl bg-sky/50 p-4"
                >
                  <span className="w-7 h-7 rounded-full bg-teal text-paper font-extrabold text-xs grid place-items-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-sm text-ink leading-relaxed">{step}</p>
                </li>
              ))}
            </ol>

            {role === "ngo" && (
              <label className="block mb-6">
                <span className="block text-sm font-bold text-ink mb-2">
                  Community or area you plan to reach
                </span>
                <input
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  placeholder="For example, a town, district or community"
                  className="w-full max-w-lg rounded-xl border border-line bg-paper px-4 py-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-teal"
                />
              </label>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={role === "ngo" ? outreachHref : selected.href}
                className={buttonVariants({
                  variant: "default",
                  className: "rounded-full bg-teal text-paper hover:bg-ink px-6 py-3 font-bold text-sm",
                })}
              >
                {selected.action} <span aria-hidden="true" className="text-yellow ml-1">↗</span>
              </a>
              <Link
                href="/contact"
                className="text-sm font-bold text-ink hover:text-teal transition-colors"
              >
                Questions? Talk to TerraLearn <span aria-hidden="true" className="text-teal">↗</span>
              </Link>
            </div>

            <p className="text-xs text-muted border-t border-line pt-4 mt-6 leading-relaxed">
              This guide helps you choose a route. It does not create accounts or save learner
              details. Children should join with support from a parent, teacher or authorised
              organisation.
            </p>
          </div>
        ) : (
          <div>
            <div className="max-w-xl mb-8">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-teal mb-2">
                WHO&apos;S READY TO LEARN?
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold text-ink tracking-tight">
                Pick your <em className="italic font-medium text-teal">starting point.</em>
              </h2>
              <p className="text-muted mt-3">
                Choose the option that best describes how you&apos;ll bring learners to TerraLearn.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {(
                [
                  ["student", "Student or parent", "Learn at home, at your pace."],
                  ["teacher", "Teacher", "Bring hands-on STEM to class."],
                  ["school", "School", "Onboard your teachers and learners."],
                  ["ngo", "NGO or community", "Choose a community for outreach."],
                ] as const
              ).map(([key, title, desc]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRole(key)}
                  className="text-left rounded-[19px] border border-ink/15 bg-paper p-5 transition-all hover:-translate-y-1 hover:shadow-md flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <span className="block text-[17px] font-extrabold text-ink">{title}</span>
                    <p className="text-[13px] text-muted mt-2 mb-4 min-h-[2.75rem]">{desc}</p>
                  </div>
                  <b className="text-xs font-extrabold text-teal">
                    Find your path <span aria-hidden="true">↗</span>
                  </b>
                </button>
              ))}
            </div>

            <p className="text-xs text-muted mt-4">
              Learners ages 5–15 should be supported by a parent or guardian, teacher, school or
              authorised community organisation.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}

