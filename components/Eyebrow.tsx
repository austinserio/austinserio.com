export default function Eyebrow({ children, className = "text-accent-gold" }: { children: React.ReactNode; className?: string }) {
  return <p className={`t-eyebrow mb-4 ${className}`}>{children}</p>;
}
