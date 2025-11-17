import { useState, useRef, useEffect } from "react";
import io from "socket.io-client";
import LoginForm from "./components/LoginForm";
import EditProfile from "./components/EditProfile";
import ChannelList from "./components/ChannelList";
import ChannelMessages from "./components/ChannelMessages";
import { LuUser, LuSettings, LuHash, LuLogOut } from "react-icons/lu";
import "./App.css";

const SOCKET_URL = "http://localhost:3001";

function App() {
  const [username, setUsername] = useState(
    () => localStorage.getItem("username") || ""
  );
  const [isConnected, setIsConnected] = useState(
    () => !!localStorage.getItem("username")
  );
  const [isEditing, setIsEditing] = useState(false);
  const [channels, setChannels] = useState({});
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);
  const [privateMessages, setPrivateMessages] = useState([]);
  const socketRef = useRef(null);
  const selectedChannelRef = useRef(selectedChannel);

  useEffect(() => {
    selectedChannelRef.current = selectedChannel;
  }, [selectedChannel]);

  useEffect(() => {
    if (isConnected && username) {
      console.log("Connexion à la socket avec username:", username);

      socketRef.current = io(SOCKET_URL);

      socketRef.current.on("connect", () => {
        console.log("Socket connectée, envoi du username");
        socketRef.current.emit("set-username", username);
      });

      socketRef.current.on("channels-updated", (chs) => {
        console.log("Channels reçus:", chs);
        setChannels(chs);
      });

      socketRef.current.on("message", ({ channelId, message }) => {
        console.log("Message reçu pour channel:", channelId, message);

        setChannels((prev) => {
          if (prev[channelId]) {
            return {
              ...prev,
              [channelId]: {
                ...prev[channelId],
                messages: [...(prev[channelId].messages || []), message],
              },
            };
          }
          return prev;
        });

        if (channelId === selectedChannelRef.current) {
          setMessages((prev) => [...prev, message]);
        }
      });

      socketRef.current.on("users-list", (userList) => {
        setUsers(userList);
        setShowUsers(true);
      });

      socketRef.current.on("channels-list", (channelsList) => {
        const channelsText =
          channelsList.length > 0
            ? `📋 Channels disponibles :\n${channelsList
                .map(
                  (ch) =>
                    `• #${ch.name} (${ch.memberCount} membre${
                      ch.memberCount > 1 ? "s" : ""
                    }) - créé par ${ch.owner}`
                )
                .join("\n")}`
            : "📋 Aucun channel disponible";

        const systemMessage = {
          user: "Système",
          text: channelsText,
          date: new Date(),
          type: "system",
        };

        if (selectedChannelRef.current) {
          setMessages((prev) => [...prev, systemMessage]);
        }
      });

      socketRef.current.on("private-message", (message) => {

        const privateMsg = {
          ...message,
          text: `[Message privé de ${message.user}] ${message.text}`,
          type: "private",
        };


        setPrivateMessages((prev) => [...prev, privateMsg]);
        if (selectedChannelRef.current) {
          setMessages((prev) => [...prev, privateMsg]);
        }
        console.log(
          `📩 Message privé reçu de ${message.user}: ${message.text}`
        );
      });

      socketRef.current.on("private-message-sent", (data) => {
        const confirmMsg = {
          user: "Système",
          text: data.success
            ? `✅ Message privé envoyé à ${data.to}: "${data.message}"`
            : `❌ Erreur: ${data.error}`,
          date: new Date(),
          type: "system",
        };

        if (selectedChannelRef.current) {
          setMessages((prev) => [...prev, confirmMsg]);
        }
      });

      socketRef.current.on("disconnect", () => {
        console.log("Socket déconnectée");
      });

      return () => {
        console.log("Nettoyage de la socket");
        if (socketRef.current) {
          socketRef.current.disconnect();
          socketRef.current = null;
        }
      };
    }
  }, [isConnected, username]);

  useEffect(() => {
    if (selectedChannel && channels[selectedChannel]) {
      setMessages(channels[selectedChannel].messages || []);
    } else {
      setMessages([]);
    }
  }, [selectedChannel, channels]);

  useEffect(() => {
    if (selectedChannel && !channels[selectedChannel]) {
      setSelectedChannel(null);
    }
  }, [channels, selectedChannel]);

  const handleCreateChannel = (name) => {
    console.log("Tentative de création de channel:", name);
    const channelName = Array.isArray(name) ? name.join(" ") : name;
    if (socketRef.current && channelName.trim()) {
      socketRef.current.emit("create-channel", channelName.trim());
    } else {
      console.error("Socket non disponible ou nom vide");
    }
  };

  const handleEditChannel = (id, newName) => {
    if (socketRef.current) {
      socketRef.current.emit("edit-channel", { channelId: id, newName });
    }
  };

  const handleDeleteChannel = (id) => {
    if (socketRef.current) {
      socketRef.current.emit("delete-channel", id);
    }
    if (selectedChannel === id) setSelectedChannel(null);
  };

  const handleNick = (args) => {
    const newName = args.join(" ");
    if (newName.trim()) {
      handleSave(newName);
    }
  };

  const handleUsers = () => {
    if (socketRef.current) {
      socketRef.current.emit("get-users");
    }
  };

  const handleDelete = (args) => {
    if (args.length > 0) {
      handleDeleteChannel(args[0]);
    }
  };

  const handleJoin = (args) => {
    if (args.length > 0) {
      setSelectedChannel(args[0]);
    }
  };

  const handleLeave = () => {
    setSelectedChannel(null);
  };

  const handleList = (args) => {
    const filter = args.join(" ");
    if (socketRef.current) {
      socketRef.current.emit("list-channels", filter);
    }
  };

  const handleMsg = (args) => {
    if (args.length > 1 && socketRef.current) {
      const to = args[0];
      const message = args.slice(1).join(" ");
      socketRef.current.emit("send-private-message", { to, message });
    }
  };

  const commandArray = {
    "/nick": handleNick,
    "/create": handleCreateChannel,
    "/users": handleUsers,
    "/delete": handleDelete,
    "/join": handleJoin,
    "/leave": handleLeave,
    "/list": handleList,
    "/msg": handleMsg,
  };

  const handleSendMessage = (text) => {
    console.log(
      "Tentative d'envoi de message:",
      text,
      "dans channel:",
      selectedChannel
    );
    if (!text.trim()) return;
    const [command, ...args] = text.trim().split(/\s+/);
    console.log("Commande détectée:", command, "Args:", args);
    if (commandArray[command]) {
      commandArray[command](args);
      return;
    }
    if (selectedChannel && socketRef.current) {
      socketRef.current.emit("send-message", {
        channelId: selectedChannel,
        message: text,
      });
    } else {
      console.error("Pas de channel sélectionné ou socket indisponible");
    }
  };

  const handleConnect = (name) => {
    console.log("Connexion utilisateur:", name);
    setUsername(name);
    setIsConnected(true);
    localStorage.setItem("username", name);
  };

  const handleEdit = () => setIsEditing(true);

  const handleSave = (newName) => {
    console.log("Changement de pseudo:", username, "->", newName);

    if (socketRef.current && newName.trim() !== "") {
      setUsername(newName);
      setIsEditing(false);
      localStorage.setItem("username", newName);
      socketRef.current.emit("update-username", newName);
      console.log("Pseudo changé avec succès");
    }
  };

  const handleCancel = () => setIsEditing(false);

  const handleDisconnect = () => {
    console.log("Déconnexion utilisateur");
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    localStorage.removeItem("username");
    setIsConnected(false);
    setUsername("");
    setChannels({});
    setSelectedChannel(null);
    setMessages([]);
  };

  useEffect(() => {
    if (!socketRef.current) return;

    const onUsersList = (userList) => {
      setMessages((prev) => [
        ...prev,
        {
          type: "system",
          text: `Utilisateurs connectés : ${userList.join(", ")}`,
          date: new Date().toISOString(),
        },
      ]);
    };

    socketRef.current.on("users-list", onUsersList);
    return () => {
      if (socketRef.current) {
        socketRef.current.off("users-list", onUsersList);
      }
    };
  }, [socketRef.current]);

  if (!isConnected) {
    return <LoginForm onConnect={handleConnect} />;
  }

  if (isEditing) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--color-bg-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
      >
        <div
          className="card"
          style={{ padding: "32px", width: "100%", maxWidth: "448px" }}
        >
          <EditProfile
            username={username}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{ minHeight: "100vh", backgroundColor: "var(--color-bg-primary)" }}
    >
      <header
        className="card-dark"
        style={{
          borderBottom: "2px solid var(--color-discord-light)",
          borderRadius: "0",
          margin: "0",
        }}
      >
        <div
          style={{
            maxWidth: "1280px",
            margin: "0 auto",
            padding: "0 20px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "64px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  backgroundColor: "var(--color-discord-primary)",
                  padding: "8px",
                  borderRadius: "8px",
                }}
              >
                <LuHash style={{ color: "white", fontSize: "20px" }} />
              </div>
              <h1
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "var(--color-discord-text)",
                  margin: "0",
                }}
              >
                1Discord
                <span style={{ color: "var(--color-discord-primary)" }}>2</span>
                Plus
              </h1>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "var(--color-discord-text)",
                }}
              >
                <LuUser style={{ fontSize: "18px" }} />
                <span style={{ fontWeight: "500" }}>{username}</span>
              </div>
              <button
                onClick={handleEdit}
                className="btn-secondary px-3 py-2"
                title="Modifier le profil"
                style={{
                  padding: "8px",
                  borderRadius: "8px",
                  transition: "all 0.2s",
                  color: "var(--color-discord-muted)",
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = "var(--color-discord-text)";
                  e.target.style.backgroundColor = "var(--color-bg-tertiary)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "var(--color-discord-muted)";
                  e.target.style.backgroundColor = "transparent";
                }}
              >
                <LuSettings style={{ fontSize: "18px" }} />
              </button>
              <button
                onClick={handleDisconnect}
                className="btn-danger px-3 py-2"
                title="Se déconnecter"
                style={{
                  padding: "8px",
                  borderRadius: "8px",
                  transition: "all 0.2s",
                  color: "var(--color-discord-muted)",
                  border: "none",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#ed4245";
                  e.target.style.backgroundColor = "var(--color-bg-tertiary)";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "var(--color-discord-muted)";
                  e.target.style.backgroundColor = "transparent";
                }}
              >
                <LuLogOut style={{ fontSize: "18px" }} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: window.innerWidth < 1024 ? "column" : "row",
            gap: "20px",
            height: "calc(100vh - 120px)",
          }}
        >
          <div
            style={{
              width: window.innerWidth < 1024 ? "100%" : "320px",
              flexShrink: 0,
            }}
          >
            <div className="card" style={{ padding: "24px", height: "100%" }}>
              <ChannelList
                channels={channels}
                currentUser={username}
                onSelect={setSelectedChannel}
                onCreate={handleCreateChannel}
                onEdit={handleEditChannel}
                onDelete={handleDeleteChannel}
                selectedId={selectedChannel}
              />
            </div>
          </div>

          <div style={{ flex: "1", minWidth: "0" }}>
            <div
              className="card"
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {selectedChannel ? (
                <>
                  <div
                    style={{
                      padding: "16px 24px",
                      borderBottom: "1px solid #ced4da",
                      backgroundColor: "var(--color-bg-tertiary)",
                      borderRadius: "12px 12px 0 0",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <LuHash style={{ color: "var(--color-discord-muted)" }} />
                      <h2
                        style={{
                          fontWeight: "600",
                          color: "var(--color-discord-text)",
                          margin: "0",
                          fontSize: "16px",
                        }}
                      >
                        {channels[selectedChannel]?.name}
                      </h2>
                      <span
                        style={{
                          fontSize: "12px",
                          color: "var(--color-discord-muted)",
                          backgroundColor: "var(--color-bg-primary)",
                          padding: "2px 8px",
                          borderRadius: "12px",
                        }}
                      >
                        {channels[selectedChannel]?.members?.length || 0}{" "}
                        membre(s)
                      </span>
                    </div>
                  </div>

                  <div style={{ flex: "1", padding: "20px", minHeight: 0 }}>
                    <ChannelMessages
                      messages={messages}
                      onSend={handleSendMessage}
                      disabled={!selectedChannel}
                      commands={Object.keys(commandArray)}
                    />
                  </div>
                </>
              ) : (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        backgroundColor: "var(--color-bg-tertiary)",
                        padding: "16px",
                        borderRadius: "50%",
                        width: "64px",
                        height: "64px",
                        margin: "0 auto 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <LuHash
                        style={{
                          fontSize: "24px",
                          color: "var(--color-discord-muted)",
                        }}
                      />
                    </div>
                    <h3
                      style={{
                        fontSize: "18px",
                        fontWeight: "500",
                        margin: "0 0 8px 0",
                        color: "var(--color-discord-text)",
                      }}
                    >
                      Sélectionnez un channel
                    </h3>
                    <p
                      style={{
                        color: "var(--color-discord-muted)",
                        margin: "0",
                      }}
                    >
                      Choisissez un channel dans la liste pour commencer à
                      discuter
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
