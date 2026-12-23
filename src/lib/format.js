export function formatCurrency(amount) {
  const num = Number(amount) || 0
  return `${new Intl.NumberFormat('uz-UZ').format(Math.round(num))} so'm`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export const STATUS_META = {
  NEW: { label: 'Yangi', tone: 'info' },
  ACCEPTED: { label: 'Qabul qilindi', tone: 'primary' },
  COOKING: { label: 'Tayyorlanmoqda', tone: 'warning' },
  ON_DELIVERY: { label: 'Yetkazilmoqda', tone: 'info' },
  DELIVERED: { label: 'Yetkazildi', tone: 'success' },
  CANCELED: { label: 'Bekor qilindi', tone: 'danger' },
}

export function getStatusMeta(status) {
  return STATUS_META[status] || { label: String(status || "Noma'lum"), tone: 'neutral' }
}
