import fallbackData from '../../data/clientChat.json'

export const STORAGE_KEY = 'sedap_client_chat_v1'

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const svgToDataUrl = (svg) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

export function createOrderBanner(title, subtitle, badge, c1, c2, emoji) {
  const safeTitle = escapeXml(title)
  const safeSubtitle = escapeXml(subtitle)
  const safeBadge = escapeXml(badge)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="300" viewBox="0 0 560 300">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="560" height="300" rx="22" fill="url(#bg)" />
    <circle cx="470" cy="60" r="105" fill="rgba(255,255,255,0.12)" />
    <circle cx="90" cy="260" r="110" fill="rgba(255,255,255,0.08)" />
    <rect x="24" y="22" width="144" height="30" rx="15" fill="rgba(255,255,255,0.22)" />
    <text x="96" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Barlow, Segoe UI, sans-serif" font-size="12" font-weight="700" letter-spacing="0.6">${safeBadge}</text>
    <circle cx="280" cy="118" r="62" fill="rgba(255,255,255,0.2)" />
    <text x="280" y="142" text-anchor="middle" font-size="64" font-family="Segoe UI Emoji, Apple Color Emoji, sans-serif">${emoji}</text>
    <rect x="24" y="204" width="512" height="74" rx="16" fill="rgba(15,23,42,0.46)" />
    <text x="46" y="236" fill="#FFFFFF" font-family="Barlow, Segoe UI, sans-serif" font-size="21" font-weight="700">${safeTitle}</text>
    <text x="46" y="261" fill="rgba(255,255,255,0.9)" font-family="Barlow, Segoe UI, sans-serif" font-size="14" font-weight="500">${safeSubtitle}</text>
  </svg>`
  return svgToDataUrl(svg)
}

export const BANNER_IMAGES = {
  orderReady: createOrderBanner(
    "Burger va pitsa tayyorlanmoqda",
    "#ORD-8421 · Sous alohida idishda qo'shiladi",
    'TAYYORLANMOQDA',
    '#00B074',
    '#047857',
    '🍔'
  ),
}

export const QUICK_PROMPTS = [
  "Buyurtmam qayerda? 🛵",
  "Yetkazish qancha vaqt oladi?",
  "Taomga qo'shimcha izohim bor",
  "Manzilni o'zgartirmoqchiman 📍",
  "Kuryer bilan bog'lanish kerak",
  "Operator bilan gaplashmoqchiman",
]

export const FAQ_ITEMS = [
  {
    q: 'Buyurtmam qayerda?',
    a: "Buyurtmam #ORD-8421 hozir qaysi bosqichda? Qachon yetib keladi?",
  },
  {
    q: 'Manzilni o‘zgartirish',
    a: "Buyurtmamning yetkazib berish manzilini o'zgartira olamanmi?",
  },
  {
    q: 'Allergiya / tarkib haqida',
    a: "Taom tarkibi va souslar bo'yicha savolim bor edi.",
  },
  {
    q: 'To‘lov turi (naqd / karta)',
    a: "Kuryerga to'lovni karta orqali qilsam bo'ladimi?",
  },
]

export const EMOJI_GROUPS = [
  {
    label: 'Tez-tez ishlatiladigan',
    emojis: ['👍', '❤️', '😊', '🙏', '🔥', '✅', '👌', '😄', '🎉', '💚', '⭐', '🤝'],
  },
  {
    label: 'Taom va yetkazish',
    emojis: ['🍔', '🍕', '🥗', '🍲', '🍟', '🥤', '🍰', '🛵', '📦', '📍', '⏰', '💬'],
  },
]

export const REACTION_CHOICES = ['👍', '❤️', '😂', '😮', '🙏', '🔥']

export const ORDER_STEPS = [
  { key: 'NEW', label: 'Yangi' },
  { key: 'ACCEPTED', label: 'Qabul qilindi' },
  { key: 'COOKING', label: 'Tayyorlanmoqda' },
  { key: 'ON_DELIVERY', label: "Yo'lda" },
  { key: 'DELIVERED', label: 'Yetkazildi' },
]

export function hydrateDemoMessages(raw = fallbackData.messages) {
  const now = Date.now()
  return (raw || []).map((msg) => ({
    ...msg,
    createdAt:
      msg.createdAt || new Date(now - Number(msg.minutesAgo || 0) * 60 * 1000).toISOString(),
    imageUrl: msg.imageUrl || (msg.imageKey ? BANNER_IMAGES[msg.imageKey] : undefined),
    reactions: msg.reactions || {},
  }))
}

export function normalizeServerMessage(msg, currentUserId) {
  const isCustomer =
    msg.senderRole === 'customer' ||
    (currentUserId != null && msg.senderId === currentUserId)
  return {
    id: msg.id ?? `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderRole: isCustomer ? 'customer' : 'restaurant',
    senderName: msg.sender?.name || msg.senderName || (isCustomer ? undefined : 'Sedap Operator'),
    type: msg.type || 'text',
    text: msg.text || '',
    imageUrl: msg.imageUrl,
    imageCaption: msg.imageCaption,
    fileName: msg.fileName,
    fileSize: msg.fileSize,
    orderSnapshot: msg.orderSnapshot,
    replyTo: msg.replyTo || null,
    createdAt: msg.createdAt || new Date().toISOString(),
    status: msg.readAt ? 'read' : 'delivered',
    reactions: msg.reactions || {},
  }
}

