import { Button } from '@/components/ui/button'

type ErrorStateProps = { message: string; onRetry: () => void }

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 p-8 text-center">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  )
}
