"use client";

interface PdfCardProps {
  filename: string;
  title: string;
  description: string;
  tags: string[];
  category: string;
  onOpen: () => void;
}

export default function PdfCard({
  title,
  description,
  tags,
  category,
  onOpen,
}: PdfCardProps) {
  return (
    <button
      onClick={onOpen}
      className="group flex flex-col rounded-lg border border-border bg-surface p-5 text-left transition-all hover:border-primary hover:bg-surface-hover hover:shadow-lg hover:shadow-primary/10"
    >
      <span className="mb-2 inline-block self-start rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-medium text-primary-light">
        {category}
      </span>
      <h3 className="text-lg font-semibold text-foreground group-hover:text-primary-light">
        {title}
      </h3>
      <p className="mt-1 flex-1 text-sm text-foreground/60">{description}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded bg-background px-2 py-0.5 text-xs text-foreground/50"
          >
            #{tag}
          </span>
        ))}
      </div>
    </button>
  );
}
