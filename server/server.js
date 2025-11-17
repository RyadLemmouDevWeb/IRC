const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')

const app = express()
app.use(cors())

const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
})

const users = {} 
const channels = {} 

const INACTIVITY_LIMIT = 5 * 60 * 1000

const sendSystemMessage = (text, channelId = null) => {
  const systemMessage = {
    user: 'Système',
    text,
    date: new Date(),
    type: 'system'
  }

  if (channelId && channels[channelId]) {
    channels[channelId].messages.push(systemMessage)
    io.emit('message', { channelId, message: systemMessage })
  } else {
    Object.keys(channels).forEach(chId => {
      channels[chId].messages.push(systemMessage)
      io.emit('message', { channelId: chId, message: systemMessage })
    })
  }
}

function getChannelsForClient() {
  const cleanChannels = {}
  Object.keys(channels).forEach(channelId => {
    const { timeout, ...channelWithoutTimeout } = channels[channelId]
    cleanChannels[channelId] = channelWithoutTimeout
  })
  return cleanChannels
}

function resetChannelTimeout(channelId) {
  const channel = channels[channelId]
  if (!channel) return
  if (channel.timeout) clearTimeout(channel.timeout)

  channel.timeout = setTimeout(() => {
    const channelName = channel.name
    sendSystemMessage(`⏰ Le channel "#${channelName}" va être supprimé pour inactivité dans 10 secondes...`, channelId)

    setTimeout(() => {
      if (channels[channelId]) { 
        delete channels[channelId]
        io.emit('channels-updated', getChannelsForClient())

        Object.keys(channels).forEach(chId => {
          sendSystemMessage(`🗑️ Le channel "#${channelName}" a été supprimé pour inactivité.`, chId)
        })

        console.log(`⏰ Channel ${channelId} ("${channelName}") supprimé pour inactivité`)
      }
    }, 10000) 

  }, INACTIVITY_LIMIT)

  console.log(`⏰ Timeout réinitialisé pour le channel ${channelId} (${INACTIVITY_LIMIT / 1000}s)`)
}

