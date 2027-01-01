import { mode } from '@/lib/auth'
import Marketplace from '@/components/marketplace'
export default function Page() {
  return <Marketplace mode={mode()} />
}
