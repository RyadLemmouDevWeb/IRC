# 1Discord2Plus 💬

Une application de messagerie instantanée inspirée d'IRC, développée en collaboration par **Matheo** et **Ryad**.

## 🎯 À propos

1Discord2Plus est une application de chat en temps réel moderne qui combine la simplicité d'IRC avec une interface utilisateur élégante. L'application permet aux utilisateurs de créer des channels, d'envoyer des messages instantanés et de gérer leur profil dans un environnement interactif.

## ✨ Fonctionnalités

### 🔐 Authentification
- Connexion avec nom d'utilisateur personnalisé
- Modification du profil utilisateur en temps réel
- Persistance de la session dans le navigateur

### 💬 Messagerie
- **Chat en temps réel** avec WebSocket (Socket.io)
- Messages système informatifs
- Historique des messages par channel
- Interface utilisateur intuitive

### 🏠 Gestion des channels
- **Création de channels** personnalisés
- **Édition du nom** des channels (propriétaire uniquement)
- **Suppression manuelle** des channels
- **Suppression automatique** après 5 minutes d'inactivité
- Notifications système pour tous les événements

### 👥 Gestion des utilisateurs
- Liste des utilisateurs connectés
- Notifications de connexion/déconnexion
- Gestion des membres par channel
- Changement de pseudo en temps réel

### 🎨 Interface utilisateur
- Design moderne avec **Chakra UI** et **Tailwind CSS**
- Mode sombre/clair
- Interface responsive
- Icônes React Icons
- Animations et transitions fluides

## 🛠️ Technologies utilisées

### Frontend
- **React** 19.1.0 - Interface utilisateur
- **Vite** - Build tool et développement
- **Chakra UI** - Composants UI
- **Tailwind CSS** - Styles utilitaires
- **Socket.io Client** - Communication temps réel
- **React Icons** - Iconographie
- **Next Themes** - Gestion des thèmes

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **Socket.io** - WebSocket temps réel
- **CORS** - Gestion des origines croisées

## 🚀 Installation et lancement

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation

1. **Clonez le repository**
   ```bash
   git clone https://github.com/votre-username/W-JSC-502-PAR-2-1-irc-matheo.ritou.git
   cd W-JSC-502-PAR-2-1-irc-matheo.ritou
   ```

2. **Installez les dépendances du serveur**
   ```bash
   cd server
   npm install
   ```

3. **Installez les dépendances du client**
   ```bash
   cd ../client
   npm install
   ```

### Lancement

1. **Démarrez le serveur** (dans le dossier `server`)
   ```bash
   node server.js
   ```
   Le serveur démarre sur le port 3001

2. **Démarrez le client** (dans le dossier `client`)
   ```bash
   npm run dev
   ```
   L'application client démarre sur le port 5173

3. **Accédez à l'application**
   Ouvrez votre navigateur sur `http://localhost:5173`

## 📁 Structure du projet

```
├── client/                 # Application React
│   ├── src/
│   │   ├── components/     # Composants React
│   │   │   ├── ChannelItem.jsx
│   │   │   ├── ChannelList.jsx
│   │   │   ├── ChannelMessages.jsx
│   │   │   ├── EditProfile.jsx
│   │   │   ├── LoginForm.jsx
│   │   │   ├── MessageItem.jsx
│   │   │   └── ui/         # Composants UI
│   │   ├── App.jsx         # Composant principal
│   │   └── main.jsx        # Point d'entrée
│   ├── package.json
│   └── vite.config.js
├── server/                 # Serveur Node.js
│   ├── server.js           # Serveur Express + Socket.io
│   └── package.json
└── README.md
```

## 🎮 Utilisation

1. **Connexion** : Entrez votre nom d'utilisateur sur la page de connexion
2. **Créer un channel** : Cliquez sur "Créer un channel" et donnez-lui un nom
3. **Rejoindre un channel** : Cliquez sur un channel existant dans la liste
4. **Envoyer des messages** : Tapez votre message et appuyez sur Entrée
5. **Gérer vos channels** : Modifiez ou supprimez vos channels (propriétaire uniquement)
6. **Modifier votre profil** : Cliquez sur l'icône profil pour changer votre nom

## 🔧 Fonctionnalités techniques

- **WebSocket en temps réel** pour une communication instantanée
- **Gestion automatique des timeouts** pour les channels inactifs
- **Notifications système** pour tous les événements
- **Persistance des données** en mémoire (sessions)
- **Gestion des déconnexions** utilisateur
- **Interface responsive** pour mobile et desktop

## 🎨 Design

L'application utilise un design moderne inspiré de Discord avec :
- Palette de couleurs cohérente
- Animations fluides
- Mode sombre/clair
- Interface intuitive et accessible

## 🤝 Contributeurs

- **Matheo** - Développeur
- **Ryad** - Développeur

## 📝 License

Ce projet est développé dans le cadre d'un projet éducatif.

## 🐛 Problèmes connus

- Les données sont stockées en mémoire (redémarrage du serveur = perte des données)
- Pas de persistance des messages entre les sessions

## 🔮 Améliorations futures

- Base de données pour la persistance
- Authentification sécurisée
- Messages privés
- Partage de fichiers
- Emojis et réactions
- Notifications push
