import { useState, useRef, useEffect, useMemo } from "react"
import { LuSend } from "react-icons/lu"
import MessageItem from "./MessageItem"

export default function ChannelMessages({ messages, onSend, disabled, commands = [] }) {
  const [text, setText] = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [selectedSuggestion, setSelectedSuggestion] = useState(0)
  const bottomRef = useRef(null)

  const memoizedCommands = useMemo(() => commands, [commands.length])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  useEffect(() => {
    if (text.startsWith("/")) {
      const match = text.slice(1).toLowerCase()
      const filtered = memoizedCommands.filter(cmd => cmd.startsWith("/" + match))
      setSuggestions(filtered)
      setSelectedSuggestion(0)
    } else {
      setSuggestions([])
    }
  }, [text, memoizedCommands])

  const handleSend = () => {
    if (text.trim()) {
      onSend(text)
      setText("")
      setSuggestions([])
    }
  }

  const handleInputKeyDown = (e) => {
    if (suggestions.length > 0) {
      if (e.key === "ArrowDown") {
        setSelectedSuggestion((prev) => (prev + 1) % suggestions.length)
        e.preventDefault()
      } else if (e.key === "ArrowUp") {
        setSelectedSuggestion((prev) => (prev - 1 + suggestions.length) % suggestions.length)
        e.preventDefault()
      } else if (e.key === "Tab") {
        if (e.shiftKey) {
          setSelectedSuggestion((prev) => (prev - 1 + suggestions.length) % suggestions.length)
        } else {
          setSelectedSuggestion((prev) => (prev + 1) % suggestions.length)
        }
        e.preventDefault()
      } else if (e.key === "Enter") {
        if (text.startsWith("/")) {
          setText(suggestions[selectedSuggestion] + " ")
          setSuggestions([])
          e.preventDefault()
        }
      }
    }
    if (e.key === "Enter" && !e.shiftKey && suggestions.length === 0) {
      handleSend()
    }
  }

  return (
    <div style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      minHeight: 0
    }}>
      <div style={{
        flex: '1 1 0',
        overflowY: 'auto',
        paddingRight: '8px',
        marginBottom: '16px',
        minHeight: 0
      }}>
        {messages.length === 0 ? (
          <div style={{ 
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-discord-muted)' 
          }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '4rem', marginBottom: '16px', margin: 0 }}>💬</p>
              <p style={{ fontSize: '18px', fontWeight: '500', marginBottom: '8px', margin: '0 0 8px 0' }}>
                Aucun message pour le moment
              </p>
              <p style={{ fontSize: '14px', margin: 0 }}>Soyez le premier à écrire !</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {messages.map((msg, idx) => (
              <MessageItem key={idx} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div style={{ 
        borderTop: '1px solid #4a4a4a', 
        paddingTop: '16px',
        position: 'relative',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            placeholder={disabled ? "Sélectionnez un channel..." : "Tapez votre message..."}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleInputKeyDown}
            disabled={disabled}
            className="input-field"
            style={{ flex: 1 }}
            autoComplete="off"
          />
          <button
            onClick={handleSend}
            disabled={disabled || !text.trim()}
            style={{
              backgroundColor: 'var(--color-discord-primary)',
              color: 'white',
              fontWeight: '500',
              padding: '12px 16px',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              opacity: disabled || !text.trim() ? 0.5 : 1,
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              if (!disabled && text.trim()) {
                e.target.style.backgroundColor = 'var(--color-discord-secondary)'
                e.target.style.transform = 'translateY(-1px)'
              }
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = 'var(--color-discord-primary)'
              e.target.style.transform = 'translateY(0)'
            }}
          >
            <LuSend style={{ fontSize: '14px' }} />
            <span style={{ display: window.innerWidth < 640 ? 'none' : 'inline' }}>
              Envoyer
            </span>
          </button>
        </div>

        {suggestions.length > 0 && (
          <div style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "100%",
            background: "var(--color-bg-tertiary)",
            border: "1px solid #444",
            borderRadius: '6px',
            marginBottom: '4px',
            zIndex: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
          }}>
            {suggestions.map((s, i) => (
              <div
                key={s}
                style={{
                  padding: "6px 16px",
                  background: i === selectedSuggestion ? "var(--color-discord-primary)" : "transparent",
                  color: i === selectedSuggestion ? "#fff" : "var(--color-discord-text)",
                  cursor: "pointer"
                }}
                onMouseDown={() => {
                  setText(s + " ")
                  setSuggestions([])
                }}
                onMouseEnter={() => setSelectedSuggestion(i)}
              >
                {s}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}