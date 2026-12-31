import type { LearnerView } from "@/lib/learner/view";
import { BADGE_ICONS, Icon } from "./learner-icons";

/** Stories watched, days in a row, days learnt and badges. */
export function StatGrid({ stats }: { stats: LearnerView["stats"] }) {
  const items = [
    { icon: "play", value: stats.watched, label: stats.watched === 1 ? "story watched" : "stories watched" },
    { icon: "flame", value: stats.streak, label: stats.streak === 1 ? "day in a row" : "days in a row" },
    { icon: "calendar", value: stats.days, label: stats.days === 1 ? "day of learning" : "days of learning" },
    { icon: "medal", value: stats.badges, label: stats.badges === 1 ? "badge earned" : "badges earned" },
  ];
  return (
    <div className="lstats">
      {items.map((s) => (
        <div key={s.icon} className="lstat"><Icon name={s.icon} /><b>{s.value}</b><span>{s.label}</span></div>
      ))}
    </div>
  );
}

export function BadgeGrid({ badges, empty }: { badges: LearnerView["badges"]; empty?: string }) {
  if (badges.length === 0) return <p className="lempty"><Icon name="medal" />{empty}</p>;
  return (
    <ul className="lbadges">
      {badges.map((b) => {
        const look = BADGE_ICONS[b.id] ?? { icon: "medal", colour: "blue" };
        return (
          <li key={b.id} className={b.earned ? "lbadge" : "lbadge lock"}>
            <span className={`lmedal c-${look.colour}`}><Icon name={look.icon} /></span>
            <b>{b.name}</b>
            <small>{b.earned ? "Earned" : b.goal}</small>
          </li>
        );
      })}
    </ul>
  );
}
