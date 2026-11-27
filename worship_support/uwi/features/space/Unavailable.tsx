import Button from "@/ui/Button";
import Icon from "@/ui/Icon";

export default function Unavailable({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="enter-fade flex flex-col items-start gap-4 rounded-md border border-line bg-canvas shadow-resting px-6 py-8">
      <Icon name="lock" className="text-fg-muted" />
      <div>
        <p className="text-title-small text-fg">이 워크스페이스를 볼 수 없어요</p>
        <p className="mt-1 text-body text-fg-muted">{message}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" href="/workspaces">
          전체 워크스페이스로 가기
          <Icon name="arrowRight" size={18} />
        </Button>
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            다시 시도
          </Button>
        ) : null}
      </div>
    </div>
  );
}