io.on('connection', (socket) => {
  console.log('📱 Nouvel utilisateur connecté :', socket.id)

  socket.on('set-username', (username) => {
    const oldUsername = users[socket.id]
    users[socket.id] = username
    console.log(`👤 Utilisateur ${socket.id} défini comme ${username}`)

    console.log('📋 Envoi des channels existants:', Object.keys(channels))
    socket.emit('channels-updated', getChannelsForClient())

    if (!oldUsername && Object.keys(channels).length > 0) {
      sendSystemMessage(`👋 ${username} s'est connecté`)
    }
  })

  socket.on('create-channel', (name) => {
    console.log(`Tentative de création de channel "${name}" par ${users[socket.id]}`)

    if (!users[socket.id]) {
      console.error('Utilisateur non identifié, création refusée')
      return
    }

    const channelId = Date.now().toString()
    channels[channelId] = {
      name,
      owner: users[socket.id],
      messages: [],
      members: [users[socket.id]],
      timeout: null 
    }

    console.log(`✅ Channel "${name}" créé avec l'ID ${channelId}`)
    console.log('📋 Channels actuels:', Object.keys(channels))

    io.emit('channels-updated', getChannelsForClient())

    const welcomeMessage = {
      user: 'Système',
      text: `🎉 Bienvenue dans le channel "#${name}" ! Ce channel a été créé par ${users[socket.id]}.`,
      date: new Date(),
      type: 'system'
    }
    channels[channelId].messages.push(welcomeMessage)

    Object.keys(channels).forEach(chId => {
      if (chId !== channelId) {
        sendSystemMessage(`📢 Le channel "#${name}" a été créé par ${users[socket.id]}`, chId)
      }
    })

    resetChannelTimeout(channelId)
  })

  socket.on('edit-channel', ({ channelId, newName }) => {
    if (channels[channelId] && channels[channelId].owner === users[socket.id]) {
      const oldName = channels[channelId].name
      channels[channelId].name = newName

      io.emit('channels-updated', getChannelsForClient())
      sendSystemMessage(`✏️ Le channel "#${oldName}" a été renommé en "#${newName}" par ${users[socket.id]}`, channelId)
      console.log(`📝 Channel ${channelId} renommé en "${newName}"`)

      resetChannelTimeout(channelId)
    }
  })

  socket.on('delete-channel', (channelId) => {
    if (channels[channelId] && channels[channelId].owner === users[socket.id]) {
      const channelName = channels[channelId].name

      if (channels[channelId].timeout) {
        clearTimeout(channels[channelId].timeout)
      }

      sendSystemMessage(`🗑️ Ce channel va être supprimé par ${users[socket.id]}. Tous les messages seront perdus.`, channelId)

      setTimeout(() => {
        delete channels[channelId]
        io.emit('channels-updated', getChannelsForClient())

        Object.keys(channels).forEach(chId => {
          sendSystemMessage(`🗑️ Le channel "#${channelName}" a été supprimé par ${users[socket.id]}`, chId)
        })

        console.log(`🗑️ Channel ${channelId} supprimé manuellement`)
      }, 1000)
    }
  })

  socket.on('send-message', ({ channelId, message }) => {
    if (channels[channelId]) {
      const messageObj = {
        user: users[socket.id],
        text: message,
        date: new Date(),
        type: 'user'
      }

      if (!channels[channelId].members.includes(users[socket.id])) {
        channels[channelId].members.push(users[socket.id])

        const joinMessage = {
          user: 'Système',
          text: `👋 ${users[socket.id]} a rejoint le channel !`,
          date: new Date(),
          type: 'system'
        }
        channels[channelId].messages.push(joinMessage)
        io.emit('message', { channelId, message: joinMessage })
      }

      channels[channelId].messages.push(messageObj)
      io.emit('message', { channelId, message: messageObj })
      console.log(`💬 Message de ${users[socket.id]} dans ${channelId}: ${message}`)

      resetChannelTimeout(channelId)
    }
  })

  socket.on('update-username', (newUsername) => {
    const oldUsername = users[socket.id]
    users[socket.id] = newUsername

    Object.keys(channels).forEach(channelId => {
      const memberIndex = channels[channelId].members.indexOf(oldUsername)
      if (memberIndex !== -1) {
        channels[channelId].members[memberIndex] = newUsername
      }

      if (channels[channelId].owner === oldUsername) {
        channels[channelId].owner = newUsername
      }
    })

    if (Object.keys(channels).length > 0) {
      sendSystemMessage(`👤 ${oldUsername} a changé son pseudo en ${newUsername}`)
    }

    io.emit('channels-updated', getChannelsForClient())

    console.log(`👤 ${oldUsername} a changé son nom en ${newUsername}`)
  })

  socket.on('disconnect', () => {
    const username = users[socket.id]

    if (username) {
      Object.keys(channels).forEach(channelId => {
        const memberIndex = channels[channelId].members.indexOf(username)
        if (memberIndex !== -1) {
          channels[channelId].members.splice(memberIndex, 1)
        }
      })

      if (Object.keys(channels).length > 0) {
        sendSystemMessage(`👋 ${username} s'est déconnecté`)
      }

      console.log(`👋 Utilisateur ${username} déconnecté`)
    }

    delete users[socket.id]

    io.emit('channels-updated', getChannelsForClient())
    console.log(`🔌 Socket ${socket.id} déconnectée`)
  })

  socket.on('get-users', () => {
    socket.emit('users-list', Object.values(users))
  })

  socket.on('list-channels', (filter = '') => {
    const channelsList = Object.entries(channels)
      .filter(([id, channel]) => {
        if (!filter) return true
        return channel.name.toLowerCase().includes(filter.toLowerCase())
      })
      .map(([id, channel]) => ({
        id,
        name: channel.name,
        owner: channel.owner,
        memberCount: channel.members.length
      }))

    socket.emit('channels-list', channelsList)
  })

  socket.on('send-private-message', ({ to, message }) => {
    const senderName = users[socket.id]
    if (!senderName) return

    const recipientSocketId = Object.keys(users).find(socketId => users[socketId] === to)
    
    if (recipientSocketId) {
      const privateMessage = {
        user: senderName,
        text: message,
        date: new Date(),
        type: 'private',
        to: to
      }

      io.to(recipientSocketId).emit('private-message', privateMessage)
      
      socket.emit('private-message-sent', {
        to: to,
        message: message,
        success: true
      })
      
      console.log(`📩 Message privé de ${senderName} vers ${to}: ${message}`)
    } else {
      socket.emit('private-message-sent', {
        to: to,
        message: message,
        success: false,
        error: `Utilisateur "${to}" introuvable`
      })
    }
  })
})

const PORT = 3001
server.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`)
})