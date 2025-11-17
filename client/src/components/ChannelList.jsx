import { useState } from "react"
import { LuPlus, LuHash } from "react-icons/lu"
import ChannelItem from "./ChannelItem"

export default function ChannelList({ channels, currentUser, onSelect, onCreate, onEdit, onDelete, selectedId }) {
  const [newChannel, setNewChannel] = useState("")

  const handleCreate = () => {
    if (newChannel.trim()) {
      onCreate(newChannel)
      setNewChannel("")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold flex items-center space-x-2" style={{ color: 'var(--color-discord-text)' }}>
          <LuHash style={{ color: 'var(--color-discord-muted)' }} />
          <span>Channels</span>
        </h2>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          placeholder="Nom du nouveau channel"
          value={newChannel}
          onChange={e => setNewChannel(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleCreate()}
          className="input-field text-sm"
        />
        <button 
          onClick={handleCreate}
          className="btn-primary w-full text-sm"
        >
          <LuPlus className="text-sm" />
          <span>Créer un channel</span>
        </button>
      </div>

      <div className="space-y-1 max-h-96 overflow-y-auto">
        {Object.entries(channels).map(([id, ch]) => (
          <ChannelItem
            key={id}
            channel={ch}
            channelId={id}
            isSelected={selectedId === id}
            currentUser={currentUser}
            onSelect={() => onSelect(id)}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
        
        {Object.keys(channels).length === 0 && (
          <div className="text-center py-8" style={{ color: 'var(--color-discord-muted)' }}>
            <LuHash className="mx-auto text-3xl mb-2" style={{ color: 'var(--color-discord-muted)' }} />
            <p className="text-sm">Aucun channel disponible</p>
            <p className="text-xs">Créez-en un pour commencer</p>
          </div>
        )}
      </div>
    </div>
  )
}