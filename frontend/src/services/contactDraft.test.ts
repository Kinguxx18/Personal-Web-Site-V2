import { afterEach, describe, expect, it, vi } from 'vitest'
import { LIMITS } from '../../shared/contact.ts'
import { DRAFT_KEY, loadDraft, saveDraft } from './contactDraft.ts'

afterEach(() => vi.unstubAllGlobals())

const EMPTY = { name: '', email: '', subject: '', message: '' }
const draft = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'Hi\nthere' }

function stubStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial))
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  })
  return store
}

function stubBlockedStorage() {
  const fail = () => {
    throw new Error('storage blocked')
  }
  vi.stubGlobal('sessionStorage', { getItem: fail, setItem: fail, removeItem: fail })
}

describe('contact draft', () => {
  it('returns an empty draft when nothing is stored', () => {
    stubStorage()
    expect(loadDraft()).toEqual(EMPTY)
  })

  it('restores what was saved', () => {
    stubStorage()
    saveDraft(draft)
    expect(loadDraft()).toEqual(draft)
  })

  it('stores only the four form fields', () => {
    const store = stubStorage()
    saveDraft(draft)
    expect(Object.keys(JSON.parse(store.get(DRAFT_KEY)!)).sort()).toEqual(
      ['email', 'message', 'name', 'subject'],
    )
  })

  it('removes the stored entry when every field is empty', () => {
    const store = stubStorage()
    saveDraft(draft)
    saveDraft(EMPTY)
    expect(store.has(DRAFT_KEY)).toBe(false)
  })

  it('ignores corrupt JSON', () => {
    stubStorage({ [DRAFT_KEY]: '{not json' })
    expect(loadDraft()).toEqual(EMPTY)
  })

  it.each(['null', '[]', '"text"', '5'])('ignores the stored value %s', (raw) => {
    stubStorage({ [DRAFT_KEY]: raw })
    expect(loadDraft()).toEqual(EMPTY)
  })

  it('keeps valid string fields and ignores the rest', () => {
    stubStorage({ [DRAFT_KEY]: JSON.stringify({ name: 'Ada', email: 42, subject: null }) })
    expect(loadDraft()).toEqual({ ...EMPTY, name: 'Ada' })
  })

  it('truncates stored values to the field limits', () => {
    stubStorage({
      [DRAFT_KEY]: JSON.stringify({
        name: 'a'.repeat(LIMITS.name + 50),
        message: 'b'.repeat(LIMITS.message + 50),
      }),
    })
    const loaded = loadDraft()
    expect(loaded.name).toHaveLength(LIMITS.name)
    expect(loaded.message).toHaveLength(LIMITS.message)
  })

  it('does not throw when the storage is blocked', () => {
    stubBlockedStorage()
    expect(() => saveDraft(draft)).not.toThrow()
    expect(loadDraft()).toEqual(EMPTY)
  })

  it('does not throw when there is no sessionStorage at all', () => {
    vi.stubGlobal('sessionStorage', undefined)
    expect(() => saveDraft(draft)).not.toThrow()
    expect(loadDraft()).toEqual(EMPTY)
  })
})
