'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  Button,
  Card,
  Badge,
  Alert,
  Input,
  Label,
  Select,
  Textarea,
  Heading,
  Text,
  Photo,
  Form,
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
} from '@/components/ui'
import { money, slot } from '@/lib/format'
import { city, currency, timezone } from '@/lib/market'
import type { Category, Listing, Material, Piece, Profile, State, WindowSlot } from '@/lib/types'
import './supplier.css'

type SupplierProps = {
  state: State
  mode: 'sell' | 'new' | 'edit' | 'duplicate'
  listing?: Listing
  navigate: (path: string) => void
  post: (path: string, data: unknown) => Promise<State>
  preview: (listing: Listing) => ReactNode
  pickups: ReactNode
}
type PieceInput = Record<keyof Required<Piece>, string>
type WindowInput = { date: string; from: string; to: string }
type Draft = Omit<Material, 'pieces' | 'windows' | 'price' | 'stock'> & {
  pieces: PieceInput[]
  windows: WindowInput[]
  price: string
  stock: string
  version?: number
}

function errorMessage(reason: unknown) {
  return reason instanceof Error ? reason.message : 'Could not save changes. Please try again.'
}

const localFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function local(instant: number | string) {
  return localFormatter.format(new Date(instant)).replace(' ', 'T')
}

// Supplier times follow the configured market even on a phone in another time zone.
function utc(day: string, time: string) {
  const wallTime = Date.parse(day + 'T' + time + ':00Z')
  if (!Number.isFinite(wallTime)) throw new Error('Enter a valid pickup date and time.')
  let instant = wallTime
  for (let i = 0; i < 2; i++) instant += wallTime - Date.parse(local(instant) + 'Z')
  if (!Number.isFinite(instant) || local(instant).slice(0, 16) !== day + 'T' + time) {
    throw new Error('Choose another pickup time.')
  }
  return new Date(instant).toISOString()
}

function windowInput(w?: WindowSlot): WindowInput {
  if (!w) return { date: local(Date.now() + 86400000).slice(0, 10), from: '10:00', to: '12:00' }
  return {
    date: local(w.start).slice(0, 10),
    from: local(w.start).slice(11, 16),
    to: local(w.end).slice(11, 16),
  }
}

function pieceInput(p?: Piece): PieceInput {
  return {
    length: String(p?.length ?? ''),
    width: String(p?.width ?? ''),
    thickness: String(p?.thickness ?? ''),
    gsm: String(p?.gsm ?? ''),
    count: String(p?.count ?? 1),
  }
}

function initialDraft(item?: Listing, editing = false): Draft {
  const future = item?.windows.filter((w) => editing || Date.parse(w.start) > Date.now())
  return {
    title: item?.title ?? '',
    category: item?.category ?? 'Wood',
    description: item?.description ?? '',
    defects: item?.defects ?? '',
    handling: item?.handling ?? '',
    photos: item?.photos ?? [],
    unit: item?.unit ?? 'lot',
    price: item ? (item.price / 100).toFixed(2) : '',
    stock: String(item?.stock || 1),
    pieces: item ? item.pieces.map(pieceInput) : [pieceInput()],
    windows: future?.length ? future.map(windowInput) : [windowInput()],
    version: editing ? item?.version : undefined,
  }
}

function recover(key: string, initial: Draft) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null') as Draft | null
    if (
      value &&
      value.version === initial.version &&
      Array.isArray(value.pieces) &&
      Array.isArray(value.photos) &&
      Array.isArray(value.windows)
    )
      return value
  } catch {
    /* The browser may disallow storage. Saving surfaces the warning. */
  }
  return initial
}

