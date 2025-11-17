import { useState } from 'react'
import { LuUser, LuSave, LuX } from "react-icons/lu"

export default function EditProfile({ username, onSave, onCancel }) {
  const [newUsername, setNewUsername] = useState(username)

  const handleSave = () => {
    if (newUsername.trim() !== '') {
      onSave(newUsername)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--color-discord-primary)', textAlign: 'center' }}>
        Modifier votre profil
      </h2>
      <div className="flex items-center gap-3">
        <LuUser className="text-xl" style={{ color: 'var(--color-discord-primary)' }} />
        <input
          type="text"
          placeholder="Nouveau nom d'utilisateur"
          value={newUsername}
          onChange={e => setNewUsername(e.target.value)}
          className="input-field text-base"
          autoFocus
        />
      </div>
      <div className="flex gap-4 justify-end">
        <button
          onClick={handleSave}
          className="edit-profile-save-btn"
        >
          <LuSave /> Enregistrer
        </button>
        <button
          onClick={onCancel}
          className="edit-profile-cancel-btn"
        >
          <LuX /> Annuler
        </button>
      </div>
    </div>
  )
}