export function formatTime(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function formatDateLabel(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Bugun'
  if (d.toDateString() === yesterday.toDateString()) return 'Kecha'
  return d.toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'long',
  })
}

export function getOrderTotal(order) {
  if (!order?.items) return 0
  const subtotal = order.items.reduce((sum, i) => sum + i.qty * i.price, 0)
  return subtotal + (order.deliveryFee || 0)
}

export function getRestaurantSmartReply(text, order) {
  const lower = String(text || '').toLowerCase()
  const orderId = order?.id ? `#${String(order.id).replace(/^#/, '')}` : 'buyurtmangiz'

  if (lower.includes('qayerda') || lower.includes('qachon') || lower.includes('vaqt')) {
    return `${orderId} hozir oshxonada tayyorlanmoqda 👨‍🍳 Taxminan 20–25 daqiqada kuryerimiz eshigingizga yetkazadi. Yo'lga chiqqanda xabar beramiz!`
  }
  if (lower.includes('manzil')) {
    return "Albatta! Yangi manzil va mo'ljalni shu yerga yozib yuboring — kuryerimizga darhol yetkazamiz. 📍"
  }
  if (lower.includes('izoh') || lower.includes('sous') || lower.includes('achchiq') || lower.includes('tarkib')) {
    return "Tushunarli! Xohishingizni oshxona jamoamizga darhol yetkazdik, hammasi siz aytgandek tayyorlanadi. ✅"
  }
  if (lower.includes("to'lov") || lower.includes('tolov') || lower.includes('karta') || lower.includes('naqd')) {
    return "Ha, bemalol! Kuryerimizda terminal bor — yetkazish paytida karta yoki naqd to'lov qilishingiz mumkin. 💳"
  }
  if (lower.includes('kuryer') || lower.includes('operator') || lower.includes("bog'lan")) {
    return "Operatorimiz Madina hozir aloqada. Shoshilinch holatda +998 71 200 45 45 raqamiga ham qo'ng'iroq qilishingiz mumkin. 📞"
  }
  if (lower.includes('bekor')) {
    return "Yangi (NEW) holatdagi buyurtmani Buyurtmalarim sahifasidan bekor qilishingiz mumkin. Yordam kerak bo'lsa, buyurtma raqamini yozing! 🙏"
  }
  if (lower.includes('rahmat') || lower.includes('zor') || lower.includes("zo'r")) {
    return "Sizga ham katta rahmat! Sedap'ni tanlaganingizdan xursandmiz. Yoqimli ishtaha! 💚"
  }

  return "Xabaringizni oldik! Operatorimiz 1–2 daqiqa ichida batafsil javob beradi. Sedap'da qolganingiz uchun rahmat! 😊"
}

export function loadCachedChat() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed?.messages)) return parsed
  } catch {
    // Ignore corrupted cache
  }
  return null
}

export function saveCachedChat(messages) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ messages, updatedAt: Date.now() })
    )
  } catch {
    // Ignore quota errors
  }
}