function material(draft: Draft): Material {
  if (!draft.photos.length) throw new Error('Add at least one photo of the material.')
  if (!draft.title.trim() || !draft.defects.trim())
    throw new Error('Enter a title and describe any visible defects.')
  const windows = draft.windows.map(({ date, from, to }) => {
    const start = utc(date, from)
    const end = utc(date, to)
    if (end <= start) throw new Error('The end time must be later than the start time on the same day.')
    return { start, end }
  })
  if (!windows.some((w) => Date.parse(w.start) > Date.now())) {
    throw new Error('Add a pickup window that starts in the future.')
  }
  if (new Set(windows.map((w) => w.start)).size !== windows.length) {
    throw new Error('Give each pickup window a different start time.')
  }
  return {
    title: draft.title.trim(),
    category: draft.category,
    description: draft.description.trim(),
    defects: draft.defects.trim(),
    handling: draft.handling.trim(),
    unit: draft.unit,
    photos: draft.photos,
    stock: draft.unit === 'lot' ? 1 : Number(draft.stock),
    price: Math.round(Number(draft.price) * 100),
    pieces: draft.pieces.map((p) => ({
      length: Number(p.length),
      width: Number(p.width),
      count: Number(p.count),
      ...(draft.category === 'Wood' && { thickness: Number(p.thickness) }),
      ...(draft.category === 'Paper' && { gsm: Number(p.gsm) }),
    })),
    windows,
  }
}

