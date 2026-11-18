import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  BookOpenText,
  Bot,
  Drama,
  LoaderCircle,
  MessageCircle,
  Plus,
  Send,
  Trash2,
} from 'lucide-react'
import Modal from '../ui/Modal'
import type { Book } from '../../types/library'
import {
  readBookChats,
  writeBookChats,
} from '../../services/bookChatHistory'
import type {
  BookChat,
  BookChatMessage,
  BookChatMode,
} from '../../services/bookChatHistory'
import {
  generateBookChatReply,
  isGeminiConfigured,
} from '../../services/geminiService'

interface BookAIChatModalProps {
  book: Book
  userId: string
  open: boolean
  onClose: () => void
}

function createId() {
  return window.crypto.randomUUID()
}

function currentTimestamp() {
  return Date.now()
}

function formatChatDate(timestamp: number) {
  return new Intl.DateTimeFormat('uz-UZ', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

function BookAIChatModal({
  book,
  userId,
  open,
  onClose,
}: BookAIChatModalProps) {
  const [chats, setChats] = useState<BookChat[]>([])
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [mode, setMode] = useState<BookChatMode>('literary')
  const [character, setCharacter] = useState('')
  const [message, setMessage] = useState('')
  const [historyError, setHistoryError] = useState('')
  const [chatError, setChatError] = useState('')
  const [loadingHistory, setLoadingHistory] = useState(true)
  const [sending, setSending] = useState(false)
  const geminiConfigured = isGeminiConfigured()

  useEffect(() => {
    let cancelled = false

    void Promise.resolve().then(() => {
      if (cancelled) return
      setLoadingHistory(true)
      setHistoryError('')
      setChatError('')
      setChats([])
      setActiveChatId(null)
      setMode('literary')
      setCharacter('')
      setMessage('')
      if (!userId) {
        setHistoryError('Chat tarixini yuklash uchun tizimga kirish kerak.')
        setLoadingHistory(false)
        return
      }

      try {
        const savedChats = readBookChats(userId, book.id)
        setChats(savedChats)
        if (savedChats.length > 0) {
          setActiveChatId(savedChats[0].id)
          setMode(savedChats[0].mode)
          setCharacter(savedChats[0].character)
        }
      } catch (error) {
        setHistoryError(
          error instanceof Error
            ? error.message
            : 'Chat tarixini o‘qib bo‘lmadi.',
        )
      } finally {
        setLoadingHistory(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [book.id, userId])

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null
  const storageReady = Boolean(userId) && !loadingHistory && !historyError

  function persist(nextChats: BookChat[]) {
    try {
      writeBookChats(userId, book.id, nextChats)
      setChats([...nextChats].sort((a, b) => b.updatedAt - a.updatedAt))
      setHistoryError('')
      return true
    } catch (error) {
      setHistoryError(
        error instanceof Error
          ? `Chat tarixini saqlab bo‘lmadi: ${error.message}`
          : 'Chat tarixini saqlab bo‘lmadi.',
      )
      return false
    }
  }

  function createChat() {
    if (sending) return
    const now = currentTimestamp()
    const chat: BookChat = {
      id: createId(),
      title: 'Yangi suhbat',
      mode,
      character: character.trim(),
      createdAt: now,
      updatedAt: now,
      messages: [],
    }

    if (persist([chat, ...chats])) setActiveChatId(chat.id)
  }

  function selectChat(chat: BookChat) {
    if (sending) return
    setActiveChatId(chat.id)
    setMode(chat.mode)
    setCharacter(chat.character)
    setMessage('')
  }

  function removeChat(chatId: string) {
    if (sending) return
    const remaining = chats.filter((chat) => chat.id !== chatId)
    if (!persist(remaining) || activeChatId !== chatId) return

    const nextChat = remaining[0] ?? null
    setActiveChatId(nextChat?.id ?? null)
    setMode(nextChat?.mode ?? 'literary')
    setCharacter(nextChat?.character ?? '')
    setMessage('')
  }

  function changeMode(nextMode: BookChatMode) {
    if (sending) return
    setMode(nextMode)
    if (!activeChat) return

    persist(
      chats.map((chat) =>
        chat.id === activeChat.id
          ? { ...chat, mode: nextMode, updatedAt: currentTimestamp() }
          : chat,
      ),
    )
  }

  function changeCharacter(value: string) {
    if (sending) return
    setCharacter(value)
    if (!activeChat) return

    persist(
      chats.map((chat) =>
        chat.id === activeChat.id
          ? { ...chat, character: value, updatedAt: currentTimestamp() }
          : chat,
      ),
    )
  }

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = message.trim()
    if (!content || !storageReady || sending) return
    if (mode === 'roleplay' && !character.trim()) {
      setChatError('Roleplay uchun qahramon nomini kiriting.')
      return
    }

    const now = currentTimestamp()
    const chatId = activeChat?.id ?? createId()
    const newMessage: BookChatMessage = {
      id: createId(),
      role: 'user',
      content,
      createdAt: now,
      status: 'sending',
    }
    const currentChat: BookChat = activeChat ?? {
      id: chatId,
      title: content.slice(0, 48),
      mode,
      character: character.trim(),
      createdAt: now,
      updatedAt: now,
      messages: [],
    }
    const updatedChat: BookChat = {
      ...currentChat,
      title:
        currentChat.messages.length === 0
          ? content.slice(0, 48)
          : currentChat.title,
      mode,
      character: character.trim(),
      updatedAt: now,
      messages: [...currentChat.messages, newMessage],
    }
    const history = currentChat.messages
      .filter((item) => item.status === 'sent')
      .map(({ content: itemContent, role }) => ({ content: itemContent, role }))
    const nextChats = [
      updatedChat,
      ...chats.filter((chat) => chat.id !== updatedChat.id),
    ]

    if (!persist(nextChats)) return
    setActiveChatId(updatedChat.id)
    setMessage('')
    setChatError('')
    setSending(true)

    try {
      const answer = await generateBookChatReply({
        bookTitle: book.title,
        author: book.author,
        mode: mode === 'literary' ? 'info' : 'roleplay',
        characterName: character.trim(),
        history,
        message: content,
      })
      const assistantMessage: BookChatMessage = {
        id: createId(),
        role: 'assistant',
        content: answer,
        createdAt: currentTimestamp(),
        status: 'sent',
      }
      const completedChat: BookChat = {
        ...updatedChat,
        updatedAt: assistantMessage.createdAt,
        messages: [
          ...updatedChat.messages.map((item) =>
            item.id === newMessage.id ? { ...item, status: 'sent' as const } : item,
          ),
          assistantMessage,
        ],
      }
      const completedChats = [
        completedChat,
        ...chats.filter((chat) => chat.id !== completedChat.id),
      ]

      if (!persist(completedChats)) {
        setChats([...completedChats].sort((a, b) => b.updatedAt - a.updatedAt))
        setChatError('Javob olindi, ammo chat tarixini saqlab bo‘lmadi.')
      }
    } catch (error) {
      const failedChat: BookChat = {
        ...updatedChat,
        updatedAt: currentTimestamp(),
        messages: updatedChat.messages.map((item) =>
          item.id === newMessage.id ? { ...item, status: 'failed' as const } : item,
        ),
      }
      persist([
        failedChat,
        ...chats.filter((chat) => chat.id !== failedChat.id),
      ])
      setChatError(
        error instanceof Error
          ? `Gemini javob bera olmadi: ${error.message}`
          : 'Gemini xizmatiga ulanib bo‘lmadi. Qayta urinib ko‘ring.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal
      description={`${book.title} · ${book.author}`}
      onClose={onClose}
      open={open}
      size="wide"
      title="AI bilan suhbat"
    >
      <div className="book-ai-chat">
        <aside aria-label="Chatlar tarixi" className="book-ai-chat__history">
          <div className="book-ai-chat__history-heading">
            <div>
              <span className="book-ai-chat__eyebrow">USHBU KITOB</span>
              <h3>Suhbatlar</h3>
            </div>
            <button
              aria-label="Yangi suhbat boshlash"
              className="book-ai-chat__new"
              disabled={!storageReady || sending}
              onClick={createChat}
              type="button"
            >
              <Plus aria-hidden="true" size={16} />
            </button>
          </div>

          <div className="book-ai-chat__history-list">
            {loadingHistory ? (
              <p className="book-ai-chat__history-empty">Tarix yuklanmoqda…</p>
            ) : chats.length === 0 ? (
              <p className="book-ai-chat__history-empty">
                Hali suhbat yo‘q. Yangi suhbat boshlang.
              </p>
            ) : (
              chats.map((chat) => (
                <div
                  className={`book-ai-chat__history-item${
                    chat.id === activeChatId ? ' is-active' : ''
                  }`}
                  key={chat.id}
                >
                  <button
                    aria-current={chat.id === activeChatId ? 'true' : undefined}
                    className="book-ai-chat__history-select"
                    disabled={sending}
                    onClick={() => selectChat(chat)}
                    type="button"
                  >
                    <span>{chat.title}</span>
                    <small>{formatChatDate(chat.updatedAt)}</small>
                  </button>
                  <button
                    aria-label={`“${chat.title}” suhbatini o‘chirish`}
                    className="book-ai-chat__delete"
                    disabled={!storageReady || sending}
                    onClick={() => removeChat(chat.id)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>

        <section
          aria-label="Kitob bo‘yicha AI suhbat"
          className="book-ai-chat__conversation"
        >
          <div className="book-ai-chat__modes" role="group" aria-label="Suhbat rejimi">
            <button
              aria-pressed={mode === 'literary'}
              className={`book-ai-chat__mode${
                mode === 'literary' ? ' is-active' : ''
              }`}
              disabled={sending}
              onClick={() => changeMode('literary')}
              type="button"
            >
              <BookOpenText aria-hidden="true" size={17} />
              <span>
                <strong>Ma’lumot beruvchi</strong>
                <small>Adabiy tahlilchi</small>
              </span>
            </button>
            <button
              aria-pressed={mode === 'roleplay'}
              className={`book-ai-chat__mode${
                mode === 'roleplay' ? ' is-active' : ''
              }`}
              disabled={sending}
              onClick={() => changeMode('roleplay')}
              type="button"
            >
              <Drama aria-hidden="true" size={17} />
              <span>
                <strong>Roleplay</strong>
                <small>Qahramon bilan suhbat</small>
              </span>
            </button>
          </div>

          {mode === 'roleplay' && (
            <label className="book-ai-chat__character">
              Qahramon nomi
              <input
                autoComplete="off"
                disabled={sending}
                maxLength={80}
                onChange={(event) => changeCharacter(event.target.value)}
                placeholder="Masalan, Uinston Smit"
                value={character}
              />
            </label>
          )}

          <div
            aria-live="polite"
            className="book-ai-chat__connection"
            role="status"
          >
            <Bot aria-hidden="true" size={17} />
            <p>
              {geminiConfigured
                ? 'Savollaringiz Gemini xizmatiga yuboriladi; suhbat tarixi esa shu qurilmada saqlanadi.'
                : 'Gemini kaliti sozlanmagan. .env.local fayliga VITE_GEMINI_API_KEY kiriting va Vite serverini qayta ishga tushiring.'}
            </p>
          </div>

          <div className="book-ai-chat__messages" aria-live="polite">
            {!activeChat || activeChat.messages.length === 0 ? (
              <div className="book-ai-chat__empty">
                <span className="book-ai-chat__empty-icon">
                  <MessageCircle aria-hidden="true" size={23} />
                </span>
                <h3>
                  {mode === 'literary'
                    ? 'Asar haqida savol bering'
                    : 'Qahramon bilan suhbat mavzusini yozing'}
                </h3>
                <p>
                  {mode === 'literary'
                    ? `${book.title} asari, muallifi yoki asosiy g‘oyalari haqida fikrlaringizni qayd eting.`
                    : 'Qahramon nomini kiriting va suhbat uchun savolingizni yozing.'}
                </p>
              </div>
            ) : (
              activeChat.messages.map((item) => (
                <article
                  className={`book-ai-chat__message book-ai-chat__message--${item.role}`}
                  key={item.id}
                >
                  <div className="book-ai-chat__message-heading">
                    <span>
                      {item.role === 'user'
                        ? 'Siz'
                        : activeChat.mode === 'roleplay' && activeChat.character
                          ? activeChat.character
                          : 'Gemini'}
                    </span>
                    <time>{formatChatDate(item.createdAt)}</time>
                  </div>
                  <p>{item.content}</p>
                  {item.status === 'failed' && (
                    <small>Javob olinmadi. Yangi xabar yuborib qayta urinib ko‘ring.</small>
                  )}
                  {item.status === 'waiting-for-ai' && (
                    <small>Bu xabar AI xizmatiga yuborilmagan.</small>
                  )}
                </article>
              ))
            )}
            {sending && (
              <article
                aria-label="Gemini javob yozmoqda"
                className="book-ai-chat__message book-ai-chat__message--assistant book-ai-chat__message--pending"
                role="status"
              >
                <div className="book-ai-chat__message-heading">
                  <span>{mode === 'roleplay' ? character : 'Gemini'}</span>
                </div>
                <p><LoaderCircle aria-hidden="true" className="book-ai-chat__loading-icon" size={14} /> Yozmoqda...</p>
              </article>
            )}
          </div>

          {historyError && (
            <p className="book-ai-chat__error" role="alert">
              {historyError}
            </p>
          )}
          {chatError && (
            <p className="book-ai-chat__error" role="alert">
              {chatError}
            </p>
          )}

          <form className="book-ai-chat__composer" onSubmit={submitMessage}>
            <label className="book-ai-chat__composer-label" htmlFor="book-ai-chat-message">
              Savolingiz yoki suhbat mavzusi
            </label>
            <div className="book-ai-chat__composer-controls">
              <textarea
                id="book-ai-chat-message"
                disabled={sending}
                maxLength={3000}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Xabaringizni yozing…"
                rows={2}
                value={message}
              />
              <button
                className="book-ai-chat__send"
                disabled={
                  !storageReady ||
                  sending ||
                  !message.trim() ||
                  (mode === 'roleplay' && !character.trim())
                }
                type="submit"
              >
                {sending ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="book-ai-chat__loading-icon"
                    size={16}
                  />
                ) : (
                  <Send aria-hidden="true" size={16} />
                )}
                <span>{sending ? 'Yozmoqda...' : 'Yuborish'}</span>
              </button>
            </div>
            <p className="book-ai-chat__privacy">
              <span>{book.title}</span> haqidagi xabarlar Gemini’ga yuboriladi,
              chat tarixi localStorage’da saqlanadi.
            </p>
          </form>
        </section>
      </div>
    </Modal>
  )
}

export default BookAIChatModal
