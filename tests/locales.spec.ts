import { describe, expect, it } from 'vitest'
import { en, getTranslations, zh, type CostKey } from '../src/client/locales.ts'

const settingsKeys = [
  'settings.title', 'settings.description', 'settings.enabled', 'settings.enabledHint',
  'settings.on', 'settings.off', 'settings.reset', 'settings.invalidNumber',
  'settings.group.flat', 'settings.group.peak', 'settings.group.offpeak',
  'settings.cell.hit', 'settings.cell.miss', 'settings.cell.out', 'settings.fieldsHint',
  'settings.save', 'settings.discard', 'settings.saving', 'settings.failed',
] as const satisfies readonly CostKey[]

describe('client locale registration', () => {
  it.each([['zh', zh], ['en', en]] as const)('provides overlay and settings copy for %s', (locale, dictionary) => {
    const overlay = getTranslations(locale)
    expect(dictionary).toMatchObject(overlay)
    for (const key of settingsKeys) expect(dictionary[key].trim()).not.toBe('')
    expect(Object.keys(overlay).every(key => key.startsWith('overlay.'))).toBe(true)
  })

  it('keeps Chinese as the default and registers distinct English copy', () => {
    expect(getTranslations()['overlay.detail.copyReport']).toBe('复制费用报告')
    expect(getTranslations('en')['overlay.detail.copyReport']).toBe('Copy cost report')
    expect(zh['settings.save']).toBe('保存')
    expect(en['settings.save']).toBe('Save')
  })
})
