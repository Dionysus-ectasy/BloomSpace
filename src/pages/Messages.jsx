
import React, { useState, useEffect, useCallback } from "react";
import { api } from "../lib/api";
import "./Messages.css";

const CONTACTS = [
  { id: "program", name: "Program lead", sub: "Your workspace mentor", online: true },
  { id: "operations", name: "Operations lead", sub: "Start a conversation", online: true },
  { id: "marketing", name: "Marketing lead", sub: "Start a conversation", online: false },
  { id: "design", name: "Design lead", sub: "Start a conversation", online: true },
  { id: "data", name: "Data lead", sub: "Start a conversation", online: false },
  { id: "peer", name: "Peer contact", sub: "Start a conversation", online: true },
];

const SEED = {
  program: [
    {
      from: "them",
      text: "Welcome to BloomSpace! I am here if you need help finding your way around. What would you like to work on first?",
      time: "TODAY · 9:00 AM",
    },
  ],
  operations: [
    {
      from: "them",
      text: "Hi! I can help you with operations, planning and handoffs. What are you working on?",
      time: "TODAY · 9:00 AM",
    },
  ],
  marketing: [
    {
      from: "them",
      text: "Hi! Ask me anything about marketing, campaigns and storytelling.",
      time: "TODAY · 9:00 AM",
    },
  ],
  design: [
    {
      from: "them",
      text: "Hi! Share your design work and I go give you feedback.",
      time: "TODAY · 9:00 AM",
    },
  ],
  data: [
    {
      from: "them",
      text: "Hi! I can help you understand data, dashboards and reports.",
      time: "TODAY · 9:00 AM",
    },
  ],
  peer: [
    {
      from: "them",
      text: "Hey! I dey for same journey like you. How your tasks dey go?",
      time: "TODAY · 9:00 AM",
    },
  ],
};

function getUserName() {
  try {
    const user = JSON.parse(
      localStorage.getItem("bloomUser") || "{}"
    );

    return user.name || user.fullName || "You";
  } catch {
    return "You";
  }
}

function loadLocalChats() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("bloomMessages") || "null"
    );

    return saved || SEED;
  } catch {
    return SEED;
  }
}

export default function Messages() {
  const [activeId, setActiveId] = useState("program");
  const [chats, setChats] = useState(loadLocalChats);
  const [text, setText] = useState("");

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const active = CONTACTS.find((c) => c.id === activeId);
  const messages = chats[activeId] || [];

  // Save conversations locally as a fallback
  useEffect(() => {
    localStorage.setItem(
      "bloomMessages",
      JSON.stringify(chats)
    );
  }, [chats]);

  // Load messages for the selected contact
  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api(
        `/messages?contactId=${encodeURIComponent(activeId)}`
      );

      const data = response.data || response;

      const serverMessages = Array.isArray(data)
        ? data
        : data.messages;

      if (Array.isArray(serverMessages)) {
        const formattedMessages = serverMessages.map((message) => ({
          ...message,
          from:
            message.from === "me" ||
            message.sender === "user"
              ? "me"
              : "them",
          text: message.text || message.content || "",
          time:
            message.time ||
            (message.createdAt
              ? new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : ""),
        }));

        setChats((previous) => ({
          ...previous,
          [activeId]: formattedMessages,
        }));
      }
    } catch (err) {
      console.error("Could not load messages:", err);
      setError(
        err.message || "Could not load this conversation."
      );
    } finally {
      setLoading(false);
    }
  }, [activeId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Send a message
  const send = async () => {
    const messageText = text.trim();

    if (!messageText || sending) return;

    setSending(true);
    setError("");

    const now = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    try {
      const response = await api("/messages", {
        method: "POST",
        body: JSON.stringify({
          recipientId: activeId,
          text: messageText,
        }),
      });

      const data = response.data || response;
      const savedMessage = data.message || data;

      const newMessage = {
        ...savedMessage,
        from: "me",
        text: savedMessage.text || savedMessage.content || messageText,
        time:
          savedMessage.time ||
          (savedMessage.createdAt
            ? new Date(savedMessage.createdAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : now),
      };

      setChats((previous) => ({
        ...previous,
        [activeId]: [
          ...(previous[activeId] || []),
          newMessage,
        ],
      }));

      setText("");
    } catch (err) {
      console.error("Could not send message:", err);

      setError(
        err.message || "Message could not be sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  // Sign out
  const handleSignOut = async () => {
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error("Sign out request failed:", err);
    }

    localStorage.removeItem("bloomUser");
    localStorage.removeItem("bloomToken");
    localStorage.removeItem("bloomCycle");
    localStorage.removeItem("bloomCycleStarted");
    localStorage.removeItem("bloomLoggedIn");

    window.location.hash = "Login";
  };

  return (
    <div className="msg-page">
      <header className="msg-header">
        <div className="msg-logo">BloomSpace</div>

        <nav className="msg-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community">Community Hub</a>
          <a href="#messages" className="active">
            Messages
          </a>
          <a href="#profile">Profile</a>
          <a href="#analytics">Analytics</a>
        </nav>

        <div className="msg-top-right">
          <button
            className="msg-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="msg-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="msg-dotted"></div>

      <main className="msg-main">
        <h1>Private messages</h1>

        <p className="msg-sub">
          Connect directly with your workspace leads and peers.
        </p>

        {error && (
          <p
            role="alert"
            style={{ color: "red", marginBottom: "12px" }}
          >
            {error}
          </p>
        )}

        <div className="msg-wrap">
          {/* LEFT - CONTACTS */}
          <div className="msg-contacts">
            {CONTACTS.map((contact) => (
              <button
                key={contact.id}
                className={
                  activeId === contact.id ? "active" : ""
                }
                onClick={() => setActiveId(contact.id)}
              >
                <b>{contact.name}</b>

                <span>{contact.sub}</span>

                <i>
                  {contact.online ? "● Online" : "○ Offline"}
                </i>
              </button>
            ))}
          </div>

          {/* RIGHT - CHAT */}
          <div className="msg-chat">
            <div className="msg-chat-head">
              <b>{active?.name}</b>

              <span>WORKSPACE MENTOR</span>
            </div>

            <div className="msg-chat-body">
              {loading ? (
                <p>Loading messages...</p>
              ) : messages.length === 0 ? (
                <p>No messages yet. Start a conversation!</p>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={message.id || index}
                    className={`msg-bubble ${
                      message.from === "me" ? "me" : "them"
                    }`}
                  >
                    <p>{message.text}</p>

                    <small>{message.time}</small>
                  </div>
                ))
              )}
            </div>

            <div className="msg-input">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Message..."
                disabled={sending}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    send();
                  }
                }}
              />

              <button
                onClick={send}
                disabled={sending || !text.trim()}
              >
                {sending ? "Sending..." : "Send →"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
