import { useState } from 'react'
import { LuUser, LuMessageCircle } from "react-icons/lu"

export default function LoginForm({ onConnect }) {
  const [username, setUsername] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username.trim() !== '') {
      onConnect(username)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 50%, #dee2e6 100%)'
    }}>
      <div className="card p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-4 rounded-full" style={{ backgroundColor: 'var(--color-discord-primary)' }}>
              <LuMessageCircle className="text-white text-4xl" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--color-discord-text)' }}>
            1Discord<span style={{ color: 'var(--color-discord-primary)' }}>2</span>Plus
          </h1>
          <p style={{ color: 'var(--color-discord-muted)' }}>
            Connectez-vous à votre espace de discussion
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-discord-text)' }}>
              Nom d'utilisateur
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LuUser className="h-5 w-5" style={{ color: 'var(--color-discord-muted)' }} />
              </div>
              <input
                type="text"
                placeholder="Entrez votre nom d'utilisateur"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="input-field pl-10"
                required
              />
            </div>
          </div>
          
          <button type="submit" className="btn-primary w-full text-lg py-4">
            <LuUser className="text-lg" />
            Se connecter
          </button>
        </form>

        <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-discord-muted)' }}>
          Créé par Matheo & Ryad
        </div>
      </div>
    </div>
  )
}