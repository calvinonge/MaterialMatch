import type { ReactNode } from 'react'
import {
  Button,
  Card,
  Heading,
  Text,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui'
import type { State } from '@/lib/types'

export type Actions = {
  state: State
  navigate: (url: string) => void
  post: (path: string, data: unknown) => Promise<State>
  requireUser: (action: () => void) => void
  report: (error: unknown) => void
  now: number
}
export function Modal({
  title,
  description,
  close,
  children,
}: {
  title: string
  description?: string
  close: () => void
  children: ReactNode
}) {
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={!description ? 'sr-only' : ''}>
            {description || title}
          </DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

export function Empty({
  title,
  detail,
  action,
  label,
}: {
  title: string
  detail: string
  action: () => void
  label: string
}) {
  return (
    <Card className="empty">
      <Heading level={2}>{title}</Heading>
      <Text>{detail}</Text>
      <Button onClick={action}>{label}</Button>
    </Card>
  )
}
