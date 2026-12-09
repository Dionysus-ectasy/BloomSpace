
import React, { useState, useEffect } from "react";
import { api } from "../lib/api";
import "./Community.css";

const FIELDS = ["Coordination", "Operations", "Marketing", "Design", "Data"];
const FILTERS = ["All", ...FIELDS];

const SEED_POSTS = [
  {
    id: 1,
    author: "Workspace lead",
    role: "BloomSpace community",
    field: "Coordination",
    text: "Welcome to the workspace! Introduce yourself and tell us what you are looking forward to learning.",
    likes: 0,
    replies: [],
    createdAt: "Just now",
  },
  {
    id: 2,
    author: "Program mentor",
    role: "BloomSpace community",
    field: "Coordination",
    text: "A useful habit: end each project update with a clear next step and an owner. What works for your team?",
    likes: 0,
    replies: [],
    createdAt: "Just now",
  },
];

const MENTORS = [
  { id: 1, name: "Program mentor", online: true, last: "Ask me about coordination" },
  { id: 2, name: "Workspace lead", online: true, last: "Welcome! How can I help?" },
  { id: 3, name: "Design mentor", online: false, last: "Share your portfolio for feedback" },
];

function getUserName() {
  try {
    const u = JSON.parse(localStorage.getItem("bloomUser") || "{}");
    return u.name || u.fullName || "You";
  } catch (e) {
    return "You";
  }
}

