import Link from 'next/link';

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    href: string;
  };
}

export function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-[42px]">
      <div className="max-w-2xl">
        <h2 className="text-[32px] md:text-[40px] font-black leading-tight tracking-tight text-ink mb-[12px]">
          {title}
        </h2>
        {description && <p className="text-[18px] text-muted">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex px-[24px] py-[12px] bg-white border border-line rounded-full font-bold text-ink hover:bg-paper transition-colors shrink-0"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
