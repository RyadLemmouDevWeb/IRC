import { useState } from "react"
import { LuPencil, LuTrash2, LuHash, LuCheck, LuX } from "react-icons/lu"

export default function ChannelItem({ channel, channelId, isSelected, currentUser, onSelect, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [newName, setNewName] = useState(channel.name)

  const isOwner = channel.owner === currentUser

  const handleEdit = () => {
    if (newName.trim()) {
      onEdit(channelId, newName)
      setIsEditing(false)
    }
  }

  const selectedStyle = {
    backgroundColor: 'var(--color-discord-primary)',
    color: 'white'
  }

  const hoverStyle = {
    backgroundColor: 'var(--color-bg-tertiary)'
  }

  return (
    <div 
      className="group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-200"
      style={isSelected ? selectedStyle : { color: 'var(--color-discord-text)' }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.backgroundColor = 'var(--color-bg-tertiary)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.backgroundColor = 'transparent'
        }
      }}
    >
      {isEditing ? (
        <div className="flex items-center space-x-2 flex-1">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleEdit()
              if (e.key === 'Escape') setIsEditing(false)
            }}
            style={{ 
              flex: 1,
              padding: '4px 8px',
              fontSize: '14px',
              border: '1px solid var(--color-discord-primary)',
              borderRadius: '4px',
              outline: 'none',
              backgroundColor: 'var(--color-bg-secondary)',
              color: 'var(--color-discord-text)',
              boxShadow: '0 0 0 2px var(--color-discord-primary)'
            }}
            autoFocus
          />
          <button 
            onClick={handleEdit}
            className="channel-action-btn"
            style={{ color: '#27ae60' }}
          >
            <LuCheck size={14} />
          </button>
          <button 
            onClick={() => setIsEditing(false)}
            className="channel-action-btn"
            style={{ color: '#e74c3c' }}
          >
            <LuX size={14} />
          </button>
        </div>
      ) : (
        <>
          <div 
            onClick={onSelect}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              flex: 1, 
              cursor: 'pointer',
              minWidth: 0
            }}
          >
            <LuHash 
              size={16} 
              style={{ 
                color: isSelected ? 'white' : 'var(--color-discord-muted)',
                flexShrink: 0
              }} 
            />
            <span 
              className="channel-name"
              style={{
                color: isSelected ? 'white !important' : 'var(--color-discord-text) !important',
                fontSize: '14px',
                fontWeight: '500',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {channel.name}
            </span>
            {isOwner && (
              <span 
                style={{
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(245,166,35,0.2)',
                  color: isSelected ? 'white' : '#f5a623',
                  fontSize: '10px',
                  padding: '2px 6px',
                  borderRadius: '12px',
                  fontWeight: '500',
                  flexShrink: 0
                }}
              >
                propriétaire
              </span>
            )}
          </div>
          
          {isOwner && (
            <div className="channel-actions" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button 
                onClick={(e) => {
                  e.stopPropagation()
                  setIsEditing(true)
                }}
                className="channel-action-btn edit"
              >
                <LuPencil size={14} />
              </button>
              <button 
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(channelId)
                }}
                className="channel-action-btn delete"
              >
                <LuTrash2 size={14} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}