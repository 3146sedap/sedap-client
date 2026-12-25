import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, MessageCircle, X } from 'lucide-react'
import ChatComposer from '../components/chat/ChatComposer'
import ChatHeader from '../components/chat/ChatHeader'
import ChatMessageList from '../components/chat/ChatMessageList'
import SupportSidebar from '../components/chat/SupportSidebar'
import {
  STORAGE_KEY,
  formatTime,
  getOrderTotal,
  getRestaurantSmartReply,
  hydrateDemoMessages,
  loadCachedChat,
  normalizeServerMessage,
  saveCachedChat,
} from '../components/chat/chatUtils'
import {
  Button,
  Card,
  ErrorState,
  LoadingState,
} from '../components/ui'
import { useAuth } from '../context/AuthContext'
import fallbackData from '../data/clientChat.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'

export default function ChatPage() {
  const { user } = useAuth()

  const [draft, setDraft] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [sending, setSending] = useState(false)
  const [isTyping, setIsTyping] = useState(false)

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [matchCursor, setMatchCursor] = useState(0)

  const [mobileInfoOpen, setMobileInfoOpen] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [toast, setToast] = useState(null)

  const toastTimerRef = useRef(null)
  const replyTimersRef = useRef([])

  const showToast = useCallback((msg) => {
    setToast(msg)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  // Load customer's conversation via /chat/my (falls back cleanly to demo JSON when backend is offline)
  const { data, loading, error, refetch, setData } = useApi(async () => {
    try {
      const chatRes = await api.get('/chat/my')
      const rawMessages = Array.isArray(chatRes?.messages)
        ? chatRes.messages
        : Array.isArray(chatRes?.items)
          ? chatRes.items
          : []

      let activeOrder = null
      try {
        const ordersRes = await api.get('/orders/my')
        const orderList = Array.isArray(ordersRes?.items)
          ? ordersRes.items
          : Array.isArray(ordersRes)
            ? ordersRes
            : []
        activeOrder = orderList[0] || null
      } catch {
        // Orders endpoint optional inside chat
      }

      return {
        conversationId: chatRes?.id || chatRes?.conversationId || null,
        messages: rawMessages.map((m) => normalizeServerMessage(m, user?.id)),
        restaurant: fallbackData.restaurant,
        activeOrder,
        isDemo: false,
      }
    } catch (err) {
      if (err instanceof ApiError && err.status !== 404) {
        throw err
      }
      // Backend hali ishga tushirilmagan bo'lsa vaqtinchalik JSON dan foydalanamiz
      const cached = loadCachedChat()
      return {
        conversationId: fallbackData.conversationId,
        messages: cached?.messages || hydrateDemoMessages(fallbackData.messages),
        restaurant: fallbackData.restaurant,
        activeOrder: fallbackData.activeOrder,
        isDemo: true,
      }
    }
  }, [user?.id])

  const messages = useMemo(() => data?.messages || [], [data?.messages])
  const restaurant = data?.restaurant || fallbackData.restaurant
  const activeOrder = data?.activeOrder || null
  const isDemo = Boolean(data?.isDemo)
  const conversationId = data?.conversationId || null
  const userId = user?.id ?? null

  // Save demo history to localStorage
  useEffect(() => {
    if (!isDemo || messages.length === 0) return
    saveCachedChat(messages)
  }, [isDemo, messages])

  // Poll live backend every 10s when connected
  useEffect(() => {
    if (isDemo || !data?.conversationId) return undefined
    const interval = window.setInterval(async () => {
      try {
        const res = await api.get(`/chat/${data.conversationId}/messages`)
        const raw = Array.isArray(res?.items)
          ? res.items
          : Array.isArray(res)
            ? res
            : []
        setData((prev) =>
          prev
            ? {
                ...prev,
                messages: raw.map((m) => normalizeServerMessage(m, user?.id)),
              }
            : prev
        )
      } catch {
        // Silent polling retry on next tick
      }
    }, 10000)
    return () => window.clearInterval(interval)
  }, [isDemo, data?.conversationId, setData, user?.id])

  // Clear timers on unmount
  useEffect(() => {
    const timers = replyTimersRef.current
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  // Close overlays with Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (lightbox) setLightbox(null)
        else if (mobileInfoOpen) setMobileInfoOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightbox, mobileInfoOpen])

  // Search matches
  const matchedIds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return messages
      .filter((m) => (m.text || '').toLowerCase().includes(q))
      .map((m) => m.id)
  }, [messages, searchQuery])

  const activeMatchId =
    matchedIds.length > 0 ? matchedIds[matchCursor % matchedIds.length] : null

  const scheduleDemoReply = useCallback(
    (sentText, sentId) => {
      const tDelivered = window.setTimeout(() => {
        setData((prev) =>
          prev
            ? {
                ...prev,
                messages: prev.messages.map((m) =>
                  m.id === sentId ? { ...m, status: 'delivered' } : m
                ),
              }
            : prev
        )
      }, 450)
      replyTimersRef.current.push(tDelivered)

      const tTyping = window.setTimeout(() => {
        setIsTyping(true)
        setData((prev) =>
          prev
            ? {
                ...prev,
                messages: prev.messages.map((m) =>
                  m.id === sentId ? { ...m, status: 'read' } : m
                ),
              }
            : prev
        )
      }, 900)
      replyTimersRef.current.push(tTyping)

      const tReply = window.setTimeout(() => {
        setIsTyping(false)
        const replyMsg = {
          id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          senderRole: 'restaurant',
          senderName: 'Madina · Operator',
          type: 'text',
          text: getRestaurantSmartReply(sentText, activeOrder),
          createdAt: new Date().toISOString(),
          status: 'read',
          reactions: {},
        }
        setData((prev) =>
          prev ? { ...prev, messages: [...prev.messages, replyMsg] } : prev
        )
      }, 2200)
      replyTimersRef.current.push(tReply)
    },
    [activeOrder, setData]
  )

  const handleSend = useCallback(
    async (payload) => {
      const localMsg = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        senderRole: 'customer',
        type: payload.type || 'text',
        text: payload.text || '',
        imageUrl: payload.imageUrl,
        imageCaption: payload.imageCaption,
        fileName: payload.fileName,
        fileSize: payload.fileSize,
        orderSnapshot: payload.orderSnapshot,
        replyTo: payload.replyTo || null,
        createdAt: new Date().toISOString(),
        status: isDemo ? 'sent' : 'sending',
        reactions: {},
      }

      setDraft('')
      setReplyTo(null)

      if (isDemo) {
        setData((prev) =>
          prev ? { ...prev, messages: [...prev.messages, localMsg] } : prev
        )
        scheduleDemoReply(localMsg.text || localMsg.orderSnapshot?.id || '', localMsg.id)
        return
      }

      setSending(true)
      setData((prev) =>
        prev ? { ...prev, messages: [...prev.messages, localMsg] } : prev
      )

      try {
        const saved = conversationId
          ? await api.post(`/chat/${conversationId}/messages`, {
              text: localMsg.text,
            })
          : await api.post('/chat/my', { text: localMsg.text })

        const normalized = saved?.id
          ? normalizeServerMessage(saved, userId)
          : { ...localMsg, status: 'delivered' }

        setData((prev) =>
          prev
            ? {
                ...prev,
                conversationId:
                  prev.conversationId || saved?.conversationId || null,
                messages: prev.messages.map((m) =>
                  m.id === localMsg.id ? normalized : m
                ),
              }
            : prev
        )
      } catch (err) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                messages: prev.messages.filter((m) => m.id !== localMsg.id),
              }
            : prev
        )
        setDraft(localMsg.text)
        showToast(err?.message || 'Xabar yuborib bo‘lmadi')
      } finally {
        setSending(false)
      }
    },
    [conversationId, isDemo, scheduleDemoReply, setData, showToast, userId]
  )

  const handleSendOrderCard = useCallback(
    (order) => {
      if (!order) return
      const summary = Array.isArray(order.items)
        ? order.items
            .map((i) => `${i.qty || i.quantity || 1}× ${i.name}`)
            .join(', ')
        : 'Buyurtma tafsiloti'
      const total = order.total ?? getOrderTotal(order)
      setMobileInfoOpen(false)
      handleSend({
        type: 'order',
        text: `Buyurtma #${String(order.id).replace(/^#/, '')} bo'yicha yozmoqdaman`,
        orderSnapshot: {
          id: order.id,
          status: order.status,
          summary,
          total,
        },
      })
      showToast('Buyurtma kartasi chatga yuborildi')
    },
    [handleSend, showToast]
  )

  const handleToggleReaction = useCallback(
    (msgId, emoji) => {
      setData((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.map((m) => {
                if (m.id !== msgId) return m
                const current = m.reactions?.[emoji] || 0
                return {
                  ...m,
                  reactions: { ...m.reactions, [emoji]: current > 0 ? 0 : 1 },
                }
              }),
            }
          : prev
      )
    },
    [setData]
  )

  const handleDeleteMessage = useCallback(
    (msgId) => {
      setData((prev) =>
        prev
          ? { ...prev, messages: prev.messages.filter((m) => m.id !== msgId) }
          : prev
      )
      showToast("Xabar o'chirildi")
    },
    [setData, showToast]
  )

  const handleCopy = useCallback(
    (text) => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {})
      }
      showToast('Xabar nusxalandi')
    },
    [showToast]
  )

  const handleExport = useCallback(() => {
    const lines = messages.map((m) => {
      const who = m.senderRole === 'customer' ? user?.name || 'Men' : m.senderName || 'Sedap'
      const body = m.text || m.imageCaption || m.fileName || `[${m.type}]`
      return `[${formatTime(m.createdAt)}] ${who}: ${body}`
    })
    const header = `Sedap Chat — ${restaurant.name}\n${'='.repeat(40)}\n\n`
    const blob = new Blob([header + lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sedap-chat.txt'
    a.click()
    URL.revokeObjectURL(url)
    showToast('Yozishuv yuklab olindi')
  }, [messages, restaurant.name, showToast, user?.name])

  const handleResetDemo = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    setData((prev) =>
      prev
        ? {
            ...prev,
            messages: hydrateDemoMessages(fallbackData.messages),
          }
        : prev
    )
    setIsTyping(false)
    setReplyTo(null)
    setSearchOpen(false)
    setSearchQuery('')
    showToast('Demo suhbat tiklandi')
  }, [setData, showToast])

  if (loading) {
    return (
      <Card>
        <LoadingState message="Chat yuklanmoqda..." />
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <ErrorState message={error} onRetry={refetch} />
      </Card>
    )
  }

  return (
    <div className="w-full min-w-0 max-w-full space-y-3">
      {/* Subtle top strip for Demo indicator */}
      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#F7C604]/40 bg-[#F7C604]/15 px-3.5 py-2 text-xs text-[#6B5400] sm:px-4">
          <p className="min-w-0 font-semibold">
            Demo rejim: backend ulanmagani uchun xabarlar vaqtinchalik{' '}
            <code className="rounded bg-white/70 px-1.5 py-0.5 font-bold">
              localStorage
            </code>{' '}
            da saqlanadi.
          </p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="shrink-0 font-bold underline hover:text-[#464255] cursor-pointer"
          >
            Tiklash
          </button>
        </div>
      )}

      {/* Main chat shell */}
      <div className="relative grid h-[calc(100dvh-160px)] min-h-[540px] max-h-[780px] w-full min-w-0 max-w-full grid-cols-[minmax(0,1fr)] overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.06)] lg:grid-cols-[minmax(0,1fr)_316px]">
        {/* Chat column */}
        <section className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden">
          <ChatHeader
            restaurant={restaurant}
            isTyping={isTyping}
            searchOpen={searchOpen}
            onToggleSearch={() => {
              setSearchOpen((v) => !v)
              if (searchOpen) setSearchQuery('')
            }}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q)
              setMatchCursor(0)
            }}
            matchCount={matchedIds.length}
            matchCursor={matchCursor}
            onPrevMatch={() =>
              setMatchCursor(
                (c) => (c - 1 + matchedIds.length) % matchedIds.length
              )
            }
            onNextMatch={() =>
              setMatchCursor((c) => (c + 1) % matchedIds.length)
            }
            onToggleInfo={() => setMobileInfoOpen(true)}
            onCall={() => showToast(`Qo'ng'iroq: ${restaurant.phone}`)}
            onExport={handleExport}
            onResetDemo={handleResetDemo}
            isDemo={isDemo}
          />

          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-[#F6F7FA] p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
                <MessageCircle className="h-8 w-8" />
              </div>
              <h2 className="text-lg font-extrabold text-[#464255]">
                Hozircha xabarlar yo&apos;q
              </h2>
              <p className="max-w-xs text-sm text-[#464255]/65">
                Restoranga savolingiz yoki buyurtmangiz bo&apos;yicha izohingizni
                yozing — tez javob beramiz!
              </p>
              <Button
                size="sm"
                onClick={() =>
                  handleSend({
                    type: 'text',
                    text: 'Assalomu alaykum! Buyurtma bo‘yicha savolim bor edi.',
                  })
                }
              >
                Salom yozish
              </Button>
            </div>
          ) : (
            <ChatMessageList
              messages={messages}
              isTyping={isTyping}
              searchQuery={searchQuery}
              matchedIds={matchedIds}
              activeMatchId={activeMatchId}
              onReply={(msg) => setReplyTo(msg)}
              onCopy={handleCopy}
              onToggleReaction={handleToggleReaction}
              onDeleteMessage={handleDeleteMessage}
              onPreviewImage={setLightbox}
              canDeleteOwn={isDemo}
            />
          )}

          <ChatComposer
            draft={draft}
            onDraftChange={setDraft}
            onSend={handleSend}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
            sending={sending}
          />
        </section>

        {/* Right info sidebar (desktop) */}
        <div className="hidden min-h-0 border-l border-slate-100 lg:block">
          <SupportSidebar
            restaurant={restaurant}
            activeOrder={activeOrder}
            onSendOrder={handleSendOrderCard}
            onAskQuestion={(q) => handleSend({ type: 'text', text: q })}
          />
        </div>

        {/* Mobile drawer for restaurant & order info */}
        {mobileInfoOpen && (
          <>
            <div
              onClick={() => setMobileInfoOpen(false)}
              className="absolute inset-0 z-30 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
              aria-hidden="true"
            />
            <div className="absolute inset-y-0 right-0 z-40 w-[min(320px,90%)] shadow-2xl lg:hidden">
              <SupportSidebar
                restaurant={restaurant}
                activeOrder={activeOrder}
                onSendOrder={handleSendOrderCard}
                onAskQuestion={(q) => {
                  setMobileInfoOpen(false)
                  handleSend({ type: 'text', text: q })
                }}
                onClose={() => setMobileInfoOpen(false)}
              />
            </div>
          </>
        )}
      </div>

      {/* Image Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-5 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl text-center"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Rasmni yopish"
              className="absolute -top-3 -right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#464255] shadow-lg cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.caption}
              className="max-h-[75vh] w-full rounded-2xl object-contain shadow-2xl"
            />
            <p className="mt-3 text-sm font-semibold text-white">
              {lightbox.caption}
            </p>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#464255] px-4 py-2 text-xs font-semibold text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-[#00B074]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}
