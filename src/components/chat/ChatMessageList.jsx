import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  Check,
  CheckCheck,
  Copy,
  FileText,
  Reply,
  ShoppingBag,
  Smile,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import { formatCurrency, getStatusMeta } from '../../lib/format'
import {
  REACTION_CHOICES,
  formatDateLabel,
  formatTime,
} from './chatUtils'

function highlightText(text, query) {
  if (!query || !text) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="rounded bg-[#F7C604]/55 px-0.5 text-[#464255]">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

function StatusPill({ status }) {
  const meta = getStatusMeta(status)
  const tones = {
    info: 'bg-[#2D9CDB]/12 text-[#2D9CDB]',
    primary: 'bg-[#00B074]/12 text-[#00B074]',
    warning: 'bg-[#F7C604]/25 text-[#8A6D00]',
    success: 'bg-[#00B074]/15 text-[#008C5C]',
    danger: 'bg-[#FF5B5B]/12 text-[#FF5B5B]',
    neutral: 'bg-slate-100 text-[#464255]',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${tones[meta.tone] || tones.neutral}`}
    >
      {meta.label}
    </span>
  )
}

export default function ChatMessageList({
  messages,
  isTyping,
  searchQuery,
  matchedIds,
  activeMatchId,
  onReply,
  onCopy,
  onToggleReaction,
  onDeleteMessage,
  onPreviewImage,
  canDeleteOwn = true,
}) {
  const scrollRef = useRef(null)
  const endRef = useRef(null)
  const msgRefs = useRef({})
  const hasMountedRef = useRef(false)

  const [reactionFor, setReactionFor] = useState(null)
  const [showScrollDown, setShowScrollDown] = useState(false)

  // Smart scroll: jump on initial load, smooth scroll on new messages
  useEffect(() => {
    if (searchQuery) return
    const el = scrollRef.current
    if (!el) return
    if (!hasMountedRef.current) {
      el.scrollTop = el.scrollHeight
      hasMountedRef.current = true
      return
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    if (distanceFromBottom < 260) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length, isTyping, searchQuery])

  // Scroll to active search hit
  useEffect(() => {
    if (activeMatchId && msgRefs.current[activeMatchId]) {
      msgRefs.current[activeMatchId].scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [activeMatchId])

  // Close reaction popover on outside click
  useEffect(() => {
    const close = (e) => {
      if (
        !e.target.closest('[data-react-pop]') &&
        !e.target.closest('[data-react-btn]')
      ) {
        setReactionFor(null)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const handleScroll = () => {
    const el = scrollRef.current
    if (!el) return
    const dist = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollDown(dist > 180)
  }

  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto bg-[#F6F7FA] bg-[radial-gradient(rgba(70,66,85,0.065)_1px,transparent_1px)] [background-size:18px_18px] px-3 py-4 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] sm:px-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70"
      >
        <div className="mx-auto flex max-w-2xl flex-col">
          {/* Welcome notice inside top of thread */}
          <div className="mx-auto mb-4 max-w-sm rounded-2xl border border-[#00B074]/15 bg-[#00B074]/[0.06] px-4 py-2.5 text-center">
            <p className="text-[11.5px] font-medium leading-relaxed text-[#464255]/80">
              Sedap rasmiy qo&apos;llab-quvvatlash chati. Xabarlaringiz
              to&apos;g&apos;ridan-to&apos;g&apos;ri operatorga yetib boradi.
            </p>
          </div>

          {messages.map((msg, idx) => {
            const prevMsg = idx > 0 ? messages[idx - 1] : null
            const dateLabel = formatDateLabel(msg.createdAt)
            const prevDateLabel = prevMsg ? formatDateLabel(prevMsg.createdAt) : ''
            const isNewDay = Boolean(dateLabel && dateLabel !== prevDateLabel)

            const isMine = msg.senderRole === 'customer'
            const isGrouped =
              !isNewDay && Boolean(prevMsg && prevMsg.senderRole === msg.senderRole)

            const reactionList = Object.entries(msg.reactions || {}).filter(
              ([, count]) => count > 0
            )
            const isActiveMatch = activeMatchId === msg.id
            const isAnyMatch = matchedIds.includes(msg.id)

            return (
              <div key={msg.id || idx}>
                {isNewDay && (
                  <div className="my-3 flex justify-center">
                    <span className="rounded-full border border-slate-200/80 bg-white/95 px-3 py-0.5 text-[11px] font-semibold text-[#464255]/60 shadow-2xs">
                      {dateLabel}
                    </span>
                  </div>
                )}

                <div
                  ref={(el) => {
                    if (msg.id) msgRefs.current[msg.id] = el
                  }}
                  className={`flex items-start gap-2 ${isGrouped ? 'mt-1' : 'mt-3'} ${
                    isMine ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {/* Restaurant avatar slot */}
                  {!isMine && (
                    <div className="w-8 shrink-0">
                      {!isGrouped && (
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#00B074] to-[#059669] text-white shadow-xs">
                          <UtensilsCrossed className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    className={`flex min-w-0 max-w-[calc(100%-2.5rem)] flex-col sm:max-w-[76%] ${
                      isMine ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`group relative flex max-w-full items-center gap-1.5 ${
                        isMine ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className={`min-w-0 max-w-full rounded-2xl px-3.5 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition ${
                          isMine
                            ? 'rounded-br-md bg-[#00B074] text-white'
                            : 'rounded-bl-md border border-slate-200/75 bg-white text-[#464255]'
                        } ${
                          isActiveMatch
                            ? 'ring-2 ring-[#F7C604]'
                            : isAnyMatch
                              ? 'ring-1 ring-[#F7C604]/60'
                              : ''
                        }`}
                      >
                        {/* Sender label for restaurant messages */}
                        {!isMine && !isGrouped && msg.senderName && (
                          <p className="mb-1 text-[11px] font-bold text-[#00B074]">
                            {msg.senderName}
                          </p>
                        )}

                        {/* Reply quote */}
                        {msg.replyTo && (
                          <div
                            className={`mb-1.5 rounded-lg border-l-[3px] px-2.5 py-1 text-xs ${
                              isMine
                                ? 'border-white/80 bg-white/15'
                                : 'border-[#00B074] bg-[#F3F2F7]'
                            }`}
                          >
                            <p className="font-bold">
                              {msg.replyTo.senderRole === 'customer'
                                ? 'Siz'
                                : msg.replyTo.senderName || 'Sedap'}
                            </p>
                            <p className="max-w-[230px] truncate opacity-85">
                              {msg.replyTo.text}
                            </p>
                          </div>
                        )}

                        {/* Image message */}
                        {msg.type === 'image' && msg.imageUrl && (
                          <div className="mb-1.5 space-y-1">
                            <img
                              src={msg.imageUrl}
                              alt={msg.imageCaption || 'Rasm'}
                              onClick={() =>
                                onPreviewImage({
                                  url: msg.imageUrl,
                                  caption: msg.imageCaption || msg.text || 'Rasm',
                                })
                              }
                              className="block w-full max-w-[270px] cursor-zoom-in rounded-xl transition hover:opacity-95"
                            />
                            {msg.imageCaption && (
                              <p className="text-[11px] font-semibold opacity-85">
                                {msg.imageCaption}
                              </p>
                            )}
                          </div>
                        )}

                        {/* File message */}
                        {msg.type === 'file' && (
                          <div
                            className={`mb-1 flex items-center gap-2.5 rounded-xl px-2.5 py-2 ${
                              isMine ? 'bg-white/15' : 'bg-[#F3F2F7]'
                            }`}
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/25">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 text-xs">
                              <p className="truncate font-bold">{msg.fileName}</p>
                              <p className="opacity-75">{msg.fileSize || 'Fayl'}</p>
                            </div>
                          </div>
                        )}

                        {/* Embedded order card */}
                        {msg.type === 'order' && msg.orderSnapshot && (
                          <div className="mb-1 w-full min-w-0 rounded-xl border border-slate-200/70 bg-white p-3 text-[#464255] sm:min-w-[240px]">
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                                <ShoppingBag className="h-3.5 w-3.5 text-[#00B074]" />
                                #{String(msg.orderSnapshot.id).replace(/^#/, '')}
                              </span>
                              <StatusPill status={msg.orderSnapshot.status} />
                            </div>
                            <p className="mb-2 text-xs leading-relaxed text-[#464255]/75">
                              {msg.orderSnapshot.summary}
                            </p>
                            <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                              <strong className="text-sm font-extrabold">
                                {formatCurrency(msg.orderSnapshot.total)}
                              </strong>
                              <Link
                                to="/orders"
                                className="rounded-lg bg-[#00B074]/12 px-2.5 py-1 text-[11px] font-bold text-[#00B074] transition hover:bg-[#00B074]/20"
                              >
                                Kuzatish
                              </Link>
                            </div>
                          </div>
                        )}

                        {/* Message text */}
                        {msg.type !== 'order' && msg.text && (
                          <p className="whitespace-pre-wrap break-words text-[13.8px] leading-[1.48]">
                            {highlightText(msg.text, searchQuery.trim())}
                          </p>
                        )}

                        {/* Timestamp + status checkmarks */}
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10.5px] ${
                            isMine ? 'text-white/80' : 'text-[#464255]/45'
                          }`}
                        >
                          <span>{formatTime(msg.createdAt)}</span>
                          {isMine &&
                            (msg.status === 'sending' ? (
                              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white/70" />
                            ) : msg.status === 'sent' ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCheck
                                className={`h-3.5 w-3.5 ${
                                  msg.status === 'read' ? 'text-emerald-100' : ''
                                }`}
                              />
                            ))}
                        </div>
                      </div>

                      {/* Hover actions (desktop) */}
                      <div className="hidden items-center gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100 sm:flex">
                        <button
                          type="button"
                          data-react-btn
                          onClick={() =>
                            setReactionFor((prev) =>
                              prev === msg.id ? null : msg.id
                            )
                          }
                          aria-label="Reaksiya"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#464255]/60 shadow-2xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer"
                        >
                          <Smile className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onReply(msg)}
                          aria-label="Javob berish"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#464255]/60 shadow-2xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer"
                        >
                          <Reply className="h-3.5 w-3.5" />
                        </button>
                        {msg.text && (
                          <button
                            type="button"
                            onClick={() => onCopy(msg.text)}
                            aria-label="Nusxalash"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#464255]/60 shadow-2xs transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {isMine && canDeleteOwn && (
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(msg.id)}
                            aria-label="O'chirish"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#464255]/60 shadow-2xs transition hover:border-[#FF5B5B] hover:text-[#FF5B5B] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {reactionFor === msg.id && (
                        <div
                          data-react-pop
                          className={`absolute bottom-[calc(100%+6px)] z-20 flex items-center gap-0.5 rounded-full border border-slate-200 bg-white px-2 py-1 shadow-xl ${
                            isMine ? 'right-0' : 'left-0'
                          }`}
                        >
                          {REACTION_CHOICES.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => {
                                onToggleReaction(msg.id, emoji)
                                setReactionFor(null)
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-base transition hover:scale-125 hover:bg-slate-100 cursor-pointer"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Reaction pills */}
                    {reactionList.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {reactionList.map(([emoji, count]) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => onToggleReaction(msg.id, emoji)}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-xs shadow-2xs transition hover:border-[#00B074] cursor-pointer"
                          >
                            <span>{emoji}</span>
                            <span className="font-semibold text-[#464255]/75">
                              {count}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {/* Typing indicator */}
          {isTyping && (
            <div className="mt-3 flex items-end gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00B074] to-[#059669] text-white shadow-xs">
                <UtensilsCrossed className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-slate-200/75 bg-white px-4 py-3 shadow-xs">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074] [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074] [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-[#00B074]" />
                </span>
                <span className="text-xs font-medium text-[#464255]/60">
                  yozmoqda
                </span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Floating scroll-to-bottom button */}
      {showScrollDown && (
        <button
          type="button"
          onClick={() =>
            endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
          }
          aria-label="Pastga tushish"
          className="absolute right-4 bottom-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#464255] shadow-md transition hover:border-[#00B074] hover:text-[#00B074] cursor-pointer"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
