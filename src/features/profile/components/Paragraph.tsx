import type { Copy } from '@/data/profile'
import { Placeholder } from '@/shared/components/ui/Placeholder'

export function Paragraph({ copy, className }: { copy: Copy; className?: string }) {
  return (
    <p className={className}>
      {typeof copy === 'string' ? copy : <Placeholder>{copy.owner}</Placeholder>}
    </p>
  )
}
