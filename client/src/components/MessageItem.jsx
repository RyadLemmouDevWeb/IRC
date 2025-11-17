import { LuBot, LuUser } from "react-icons/lu"

export default function MessageItem({ message }) {
  const isSystemMessage = message.type === 'system'
  const isPrivateMessage = message.type === 'private'
  
  return (
    <div className={`p-3 rounded-lg transition-colors hover:bg-gray-100 ${
      isSystemMessage ? 'bg-blue-50 border-l-4 border-blue-400' : 
      isPrivateMessage ? 'bg-purple-50 border-l-4 border-purple-400' : ''
    }`}>
      <div className="flex items-start space-x-3">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isSystemMessage ? 'bg-blue-500' : 
          isPrivateMessage ? 'bg-purple-500' : 'bg-gray-400'
        }`}>
          {isSystemMessage ? (
            <LuBot className="text-white text-sm" />
          ) : (
            <LuUser className="text-white text-sm" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <span className={`font-semibold text-sm ${
              isSystemMessage ? 'text-blue-600' : 
              isPrivateMessage ? 'text-purple-600' : 'text-gray-800'
            }`}>
              {isSystemMessage ? 'Système' : message.user}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(message.date).toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
          <p className={`text-sm leading-relaxed ${
            isSystemMessage ? 'text-blue-700' : 
            isPrivateMessage ? 'text-purple-700' : 'text-gray-700'
          }`}>
            {message.text}
          </p>
        </div>
      </div>
    </div>
  )
}