function ProfileForm({ state, post, navigate, close }: SupplierProps & { close: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const profile = state.profile
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    const next: Profile = {
      name: String(data.get('name')).trim(),
      area: String(data.get('area')).trim(),
      instructions: String(data.get('instructions')).trim(),
    }
    if (!next.name || !next.area || !next.instructions) {
      setError('Enter your business name, area and pickup instructions.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await post('/api/profile', next)
      close()
      if (!profile) navigate('/new')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Form className="mm-supplier mm-profile" onSubmit={save}>
      <Heading level={1}>{profile ? 'Edit business profile' : 'Set up your workshop'}</Heading>
      <Text>Buyers will see your business name and pickup area on each listing.</Text>
      <Card className="mm-section">
        <Label htmlFor="business">Business name</Label>
        <Input
          id="business"
          name="name"
          autoComplete="organization"
          defaultValue={profile?.name}
          maxLength={120}
          required
        />
        <Label htmlFor="area">Pickup area</Label>
        <Input
          id="area"
          name="area"
          placeholder="e.g. Kallang"
          defaultValue={profile?.area}
          maxLength={120}
          required
        />
        <Label htmlFor="instructions">Private pickup instructions</Label>
        <Textarea
          id="instructions"
          name="instructions"
          rows={4}
          maxLength={2000}
          required
          aria-describedby="instructions-help"
          placeholder="Street address, unit and where to meet"
          defaultValue={profile?.instructions}
        />
        <Text id="instructions-help" className="mm-hint">
          Only buyers you accept can see these instructions. Existing requests keep their original details.
        </Text>
        {error && <Alert role="alert">{error}</Alert>}
        <div className="mm-actions">
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : profile ? 'Save changes' : 'Save and continue'}
          </Button>
          <Button variant="ghost" disabled={busy} onClick={profile ? close : () => navigate('/')}>
            Cancel
          </Button>
        </div>
      </Card>
    </Form>
  )
}

function Inventory({
  state,
  post,
  navigate,
  pickups,
  editProfile,
}: SupplierProps & { editProfile: () => void }) {
  const mine = state.listings.filter((item) => item.mine)
  const [busy, setBusy] = useState('')
  const [failure, setFailure] = useState({ id: '', message: '' })
  async function toggle(item: Listing) {
    setBusy(item.id)
    setFailure({ id: '', message: '' })
    try {
      await post('/api/listings/' + item.id, { action: item.status === 'paused' ? 'relist' : 'pause' })
    } catch (err) {
      setFailure({ id: item.id, message: errorMessage(err) })
    } finally {
      setBusy('')
    }
  }
  return (
    <div className="mm-supplier mm-workshop">
      <div className="mm-row">
        <div>
          <Heading level={1}>{state.profile?.name}</Heading>
          <Text className="mm-hint">
            {state.profile?.area} · {city}
          </Text>
        </div>
        <div className="mm-actions">
          <Button variant="outline" onClick={editProfile}>
            Edit profile
          </Button>
          <Button onClick={() => navigate('/new')}>
            <Plus size={16} /> List materials
          </Button>
        </div>
      </div>
      {pickups}
      <section className="mm-stock" aria-labelledby="inventory-title">
        <Heading level={2} id="inventory-title">
          Inventory ({mine.length})
        </Heading>
        {!mine.length && (
          <Card className="mm-section">
            <Text>Start with a photo, dimensions and a price for your first listing.</Text>
          </Card>
        )}
        {mine.map((item) => {
          const needsWindow = !item.windows.some((w) => Date.parse(w.start) > Date.now())
          const needsStock = item.stock === 0
          const paused = item.status === 'paused'
          return (
            <Card className="mm-item" key={item.id}>
              <Photo src={item.photos[0]} alt="" className="mm-thumb" />
              <div className="mm-info">
                <div className="mm-actions">
                  <Heading level={3}>{item.title}</Heading>
                  <Badge>
                    {item.status === 'sold' ? 'Sold' : item.status[0].toUpperCase() + item.status.slice(1)}
                  </Badge>
                </div>
                <Text>
                  {money(item.price)} / {item.unit} · {item.available} available · {item.held} held
                </Text>
                {(needsStock || needsWindow) && (
                  <Text className="mm-hint">
                    {needsStock ? 'Duplicate to list more stock.' : 'Edit to add a future pickup window.'}
                  </Text>
                )}
              </div>
              <div className="mm-actions">
                <Button size="sm" variant="outline" onClick={() => navigate('/material/' + item.id)}>
                  View
                </Button>
                {!needsStock && (
                  <Button size="sm" variant="outline" onClick={() => navigate('/edit/' + item.id)}>
                    Edit
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => navigate('/duplicate/' + item.id)}>
                  Duplicate
                </Button>
                {!needsStock && !(paused && needsWindow) && (
                  <Button size="sm" variant="secondary" disabled={!!busy} onClick={() => toggle(item)}>
                    {busy === item.id ? 'Saving…' : paused ? 'Relist' : 'Pause'}
                  </Button>
                )}
              </div>
              {failure.id === item.id && <Alert role="alert">{failure.message}</Alert>}
            </Card>
          )
        })}
      </section>
    </div>
  )
}

async function uploadPhoto(file: File) {
  if (file.size > 8 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPEG, PNG or WebP up to 8 MB.')
  }
  const data = new FormData()
  data.append('file', file)
  const response = await fetch('/api/photos', { method: 'POST', body: data })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.url) throw new Error(result?.error || 'Photo upload failed. Try again.')
  return result.url as string
}

function Editor({ state, mode, listing, post, preview, navigate }: SupplierProps) {
  const editing = mode === 'edit'
  const draftKey = 'materialmatch:draft:v1:' + [state.user, mode, listing?.id].join(':')
  const [initial] = useState(() => initialDraft(listing, editing))
  const [draft, setDraft] = useState(() => recover(draftKey, initial))
  const [dirty, setDirty] = useState(draft !== initial)
  const [restored, setRestored] = useState(dirty)
  const [canStore, setCanStore] = useState(true)
  const [retryFiles, setRetryFiles] = useState<File[]>([])
  const [photoError, setPhotoError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [review, setReview] = useState<Material | null>(null)
  const reviewHeader = useRef<HTMLDivElement>(null)
  const held = editing ? (listing?.held ?? 0) : 0
  const locked = held > 0
  const reservations = editing
    ? state.selling.filter(
        (r) => r.listingId === listing?.id && (r.status === 'accepted' || r.status === 'pending')
      )
    : []
  const profile = state.profile!
  const heading = editing ? 'Edit listing' : mode === 'duplicate' ? 'Duplicate listing' : 'List materials'
  const priceLabel = draft.unit === 'lot' ? 'entire lot' : 'pack'
  const countLabel = draft.category === 'Paper' ? 'Sheets' : draft.category === 'Fabric' ? 'Cuts' : 'Pieces'

  useEffect(() => {
    if (!dirty) return
    try {
      localStorage.setItem(draftKey, JSON.stringify(draft))
    } catch {
      queueMicrotask(() => setCanStore(false))
    }
  }, [dirty, draft, draftKey])

  useEffect(() => {
    if (review) reviewHeader.current?.focus()
  }, [review])

  function patch(delta: Partial<Draft>) {
    setDirty(true)
    setDraft((prev) => ({ ...prev, ...delta }))
    setError('')
  }

  function clearDraft() {
    try {
      localStorage.removeItem(draftKey)
    } catch {
      setCanStore(false)
    }
  }

  async function upload(files: File[]) {
    if (uploading || !files.length) return
    setPhotoError('')
    setRetryFiles([])
    if (draft.photos.length + files.length > 8) {
      setPhotoError('You can add up to eight photos. Select fewer files or remove a photo first.')
      return
    }
    setUploading(true)
    let completed = 0
    try {
      for (const file of files) {
        const url = await uploadPhoto(file)
        setDirty(true)
        setDraft((prev) => ({ ...prev, photos: [...prev.photos, url] }))
        completed++
      }
      setError('')
    } catch (err) {
      setPhotoError(errorMessage(err))
      setRetryFiles(files.slice(completed))
    } finally {
      setUploading(false)
    }
  }

  function inspect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (uploading || busy) return
    try {
      setReview(material(draft))
      setError('')
      window.scrollTo(0, 0)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  async function publish() {
    if (!review || busy) return
    setBusy(true)
    setError('')
    try {
      await post(editing ? '/api/listings/' + listing!.id : '/api/listings', {
        ...review,
        version: draft.version,
      })
      clearDraft()
      navigate('/sell')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (review) {
    const sample: Listing = {
      ...review,
      id: listing?.id ?? 'preview',
      supplier: profile.name,
      area: profile.area,
      available: review.stock - held,
      held,
      mine: false,
      status: review.stock === held ? 'held' : 'active',
      version: draft.version ?? 1,
      created: listing?.created ?? new Date().toISOString(),
    }
    return (
      <div>
        <div className="mm-row mm-review" ref={reviewHeader} tabIndex={-1}>
          <Heading level={1}>Listing preview</Heading>
          <div className="mm-actions">
            <Button disabled={busy} variant="outline" onClick={() => setReview(null)}>
              <ArrowLeft /> Back to edit
            </Button>
            <Button loading={busy} onClick={publish}>
              {editing ? 'Save changes' : 'Publish listing'}
            </Button>
          </div>
          {error && <Alert role="alert">{error}</Alert>}
        </div>
        {preview(sample)}
      </div>
    )
  }

  return (
    <Form className="mm-supplier mm-editor" onSubmit={inspect}>
      <div className="mm-row">
        <Heading level={1}>{heading}</Heading>
        <Button variant="ghost" onClick={() => navigate('/sell')} disabled={uploading}>
          <ArrowLeft /> Inventory
        </Button>
      </div>
      {dirty && (
        <div className="mm-row">
          <Text className="mm-hint" role="status">
            {!canStore
              ? 'Draft storage unavailable. Keep this page open.'
              : restored
                ? 'Draft restored on this device.'
                : 'Draft saved on this device.'}
          </Text>
          {restored && (
            <Button
              variant="link"
              size="sm"
              disabled={uploading}
              onClick={() => {
                clearDraft()
                setDirty(false)
                setRestored(false)
                setDraft(initial)
                setError('')
                setPhotoError('')
                setRetryFiles([])
              }}
            >
              Discard restored draft
            </Button>
          )}
        </div>
      )}
      {locked && (
        <Alert>
          Reserved materials, dimensions and pickup windows stay fixed for existing requests. Price changes
          apply to new requests.
        </Alert>
      )}
      {editing && listing?.status === 'paused' && (
        <Alert>This listing will stay paused until you relist it.</Alert>
      )}

      <Card className="mm-section">
        <Heading level={2}>Photos</Heading>
        <Text className="mm-hint" id="photo-help">
          Show the whole {draft.unit} first, then close-ups of any marks. Add up to 8 JPEG, PNG or WebP files,
          8 MB each. Keep pickup addresses out of view.
        </Text>
        {!!draft.photos.length && (
          <div className="mm-photos">
            {draft.photos.map((url, i) => (
              <div key={url + i} className="mm-photo">
                <Photo src={url} alt={'Listing photo ' + (i + 1)} />
                {i === 0 && <Badge>Cover</Badge>}
                <Button
                  variant="outline"
                  size="icon"
                  disabled={uploading}
                  aria-label={'Remove photo ' + (i + 1)}
                  onClick={() => patch({ photos: draft.photos.filter((_, index) => index !== i) })}
                >
                  <X />
                </Button>
              </div>
            ))}
          </div>
        )}
        {draft.photos.length < 8 && (
          <>
            <Label htmlFor="photos">Add photos</Label>
            <Input
              id="photos"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              aria-describedby="photo-help"
              disabled={uploading}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? [])
                e.target.value = ''
                void upload(files)
              }}
            />
          </>
        )}
        {uploading && <Text role="status">Uploading photos…</Text>}
        {photoError && (
          <Alert role="alert">
            <Text>{photoError}</Text>
            {!!retryFiles.length && (
              <Button size="sm" variant="outline" onClick={() => upload(retryFiles)}>
                Retry upload
              </Button>
            )}
          </Alert>
        )}
      </Card>

      <Card className="mm-section">
        <Heading level={2}>Material details</Heading>
        <Label htmlFor="listing-title">Listing title</Label>
        <Input
          id="listing-title"
          required
          value={draft.title}
          maxLength={120}
          placeholder="e.g. Birch plywood panels"
          onChange={(e) => patch({ title: e.target.value })}
        />
        <Label htmlFor="category">Category</Label>
        <Select
          id="category"
          value={draft.category}
          disabled={locked}
          onChange={(e) => patch({ category: e.target.value as Category })}
        >
          <option>Wood</option>
          <option>Fabric</option>
          <option>Paper</option>
        </Select>
        <Label htmlFor="description">Description (optional)</Label>
        <Textarea
          id="description"
          maxLength={3000}
          rows={3}
          value={draft.description}
          onChange={(e) => patch({ description: e.target.value })}
          placeholder="Grade, finish, colour or texture"
        />
        <Label htmlFor="defects">Visible defects</Label>
        <Textarea
          id="defects"
          required
          maxLength={2000}
          value={draft.defects}
          rows={2}
          placeholder="Describe any damage and where it is, or enter “None visible”"
          onChange={(e) => patch({ defects: e.target.value })}
        />
        <Label htmlFor="handling">Handling notes (optional)</Label>
        <Input
          id="handling"
          maxLength={2000}
          value={draft.handling}
          placeholder="e.g. Bring straps for transport"
          onChange={(e) => patch({ handling: e.target.value })}
        />
      </Card>

      <Card className="mm-section">
        <Heading level={2}>Dimensions and price</Heading>
        <Label htmlFor="unit">Sale unit</Label>
        <Select
          id="unit"
          disabled={locked}
          value={draft.unit}
          onChange={(e) => patch({ unit: e.target.value as Draft['unit'] })}
        >
          <option value="lot">Entire lot · all pieces sell together</option>
          <option value="pack">Identical packs · sold individually</option>
        </Select>
        <Text className="mm-hint">
          Enter the contents of {draft.unit === 'lot' ? 'the lot' : 'one pack'}. Use one row per size.
          {draft.category === 'Fabric' && ' Enter the continuous length of one cut.'}
        </Text>
        {draft.pieces.map((piece, i) => {
          const fields: [keyof PieceInput, string][] = [
            ['length', draft.category === 'Fabric' ? 'Cut length (mm)' : 'Length (mm)'],
            ['width', 'Width (mm)'],
          ]
          if (draft.category === 'Wood') fields.push(['thickness', 'Thickness (mm)'])
          if (draft.category === 'Paper') fields.push(['gsm', 'Weight (gsm)'])
          fields.push(['count', countLabel])
          return (
            <div key={i} className="mm-piece" role="group" aria-label={'Size ' + (i + 1)}>
              <div className="mm-fields">
                {fields.map(([key, label]) => {
                  const id = key + '-' + i
                  const integer = key === 'count' || key === 'gsm'
                  return (
                    <div key={key} className="mm-field">
                      <Label htmlFor={id}>{label}</Label>
                      <Input
                        id={id}
                        required
                        disabled={locked}
                        type="number"
                        inputMode={integer ? 'numeric' : 'decimal'}
                        min={integer ? 1 : 0.001}
                        step={integer ? 1 : 0.001}
                        max={key === 'gsm' ? 10000 : 1000000}
                        value={piece[key]}
                        onChange={(e) =>
                          patch({
                            pieces: draft.pieces.map((p, j) =>
                              j === i ? { ...p, [key]: e.target.value } : p
                            ),
                          })
                        }
                      />
                    </div>
                  )
                })}
              </div>
              {!locked && draft.pieces.length > 1 && (
                <Button
                  variant="link"
                  size="sm"
                  aria-label={'Remove size ' + (i + 1)}
                  onClick={() => patch({ pieces: draft.pieces.filter((_, j) => i !== j) })}
                >
                  Remove size
                </Button>
              )}
            </div>
          )
        })}
        {!locked && draft.pieces.length < 100 && (
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => patch({ pieces: [...draft.pieces, pieceInput()] })}
            >
              <Plus /> Add another size
            </Button>
          </div>
        )}
        <div className="mm-price">
          <div className="mm-field">
            <Label htmlFor="price">
              Price per {priceLabel} ({currency})
            </Label>
            <Input
              id="price"
              required
              type="number"
              min="0.01"
              step="0.01"
              max="1000000"
              inputMode="decimal"
              placeholder="0.00"
              value={draft.price}
              onChange={(e) => patch({ price: e.target.value })}
            />
          </div>
          {draft.unit === 'pack' && (
            <div className="mm-field">
              <Label htmlFor="stock">Packs in stock</Label>
              <Input
                id="stock"
                required
                type="number"
                min={Math.max(held, 1)}
                max={1000000}
                step={1}
                inputMode="numeric"
                value={draft.stock}
                onChange={(e) => patch({ stock: e.target.value })}
              />
            </div>
          )}
        </div>
        {!!held && draft.unit === 'pack' && (
          <Text className="mm-hint">Include the {held} held in your total stock.</Text>
        )}
      </Card>

      <Card className="mm-section">
        <Heading level={2}>Pickup windows</Heading>
        <Text className="mm-hint">
          {profile.area} · {city} time. Each window must end on the same day.
        </Text>
        {draft.windows.map((w, i) => {
          const reserved = reservations.find((r) => {
            const when = windowInput(r.window)
            return when.date === w.date && when.from === w.from && when.to === w.to
          })
          return (
            <div key={i} className="mm-piece" role="group" aria-label={'Window ' + (i + 1)}>
              {reserved ? (
                <Text>{slot(reserved.window)} · Reserved</Text>
              ) : (
                <>
                  <div className="mm-window">
                    {(['date', 'from', 'to'] as const).map((field) => (
                      <div className="mm-field" key={field}>
                        <Label htmlFor={field + i}>
                          {field === 'date' ? 'Pickup date' : field === 'from' ? 'Starts' : 'Ends'}
                        </Label>
                        <Input
                          id={field + i}
                          required
                          type={field === 'date' ? 'date' : 'time'}
                          value={w[field]}
                          onChange={(e) =>
                            patch({
                              windows: draft.windows.map((row, j) =>
                                j === i ? { ...row, [field]: e.target.value } : row
                              ),
                            })
                          }
                        />
                      </div>
                    ))}
                  </div>
                  {draft.windows.length > 1 && (
                    <Button
                      variant="link"
                      size="sm"
                      aria-label={'Remove window ' + (i + 1)}
                      onClick={() => patch({ windows: draft.windows.filter((_, j) => j !== i) })}
                    >
                      Remove window
                    </Button>
                  )}
                </>
              )}
            </div>
          )
        })}
        {draft.windows.length < 20 && (
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const last = draft.windows.at(-1)!
                const day = Date.parse(last.date + 'T00:00Z')
                const next = Number.isFinite(day)
                  ? { ...last, date: new Date(day + 86400000).toISOString().slice(0, 10) }
                  : windowInput()
                patch({ windows: [...draft.windows, next] })
              }}
            >
              <Plus /> Add pickup window
            </Button>
          </div>
        )}
      </Card>

      {error && <Alert role="alert">{error}</Alert>}
      <div className="mm-row mm-submit">
        <Text className="mm-hint">Review the buyer view before publishing.</Text>
        <Button size="lg" type="submit" disabled={uploading || busy}>
          Preview listing <ArrowRight />
        </Button>
      </div>
    </Form>
  )
}

export function Supplier(props: SupplierProps) {
  const [editingProfile, setEditingProfile] = useState(false)
  if (!props.state.profile || (props.mode === 'sell' && editingProfile)) {
    return <ProfileForm key={props.state.user} {...props} close={() => setEditingProfile(false)} />
  }
  if (props.mode === 'sell')
    return <Inventory key={props.state.user} {...props} editProfile={() => setEditingProfile(true)} />
  if (props.mode !== 'new' && !props.listing?.mine) {
    return (
      <Alert role="alert">
        Listing unavailable.{' '}
        <Button variant="link" onClick={() => props.navigate('/sell')}>
          Back to inventory
        </Button>
      </Alert>
    )
  }
  return <Editor key={[props.mode, props.listing?.id, props.state.user].join('/')} {...props} />
}
