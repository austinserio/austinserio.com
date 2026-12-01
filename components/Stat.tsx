export default function Stat({ value, label, className, labelClassName = "mt-2" }: { value: string; label: string[]; className: string; labelClassName?: string }) {
  return (
    <div>
      <p className={`t-stat ${className}`}>{value}</p>
      <p className={`t-small text-text-secondary ${labelClassName}`}>
        {label.map((line, i) => (
          <span key={line} className="block">
            {i > 0 ? <span className="sr-only"> </span> : null}
            {line}
          </span>
        ))}
      </p>
    </div>
  );
}