export default function Community() {
  const [view, setView] = useState("board");

  const [posts, setPosts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bloomCommunityPosts") || "null") || SEED_POSTS;
    } catch (e) {
      return SEED_POSTS;
    }
  });

  const [text, setText] = useState("");
  const [field, setField] = useState("Coordination");
  const [filter, setFilter] = useState("All");
  const [replyText, setReplyText] = useState({});
  const [openReplies, setOpenReplies] = useState({});
  const [activeMentor, setActiveMentor] = useState(MENTORS[0]);
  const [chatText, setChatText] = useState("");

  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bloomCommunityChats") || "{}");
    } catch (e) {
      return {};
    }
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userName] = useState(() => getUserName());

  // GET COMMUNITY POSTS FROM API
  useEffect(() => {
    async function fetchPosts() {
      try {
        setLoading(true);
        setError("");

        const data = await api("/community/posts");

        const receivedPosts = Array.isArray(data)
          ? data
          : data.posts || data.data || [];

        setPosts(receivedPosts);

      } catch (err) {
        console.error("Community API error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  useEffect(() => {
    localStorage.setItem("bloomCommunityPosts", JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem("bloomCommunityChats", JSON.stringify(chats));
  }, [chats]);

  // CREATE POST
  const handlePost = async () => {
    if (!text.trim()) {
      return alert("Write something first");
    }

    try {
      const newPost = await api("/community/posts", {
        method: "POST",
        body: JSON.stringify({
          text: text.trim(),
          field,
        }),
      });

      const post = newPost.post || newPost.data || newPost;

      setPosts((previous) => [
        {
          ...post,
          author: post.author || userName,
          role: post.role || "You",
          field: post.field || field,
          text: post.text || text.trim(),
          likes: post.likes || 0,
          replies: post.replies || [],
          createdAt: post.createdAt || "Just now",
          mine: true,
        },
        ...previous,
      ]);

      setText("");

    } catch (err) {
      alert("Could not create post: " + err.message);
    }
  };

  // LIKE POST
  const handleLike = async (id) => {
    try {
      await api(`/community/posts/${id}/like`, {
        method: "POST",
      });

      setPosts((previous) =>
        previous.map((p) =>
          p.id === id ? { ...p, likes: p.likes + 1 } : p
        )
      );

    } catch (err) {
      alert("Could not like post: " + err.message);
    }
  };

  // DELETE POST
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;

    try {
      await api(`/community/posts/${id}`, {
        method: "DELETE",
      });

      setPosts((previous) => previous.filter((p) => p.id !== id));

    } catch (err) {
      alert("Could not delete post: " + err.message);
    }
  };

  // REPLY TO POST
  const handleReply = async (id) => {
    const reply = (replyText[id] || "").trim();

    if (!reply) return;

    try {
      const data = await api(`/community/posts/${id}/replies`, {
        method: "POST",
        body: JSON.stringify({ text: reply }),
      });

      const newReply = data.reply || data.data || data;

      setPosts((previous) =>
        previous.map((p) =>
          p.id === id
            ? {
                ...p,
                replies: [...(p.replies || []), {
                  ...newReply,
                  id: newReply.id || Date.now(),
                  author: newReply.author || userName,
                  text: newReply.text || reply,
                }],
              }
            : p
        )
      );

      setReplyText((previous) => ({
        ...previous,
        [id]: "",
      }));

    } catch (err) {
      alert("Could not send reply: " + err.message);
    }
  };

  const filtered =
    filter === "All"
      ? posts
      : posts.filter((p) => p.field === filter);

  const activeChat = chats[activeMentor.id] || [
    { from: "them", text: activeMentor.last },
  ];

  // PRIVATE MESSAGES (currently stored locally)
  const sendChat = () => {
    if (!chatText.trim()) return;

    const msg = {
      from: "me",
      text: chatText.trim(),
    };

    const next = {
      ...chats,
      [activeMentor.id]: [...activeChat, msg],
    };

    setChats(next);
    setChatText("");
  };

  const handleSignOut = () => {
    localStorage.removeItem("bloomUser");
    localStorage.removeItem("bloomCycle");
    localStorage.removeItem("bloomToken");
    window.location.hash = "Login";
  };

  return (
    <div className="com-page">

      <header className="com-header">
        <div className="com-logo">BloomSpace</div>

        <nav className="com-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#portfolio">Portfolio</a>
          <a href="#analytics">Analytics</a>
          <a href="#roadmap">Roadmap</a>
          <a href="#certificate">Certificate</a>
          <a href="#resources">Resources</a>
          <a href="#community" className="active">Community Hub</a>
          <a href="#messages">Messages</a>
          <a href="#profile">Profile</a>
        </nav>

        <div className="com-top-right">
          <button
            className="com-rating-btn"
            onClick={() => (window.location.hash = "rating")}
          >
            ★ Rating
          </button>

          <button
            className="com-signout-btn"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="com-dotted"></div>

      <main className="com-main">

        <section className="com-top">
          <div>
            <h1>Community Hub</h1>
            <p>
              Learn together. Share a question, a win or a useful resource.
            </p>
          </div>

          <div className="com-view-tabs">
            <button
              className={view === "board" ? "active" : ""}
              onClick={() => setView("board")}
            >
              Public board
            </button>

            <button
              className={view === "messages" ? "active" : ""}
              onClick={() => setView("messages")}
            >
              Private messages
            </button>
          </div>
        </section>

        {view === "board" ? (
          <>

            {/* API LOADING AND ERRORS */}

            {loading && <p>Loading community posts...</p>}

            {error && (
              <p style={{ color: "red" }}>
                API Error: {error}
              </p>
            )}

            {/* POST BOX */}

            <section className="com-post-box">
              <p className="com-label">
                POSTING AS: {userName.toUpperCase()}
              </p>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What would you like to share with the community?"
                rows={3}
              />

              <div className="com-field-row">
                <span className="com-label">FIELD</span>

                <div className="com-fields">
                  {FIELDS.map((f) => (
                    <button
                      key={f}
                      className={field === f ? "active" : ""}
                      onClick={() => setField(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="com-post-footer">
                <span>Keep it helpful. Keep it kind.</span>

                <button
                  className="com-post-btn"
                  onClick={handlePost}
                >
                  Post to board →
                </button>
              </div>
            </section>

            {/* FILTER */}

            <div className="com-filter-row">
              <span className="com-label">FILTER</span>

              <div className="com-filters">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    className={filter === f ? "active" : ""}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* POSTS */}

            <div className="com-posts">
              {!loading && filtered.length === 0 && (
                <p className="com-empty">
                  No posts for {filter} yet. Be the first to post!
                </p>
              )}

              {filtered.map((post) => (
                <div className="com-post" key={post.id}>

                  <div className="com-post-head">
                    <div>
                      <b>{post.author}</b>
                      <span>
                        {post.role} • {post.createdAt}
                      </span>
                    </div>

                    <span className="com-post-field">
                      {post.field}
                    </span>
                  </div>

                  <p className="com-post-text">
                    {post.text}
                  </p>

                  <p
                    className="com-replies-count"
                    onClick={() =>
                      setOpenReplies({
                        ...openReplies,
                        [post.id]: !openReplies[post.id],
                      })
                    }
                  >
                    {(post.replies || []).length} REPLIES{" "}
                    {openReplies[post.id] ? "▲" : "▼"}
                  </p>

                  <div className="com-actions">
                    <button onClick={() => handleLike(post.id)}>
                      ♡ {post.likes || 0} Like
                    </button>

                    <button
                      onClick={() =>
                        setOpenReplies({
                          ...openReplies,
                          [post.id]: true,
                        })
                      }
                    >
                      💬 Reply
                    </button>

                    {post.mine && (
                      <button
                        className="danger"
                        onClick={() => handleDelete(post.id)}
                      >
                        🗑 Delete
                      </button>
                    )}
                  </div>

                  {openReplies[post.id] && (
                    <div className="com-reply-box">

                      {(post.replies || []).map((r) => (
                        <div key={r.id} className="com-reply">
                          <b>{r.author}:</b> {r.text}
                        </div>
                      ))}

                      <div className="com-reply-input">
                        <input
                          value={replyText[post.id] || ""}
                          onChange={(e) =>
                            setReplyText({
                              ...replyText,
                              [post.id]: e.target.value,
                            })
                          }
                          placeholder="Write a reply..."
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleReply(post.id)
                          }
                        />

                        <button onClick={() => handleReply(post.id)}>
                          Send
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              ))}
            </div>

          </>
        ) : (

          /* PRIVATE MESSAGES */

          <section className="com-chat-wrap">

            <div className="com-mentors">
              {MENTORS.map((m) => (
                <button
                  key={m.id}
                  className={activeMentor.id === m.id ? "active" : ""}
                  onClick={() => setActiveMentor(m)}
                >
                  <span className={`dot ${m.online ? "online" : ""}`}></span>

                  <span>
                    <b>{m.name}</b>
                    <small>{m.last}</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="com-chat">

              <div className="com-chat-head">
                <b>{activeMentor.name}</b>
                <span>
                  {activeMentor.online ? "● Online" : "○ Offline"}
                </span>
              </div>

              <div className="com-chat-body">
                {activeChat.map((m, i) => (
                  <div
                    key={i}
                    className={`com-msg ${m.from === "me" ? "me" : "them"}`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>

              <div className="com-chat-input">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={`Message ${activeMentor.name}...`}
                  onKeyDown={(e) =>
                    e.key === "Enter" && sendChat()
                  }
                />

                <button onClick={sendChat}>
                  Send →
                </button>
              </div>

            </div>
          </section>
        )}

      </main>
    </div>
  );
}
