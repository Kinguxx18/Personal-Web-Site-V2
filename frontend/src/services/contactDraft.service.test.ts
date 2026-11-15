import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadDraft, saveDraft } from './contactDraft.service.ts'

const EMPTY = { name: '', email: '', subject: '', message: '' }
const draft = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'Hi\nthere' }

// The draft is module state, so every test starts from an empty one.
beforeEach(() => saveDraft(EMPTY))
afterEach(() => vi.unstubAllGlobals())

describe('contact draft', () => {
  it('returns an empty draft when nothing was saved', () => {
    expect(loadDraft()).toEqual(EMPTY)
  })

  it('restores what was saved, as when coming back to the Contact page', () => {
    saveDraft(draft)
    expect(loadDraft()).toEqual(draft)
  })

  it('is cleared by saving an empty form, as after a successful send', () => {
    saveDraft(draft)
    saveDraft(EMPTY)
    expect(loadDraft()).toEqual(EMPTY)
  })

  it('is lost when the page is reloaded (the module is evaluated again)', async () => {
    saveDraft(draft)

    vi.resetModules()
    const reloaded = await import('./contactDraft.service.ts')

    expect(reloaded.loadDraft()).toEqual(EMPTY)
  })

  it('never touches the browser storage', () => {
    const forbidden = () => {
      throw new Error('storage must not be used')
    }
    vi.stubGlobal('sessionStorage', { getItem: forbidden, setItem: forbidden, removeItem: forbidden })
    vi.stubGlobal('localStorage', { getItem: forbidden, setItem: forbidden, removeItem: forbidden })

    saveDraft(draft)
    expect(loadDraft()).toEqual(draft)
  })

  it('returns a copy, so editing the result does not change the saved draft', () => {
    saveDraft(draft)
    const loaded = loadDraft()
    loaded.name = 'Changed'
    expect(loadDraft().name).toBe('Ada')
  })

  it('keeps only the four form fields', () => {
    saveDraft({ ...draft, recaptchaToken: 'secret-token' } as typeof draft)
    expect(Object.keys(loadDraft()).sort()).toEqual(['email', 'message', 'name', 'subject'])
  })
})
