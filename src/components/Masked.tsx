/** A heading whose lines rise out of a hidden edge once, when it comes into view (MotionProvider). */
export default function Masked({
  as: Tag = "h2",
  lines,
  className = "",
  id,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  lines: React.ReactNode[];
  className?: string;
  id?: string;
}) {
  return (
    <Tag id={id} data-mask className={`display ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="mask-line" style={{ "--i": i } as React.CSSProperties}>
          <span>{l}</span>
          {i < lines.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
