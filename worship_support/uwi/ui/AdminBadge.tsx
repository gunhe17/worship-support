import Crown from "@/ui/Crown";

export default function AdminBadge() {
  return (
    <span role="img" aria-label="관리자" title="관리자" className="inline-flex shrink-0 items-center text-accent-text">
      <Crown size={16} />
    </span>
  );
}
