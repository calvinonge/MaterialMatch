export type Category = 'Wood' | 'Fabric' | 'Paper'
export type Piece = { length: number; width: number; thickness?: number; gsm?: number; count: number }
export type WindowSlot = { start: string; end: string } // ISO UTC
export type Profile = { name: string; area: string; instructions: string }
export type Material = {
  title: string
  category: Category
  description: string
  defects: string
  handling: string
  photos: string[]
  pieces: Piece[]
  unit: 'lot' | 'pack'
  price: number
  stock: number
  windows: WindowSlot[]
}
export type Listing = Material & {
  sample?: true
  id: string
  supplier: string
  area: string
  available: number
  held: number
  mine: boolean
  status: 'active' | 'paused' | 'expired' | 'sold' | 'held'
  version: number
  created: string
}
export type Pickup = {
  id: string
  listingId: string
  title: string
  photo: string
  supplier: string
  area: string
  buyer: string
  status: 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired' | 'collected' | 'no-show'
  quantity: number
  price: number
  currency: string
  unit: 'lot' | 'pack'
  window: WindowSlot
  expires: string
  instructions?: string
  created: string
}
export type State = {
  listings: Listing[]
  user: string | null
  profile: Profile | null
  saved: string[]
  buying: Pickup[]
  selling: Pickup[]
}
