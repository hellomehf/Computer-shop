import { describe, expect, it } from 'vitest'
import { categoryDefaultEmoji, productDisplayEmoji } from '@/lib/productVisual'

describe('categoryDefaultEmoji', () => {
  it('maps known category names to their default emoji', () => {
    expect(categoryDefaultEmoji('Computer')).toBe('🖥️')
    expect(categoryDefaultEmoji('Laptop')).toBe('💻')
    expect(categoryDefaultEmoji('Mechanical Keyboards')).toBe('⌨️')
    expect(categoryDefaultEmoji('Gaming Mouse')).toBe('🖱️')
    expect(categoryDefaultEmoji('SSD Drives')).toBe('💽')
    expect(categoryDefaultEmoji('Chargers')).toBe('🔋')
    expect(categoryDefaultEmoji('Headsets')).toBe('🎧')
  })

  it('is case-insensitive', () => {
    expect(categoryDefaultEmoji('KEYBOARD')).toBe('⌨️')
  })

  it('falls back to the box emoji for unknown categories', () => {
    expect(categoryDefaultEmoji('USB Hubs')).toBe('📦')
    expect(categoryDefaultEmoji('')).toBe('📦')
    expect(categoryDefaultEmoji(undefined)).toBe('📦')
    expect(categoryDefaultEmoji(null)).toBe('📦')
  })
})

describe('productDisplayEmoji', () => {
  it('prefers the thumbnail icon over the category default', () => {
    expect(productDisplayEmoji('⌨️', 'Computer')).toBe('⌨️')
  })

  it('falls back to the category default when no thumbnail icon is set', () => {
    expect(productDisplayEmoji(null, 'Laptop')).toBe('💻')
    expect(productDisplayEmoji('', 'Laptop')).toBe('💻')
  })

  it('returns the box emoji when neither is available', () => {
    expect(productDisplayEmoji(null, null)).toBe('📦')
  })
})
