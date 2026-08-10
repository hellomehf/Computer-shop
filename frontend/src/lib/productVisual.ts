const CATEGORY_EMOJIS: Array<[string, string]> = [
  ['laptop', '💻'],
  ['monitor', '🖥️'],
  ['printer', '🖨️'],
  ['ssd', '💽'],
  ['hdd', '💿'],
  ['storage', '💾'],
  ['ram', '🧠'],
  ['gpu', '🎮'],
  ['graphics', '🎮'],
  ['cpu', '⚙️'],
  ['motherboard', '🔌'],
  ['power supply', '🔋'],
  ['psu', '🔋'],
  ['cooling', '🌀'],
  ['fan', '🌀'],
  ['network', '📡'],
  ['router', '📶'],
  ['cable', '🔌'],
  ['charger', '🔋'],
  ['phone', '📱'],
  ['tablet', '📲'],
  ['camera', '📷'],
  ['speaker', '🔊'],
  ['headphone', '🎧'],
  ['headset', '🎧'],
  ['earbud', '🎧'],
  ['microphone', '🎤'],
  ['console', '🎮'],
  ['computer', '🖥️'],
  ['desktop', '🖥️'],
  ['keyboard', '⌨️'],
  ['mouse', '🖱️'],
  ['accessor', '🧰'],
]

export function categoryDefaultEmoji(name?: string | null): string {
  if (!name) return '📦'
  const n = name.toLowerCase()
  for (const [keyword, emoji] of CATEGORY_EMOJIS) {
    if (n.includes(keyword)) return emoji
  }
  return '📦'
}

export function productDisplayEmoji(
  thumbnailIcon?: string | null,
  categoryName?: string | null,
): string {
  return thumbnailIcon || categoryDefaultEmoji(categoryName)
}
