export function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN').format(Number(amount || 0)) + 'đ'
}

export function formatCompact(amount) {
  const num = Number(amount || 0)
  if (num === 0) return ''
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, '') + 'tỷ'
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'tr'
  }
  if (num >= 1_000) {
    return Math.round(num / 1_000) + 'k'
  }
  return String(num)
}

export function toDateStr(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function getTodayStr() {
  const now = new Date()
  return toDateStr(now.getFullYear(), now.getMonth() + 1, now.getDate())
}