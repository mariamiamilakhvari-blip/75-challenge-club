type LegalSectionProps = {
  title: string;
  text?: string;
  items?: string[];
  // the list comes before the closing sentence ("We may remove content…") unless the text introduces it
  textFirst?: boolean;
};

export const LegalSection = ({ title, text, items = [], textFirst = false }: LegalSectionProps) => {
  const paragraph = text ? <p className="text-sm leading-relaxed text-foreground">{text}</p> : null;

  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {textFirst && paragraph}
      {items.length > 0 && (
        <ul className="space-y-1.5">
          {items.map((item) => (
            <li key={item} className="flex gap-2 text-sm leading-relaxed text-foreground">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-spark" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
      {!textFirst && paragraph}
    </section>
  );
};
