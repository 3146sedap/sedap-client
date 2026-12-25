import { useEffect, useRef, useState } from 'react'
import { FileText, Paperclip, Send, Smile, X, Zap } from 'lucide-react'
import { EMOJI_GROUPS, QUICK_PROMPTS } from './chatUtils'

export default function ChatComposer({
  draft,
  onDraftChange,
  onSend,
  replyTo,
  onCancelReply,
  sending,
}) {
  const [showEmoji, setShowEmoji] = useState(false)
  const [showPrompts, setShowPrompts] = useState(true)
  const [attachment, setAttachment] = useState(null)

  const textareaRef = useRef(null)
  const fileRef = useRef(null)
  const emojiRef = useRef(null)

  // Auto-grow textarea cleanly
  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const next = Math.min(el.scrollHeight, 120)
    el.style.height = `${next}px`
    el.style.overflowY = el.scrollHeight > 120 ? 'auto' : 'hidden'
  }, [draft])

  useEffect(() => {
    const onOutside = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) {
        setShowEmoji(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const handleSubmit = (e) => {
    if (e) e.preventDefault()
    if (sending) return
    const trimmed = draft.trim()
    if (!trimmed && !attachment) return

    onSend({
      type: attachment ? attachment.type : 'text',
      text: trimmed,
      imageUrl: attachment?.url,
      imageCaption: attachment?.type === 'image' ? attachment.name : undefined,
      fileName: attachment?.name,
      fileSize: attachment?.size,
      replyTo: replyTo
        ? {
            id: replyTo.id,
            senderRole: replyTo.senderRole,
            senderName: replyTo.senderName,
            text: replyTo.text || replyTo.imageCaption || 'Biriktirma',
          }
        : null,
    })

    setAttachment(null)
    setShowEmoji(false)
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const size =
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(1)} MB`

    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => {
        setAttachment({
          type: 'image',
          url: String(reader.result),
          name: file.name,
          size,
        })
      }
      reader.readAsDataURL(file)
    } else {
      setAttachment({
        type: 'file',
        url: '',
        name: file.name,
        size,
      })
    }
    e.target.value = ''
  }

  return (
    <div className="w-full min-w-0 shrink-0 bg-white">
      {/* Quick customer questions strip */}
      {showPrompts && (
        <div className="relative flex w-full min-w-0 items-center gap-2 border-t border-slate-100 px-3 py-2 sm:px-4">
          <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#00B074]">
            <Zap className="h-3.5 w-3.5" />
            Tez
          </span>
          <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pr-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  onDraftChange(q)
                  textareaRef.current?.focus()
                }}
                className="shrink-0 rounded-full border border-slate-200/90 bg-[#F7F8FB] px-3 py-1 text-xs font-medium text-[#464255]/85 transition hover:border-[#00B074] hover:bg-[#00B074]/10 hover:text-[#00B074] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowPrompts(false)}
            aria-label="Tezkor savollarni yashirish"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#464255]/45 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Reply preview bar */}
      {replyTo && (
        <div className="flex items-center gap-2.5 border-t border-slate-100 bg-[#F9FAFB] px-4 py-2">
          <span className="h-8 w-1 rounded-full bg-[#00B074]" />
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-bold text-[#00B074]">
              {replyTo.senderRole === 'customer'
                ? "O'z xabaringizga javob"
                : `${replyTo.senderName || 'Sedap'}ga javob`}
            </p>
            <p className="truncate text-[#464255]/65">
              {replyTo.text || replyTo.imageCaption || 'Biriktirma'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label="Javobni bekor qilish"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#464255]/50 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Attachment preview */}
      {attachment && (
        <div className="flex items-center gap-3 border-t border-slate-100 bg-[#F9FAFB] px-4 py-2">
          {attachment.type === 'image' ? (
            <img
              src={attachment.url}
              alt={attachment.name}
              className="h-10 w-10 rounded-lg border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#00B074]/12 text-[#00B074]">
              <FileText className="h-5 w-5" />
            </div>
          )}
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-bold text-[#464255]">{attachment.name}</p>
            <p className="text-[#464255]/55">{attachment.size} · Yuborishga tayyor</p>
          </div>
          <button
            type="button"
            onClick={() => setAttachment(null)}
            aria-label="Faylni olib tashlash"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#464255]/50 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Input form */}
      <form
        onSubmit={handleSubmit}
        className="relative flex w-full min-w-0 items-end gap-1.5 border-t border-slate-100 px-2.5 py-2.5 sm:gap-2 sm:px-4 sm:py-3"
      >
        <input
          ref={fileRef}
          type="file"
          hidden
          accept="image/*,.pdf,.doc,.docx,.txt"
          onChange={handleFileChange}
        />

        <div className="relative flex items-center gap-0.5" ref={emojiRef}>
          <button
            type="button"
            onClick={() => setShowEmoji((v) => !v)}
            aria-label="Emoji qo'shish"
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
              showEmoji
                ? 'bg-[#00B074]/12 text-[#00B074]'
                : 'text-[#464255]/60 hover:bg-slate-100 hover:text-[#464255]'
            }`}
          >
            <Smile className="h-5 w-5" />
          </button>

          {showEmoji && (
            <div className="absolute bottom-[calc(100%+12px)] left-0 z-30 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
              {EMOJI_GROUPS.map((group) => (
                <div key={group.label} className="mb-2.5 last:mb-0">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#464255]/45">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-6 gap-1">
                    {group.emojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          onDraftChange(`${draft}${emoji}`)
                          textareaRef.current?.focus()
                        }}
                        className="flex h-9 items-center justify-center rounded-lg text-lg transition hover:scale-110 hover:bg-slate-100 cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            title="Rasm yoki fayl biriktirish"
            aria-label="Rasm yoki fayl biriktirish"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255]/60 transition hover:bg-slate-100 hover:text-[#464255] cursor-pointer"
          >
            <Paperclip className="h-5 w-5" />
          </button>

          {!showPrompts && (
            <button
              type="button"
              onClick={() => setShowPrompts(true)}
              title="Tezkor savollar"
              aria-label="Tezkor savollarni ko'rsatish"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255]/60 transition hover:bg-slate-100 hover:text-[#00B074] cursor-pointer"
            >
              <Zap className="h-4 w-4" />
            </button>
          )}
        </div>

        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Xabaringizni yozing..."
          aria-label="Xabar matni"
          className="max-h-32 min-h-[42px] min-w-0 flex-1 resize-none overflow-hidden rounded-xl border border-slate-200 bg-[#F3F2F7]/75 px-3.5 py-2.5 text-sm leading-[20px] text-[#464255] placeholder-[#464255]/45 transition focus:border-[#00B074] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B074]/18"
        />

        <button
          type="submit"
          disabled={sending || (!draft.trim() && !attachment)}
          aria-label="Xabar yuborish"
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25 transition hover:bg-[#009662] active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        >
          <Send className="h-[18px] w-[18px]" />
        </button>
      </form>
    </div>
  )
}
