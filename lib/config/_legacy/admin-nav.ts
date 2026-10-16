import type { UserRole } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Video,
  FolderTree,
  GraduationCap,
  LayoutTemplate,
  ImageIcon,
  Users,
  Mail,
  FileText,
  Activity,
  Settings,
  HelpCircle,
} from "lucide-react";

export type NavGroup = "content" | "organization" | "system";

export type NavItem = {
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
  readonly group: NavGroup;
  readonly roles: readonly UserRole[];
};

export const ADMIN_NAV = [
  { label: "Content",          href: "/admin/content",    icon: BookOpen,       group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Videos",           href: "/admin/videos",     icon: Video,          group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Topics",           href: "/admin/topics",     icon: FolderTree,     group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Courses & Events", href: "/admin/programs",   icon: GraduationCap,  group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Pages",            href: "/admin/pages",      icon: LayoutTemplate, group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Media",            href: "/admin/media",      icon: ImageIcon,      group: "content",      roles: ["ADMIN", "EDITOR"] },
  { label: "Team",             href: "/admin/team",       icon: Users,          group: "organization", roles: ["ADMIN", "EDITOR"] },
  { label: "Subscribers",      href: "/admin/subscribers",icon: Mail,           group: "organization", roles: ["ADMIN"] },
  { label: "Inquiries",        href: "/admin/inquiries",  icon: FileText,       group: "organization", roles: ["ADMIN"] },
  { label: "Users",            href: "/admin/users",      icon: Users,          group: "system",       roles: ["ADMIN"] },
  { label: "Audit Logs",       href: "/admin/audit-logs", icon: Activity,       group: "system",       roles: ["ADMIN"] },
  { label: "Settings",         href: "/admin/settings",   icon: Settings,       group: "system",       roles: ["ADMIN"] },
  { label: "CMS Guide",        href: "/admin/guide",      icon: HelpCircle,     group: "system",       roles: ["ADMIN", "EDITOR"] },
] satisfies readonly NavItem[];
