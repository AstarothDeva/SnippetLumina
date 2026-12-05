import { useEffect, useState } from "react";
import { api } from "./api.js";

const isStaging = window.location.hostname.includes("-dev.");

function SharedSnippetPage() {
  const [snippet, setSnippet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");

    if (!token) {
      setError("Invalid or missing sharing link.");
      setLoading(false);
      return;
    }

    api
      .get(`snippets.php?token=${encodeURIComponent(token)}`)
      .then((data) => {
        const shared = data.snippets?.find(
          (item) => item.visibility === "shared",
        );

        if (!shared) {
          setError("Snippet not found or sharing link is invalid.");
        } else {
          setSnippet(shared);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <main className="login-page">Loading shared snippet...</main>;
  }

  if (error) {
    return (
      <main className="login-page">
        <section className="login-card">
          <h2>Unable to open snippet</h2>
          <p>{error}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="login-page">
      <section className="login-card shared-viewer">
        <div className="login-brand">
          <h1>
            Snippet<span>Lumina</span>
          </h1>
          <p>Shared code snippet</p>
        </div>

        <h2>{snippet.title}</h2>
        <p className="creator-label">
          Created by <span>{snippet.creator_username || "Unknown"}</span>
        </p>
        <p className="muted">
          {snippet.visibility} · #{snippet.snippet_id}
        </p>

        <pre className="code-preview">
          <code>{snippet.code}</code>
        </pre>
      </section>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [snippets, setSnippets] = useState([]);
  const [starred, setStarred] = useState([]);
  const [activeView, setActiveView] = useState("dashboard");
  const [languages, setLanguages] = useState([]);
  const [tags, setTags] = useState([]);
  const [newTagName, setNewTagName] = useState("");
  const [editingTag, setEditingTag] = useState(null);
  const [languageName, setLanguageName] = useState("");
  const [editingLanguage, setEditingLanguage] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [sort, setSort] = useState("newest");
  const [saving, setSaving] = useState(false);
  const [reports, setReports] = useState([]);
  const [previewReport, setPreviewReport] = useState(null);

  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    code: "",
    language_id: "",
    visibility: "private",
    tag_ids: [],
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function loadDashboard(
    currentSort = sort,
    currentPage = page,
    currentView = activeView,
    currentLanguage = selectedLanguage,
    currentTag = selectedTag,
  ) {
    try {
      const [snippetData, languageData, tagData, starData] = await Promise.all([
        api.get(
          `snippets.php?sort=${currentSort}&page=${currentPage}&limit=20&view=${currentView}&language=${encodeURIComponent(currentLanguage)}&tag=${encodeURIComponent(currentTag)}`,
        ),
        api.get("languages.php"),
        api.get("tags.php"),
        api.get("stars.php"),
      ]);

      setSnippets(snippetData.snippets || []);
      setTotalPages(snippetData.total_pages || 1);
      setLanguages(languageData.languages || []);
      setTags(tagData.tags || []);
      setStarred(starData.stars || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    api
      .get("auth.php")
      .then((data) => {
        setUser(data.user);
        if (data.user) loadDashboard();
      })
      .catch(() => setError("Unable to connect to the server."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user && user.role === "admin" && activeView === "reports") {
      loadReports();
    }
  }, [user, activeView]);

  async function login(e) {
    e.preventDefault();
    setError("");

    try {
      const data = await api.post("auth.php", { username, password });
      setUser(data.user);
      setPassword("");
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function logout() {
    try {
      await api.del("auth.php");
      setUser(null);
      setSnippets([]);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({
      title: "",
      code: "",
      language_id: languages[0]?.language_id || "",
      visibility: "private",
      tag_ids: [],
    });
    setFormOpen(true);
    setError("");
  }

  function openEdit(snippet) {
    setEditing(snippet.snippet_id);
    setForm({
      title: snippet.title,
      code: snippet.code,
      language_id: snippet.language_id,
      visibility: snippet.visibility,
      tag_ids: snippet.tag_ids || [],
    });
    setFormOpen(true);
    setError("");
  }

  async function saveSnippet(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const body = {
        ...form,
        language_id: Number(form.language_id),
        tag_ids: form.tag_ids.map(Number),
      };

      if (editing) {
        await api.put(`snippets.php?id=${editing}`, body);
      } else {
        await api.post("snippets.php", body);
      }

      setFormOpen(false);
      setEditing(null);

      await loadDashboard();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteSnippet(id) {
    if (!confirm("Are you sure you want to delete this snippet?")) return;

    try {
      await api.del(`snippets.php?id=${id}`);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function submitReport(snippetId) {
    const reason = prompt("Why are you reporting this snippet?");

    if (!reason || !reason.trim()) return;

    try {
      await api.post("reports.php", {
        snippet_id: snippetId,
        reason: reason.trim(),
      });

      alert("Report submitted successfully.");
    } catch (e) {
      setError(e.message);
    }
  }

  function openReportedSnippet(report) {
    setPreviewReport(report);
  }

  async function starSnippet(id) {
    try {
      await api.post("stars.php", { snippet_id: id });
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function unstarSnippet(id) {
    try {
      await api.del(`stars.php?snippet_id=${id}`);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function goToNextPage() {
    if (page < totalPages) {
      const nextPage = page + 1;
      setPage(nextPage);
      await loadDashboard(sort, nextPage);
    }
  }

  async function goToPreviousPage() {
    if (page > 1) {
      const previousPage = page - 1;
      setPage(previousPage);
      await loadDashboard(sort, previousPage);
    }
  }

  async function changeSort(value) {
    setSort(value);
    await loadDashboard(value);
  }

  const filteredSnippets = snippets.filter((snippet) => {
    const matchesSearch =
      snippet.title.toLowerCase().includes(search.toLowerCase()) ||
      snippet.code.toLowerCase().includes(search.toLowerCase());

    const matchesTag =
      !selectedTag ||
      tags.some(
        (tag) =>
          tag.name === selectedTag &&
          snippet.tag_ids?.includes(Number(tag.tag_id)),
      );

    const isStarred = starred.some(
      (item) => Number(item.snippet_id) === Number(snippet.snippet_id),
    );

    if (activeView === "starred") {
      return matchesSearch && matchesTag && isStarred;
    }

    if (activeView === "mine") {
      return (
        matchesSearch &&
        matchesTag &&
        Number(snippet.user_id) === Number(user.user_id)
      );
    }

    if (activeView === "public") {
      return matchesSearch && matchesTag && snippet.visibility === "public";
    }

    return matchesSearch && matchesTag;
  });

  async function saveLanguage(e) {
    e.preventDefault();
    setError("");

    try {
      if (editingLanguage) {
        await api.put(`languages.php?id=${editingLanguage}`, {
          name: languageName,
        });
      } else {
        await api.post("languages.php", {
          name: languageName,
        });
      }

      setLanguageName("");
      setEditingLanguage(null);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  function editLanguage(language) {
    setEditingLanguage(language.language_id);
    setLanguageName(language.name);
  }

  async function deleteLanguage(id) {
    if (!confirm("Are you sure you want to delete this language?")) return;

    try {
      await api.del(`languages.php?id=${id}`);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function saveTag(e) {
    e.preventDefault();
    setError("");

    try {
      if (editingTag) {
        await api.put(`tags.php?id=${editingTag}`, {
          name: newTagName,
        });
      } else {
        await api.post("tags.php", {
          name: newTagName,
        });
      }

      setNewTagName("");
      setEditingTag(null);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  function editTag(tag) {
    setEditingTag(tag.tag_id);
    setNewTagName(tag.name);
  }

  async function deleteTag(id) {
    if (!confirm("Are you sure you want to delete this tag?")) return;

    try {
      await api.del(`tags.php?id=${id}`);
      await loadDashboard();
    } catch (e) {
      setError(e.message);
    }
  }

  async function loadReports() {
    try {
      const data = await api.get("reports.php");
      setReports(data.reports || []);
    } catch (e) {
      setError(e.message);
    }
  }

  async function updateReportStatus(id, status) {
    try {
      await api.put(`reports.php?id=${id}`, { status });
      await loadReports();
    } catch (e) {
      setError(e.message);
    }
  }

  async function deleteReport(id) {
    if (!confirm("Are you sure you want to delete this report?")) return;

    try {
      await api.del(`reports.php?id=${id}`);
      await loadReports();
    } catch (e) {
      setError(e.message);
    }
  }

  function getlanguageName(id) {
    return (
      languages.find((language) => Number(language.language_id) === Number(id))
        ?.name || "Unknown"
    );
  }

  if (window.location.pathname === "/shared") {
    return <SharedSnippetPage />;
  }

  if (loading) {
    return <main className="login-page">Loading SnippetLumina...</main>;
  }

  if (!user) {
    return (
      <main className="login-page">
        <section className="login-card">
          <div className="login-brand">
            <h1>
              Snippet<span>Lumina</span>
            </h1>
            <p>Your personal code snippet library.</p>
          </div>

          <form onSubmit={login} className="login-form">
            <div>
              <label>Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <button className="primary">Sign In</button>
          </form>

          {error && <p className="login-error">{error}</p>}

          <div className="demo-accounts">
            <h3>Demo Credentials</h3>
            <div className="demo-account">
              <strong>Administrator</strong>
              <p>Username: admin</p>
              <p>Password: Admin123!</p>
            </div>
            <div className="demo-account">
              <strong>Member</strong>
              <p>Username: member_one</p>
              <p>Password: Member123!</p>
            </div>
            <div className="demo-account">
              <p>Username: member_two</p>
              <p>Password: Member456!</p>
            </div>
            <div className="demo-account">
              <p>Username: member_three</p>
              <p>Password: Member789!</p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className="dashboard">
      {isStaging && (
        <div className="staging">STAGING — Development version</div>
      )}

      <button
        className="mobile-menu-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle navigation"
      >
        ☰
      </button>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <h2 className="sidebar-brand">
          Snippet<span>Lumina</span>
        </h2>

        <p className="nav-label">WORKSPACE</p>

        <button
          className={`nav-item ${activeView === "dashboard" ? "active" : ""}`}
          onClick={() => {
            setActiveView("dashboard");
            setPage(1);
            loadDashboard(sort, 1, "dashboard");
            setSidebarOpen(false);
          }}
        >
          ▦ Dashboard
        </button>

        <button
          className={`nav-item ${activeView === "mine" ? "active" : ""}`}
          onClick={() => {
            setActiveView("mine");
            setPage(1);
            loadDashboard(sort, 1, "mine");
            setSidebarOpen(false);
          }}
        >
          ⌘ My Snippets
        </button>

        <button
          className={`nav-item ${activeView === "public" ? "active" : ""}`}
          onClick={() => {
            setActiveView("public");
            setPage(1);
            loadDashboard(sort, 1, "public");
            setSidebarOpen(false);
          }}
        >
          ◇ Public Library
        </button>

        <button
          className={`nav-item ${activeView === "starred" ? "active" : ""}`}
          onClick={() => {
            setActiveView("starred");
            setPage(1);
            loadDashboard(sort, 1, "starred");
            setSidebarOpen(false);
          }}
        >
          ★ Starred
        </button>

        {user.role === "admin" && (
          <>
            <p className="nav-label">ADMINISTRATION</p>

            <button
              className={`nav-item ${activeView === "languages" ? "active" : ""}`}
              onClick={() => {
                setActiveView("languages");
                setSidebarOpen(false);
              }}
            >
              Languages
            </button>

            <button
              className={`nav-item ${activeView === "tags" ? "active" : ""}`}
              onClick={() => {
                setActiveView("tags");
                setSidebarOpen(false);
              }}
            >
              Tags
            </button>

            <button
              className={`nav-item ${activeView === "reports" ? "active" : ""}`}
              onClick={() => {
                setActiveView("reports");
                setSidebarOpen(false);
              }}
            >
              Reports
            </button>
          </>
        )}

        <div className="sidebar-user">
          <strong>{user.username}</strong>
          <span>{user.role}</span>
          <button className="ghost" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="muted">WORKSPACE / OVERVIEW</p>
            <h1>
              {activeView === "mine"
                ? "My Snippets"
                : activeView === "public"
                  ? "Public Library"
                  : activeView === "starred"
                    ? "Starred Snippets"
                    : activeView === "languages"
                      ? "Manage Languages"
                      : activeView === "tags"
                        ? "Manage Tags"
                        : "Dashboard"}
            </h1>
            <p className="muted">
              Store, organize, and share your code snippets.
            </p>
          </div>

          {activeView !== "languages" &&
            activeView !== "tags" &&
            activeView !== "reports" && (
              <button className="primary" onClick={openCreate}>
                + New Snippet
              </button>
            )}
        </header>

        {error && <p className="error">{error}</p>}

        {activeView === "languages" && user.role === "admin" && (
          <section className="admin-panel">
            <h2>Programming Languages</h2>

            <form className="language-form" onSubmit={saveLanguage}>
              <input
                value={languageName}
                onChange={(e) => setLanguageName(e.target.value)}
                placeholder="Enter language name"
                required
              />

              <button type="submit" className="primary">
                {editingLanguage ? "Update Language" : "Add Language"}
              </button>

              {editingLanguage && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingLanguage(null);
                    setLanguageName("");
                  }}
                >
                  Cancel
                </button>
              )}
            </form>

            <div className="language-list">
              {languages.map((language) => (
                <div className="language-row" key={language.language_id}>
                  <span>{language.name}</span>

                  <div>
                    <button onClick={() => editLanguage(language)}>Edit</button>

                    <button
                      onClick={() => deleteLanguage(language.language_id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeView === "tags" && user.role === "admin" && (
          <section className="admin-panel">
            <h2>Manage Tags</h2>

            <form className="language-form" onSubmit={saveTag}>
              <input
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder="Enter tag name"
                required
              />

              <button type="submit" className="primary">
                {editingTag ? "Update Tag" : "Add Tag"}
              </button>

              {editingTag && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTag(null);
                    setNewTagName("");
                  }}
                >
                  Cancel
                </button>
              )}
            </form>

            <div className="language-list">
              {tags.map((tag) => (
                <div className="language-row" key={tag.tag_id}>
                  <span>{tag.name}</span>

                  <div>
                    <button onClick={() => editTag(tag)}>Edit</button>

                    <button
                      className="danger"
                      onClick={() => deleteTag(tag.tag_id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeView === "reports" && user.role === "admin" && (
          <section className="admin-panel reports-panel">
            <h2>Submitted Reports</h2>

            {reports.length === 0 ? (
              <p className="reports-empty">No reports found.</p>
            ) : (
              <div className="reports-list">
                {reports.map((report) => (
                  <article className="report-card" key={report.report_id}>
                    <div className="report-info">
                      <strong>Report #{report.report_id}</strong>

                      <p>
                        <b>Snippet:</b>{" "}
                        <button
                          type="button"
                          className="report-snippet-link"
                          onClick={() => openReportedSnippet(report)}
                        >
                          {report.title}
                        </button>
                      </p>

                      {report.username && (
                        <p>
                          <b>Reported by:</b> {report.username}
                        </p>
                      )}

                      <p>
                        <b>Reason:</b> {report.reason}
                      </p>
                    </div>

                    <div className="report-controls">
                      <div className="report-status">
                        <label>Status</label>
                        <select
                          value={report.status}
                          onChange={(e) =>
                            updateReportStatus(report.report_id, e.target.value)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="dismissed">Dismissed</option>
                        </select>
                      </div>

                      <button
                        className="danger"
                        onClick={() => deleteReport(report.report_id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Reported Snippet Preview */}
        {previewReport && (
          <div
            className="modal-backdrop"
            onClick={() => setPreviewReport(null)}
          >
            <section
              className="reported-preview-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="preview-header">
                <h2>{previewReport.title}</h2>

                <button type="button" onClick={() => setPreviewReport(null)}>
                  ✕
                </button>
              </div>

              <p>
                <b>Language:</b> {previewReport.language || "Unknown"}
              </p>

              <p>
                <b>Visibility:</b> {previewReport.visibility}
              </p>

              <p>
                <b>Report reason:</b> {previewReport.reason}
              </p>

              <pre className="code-preview">
                <code>{previewReport.code}</code>
              </pre>

              <div className="form-actions">
                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    if (
                      confirm(
                        "Are you sure you want to delete this public snippet?",
                      )
                    ) {
                      deleteSnippet(previewReport.snippet_id);
                      setPreviewReport(null);
                    }
                  }}
                >
                  Delete Snippet
                </button>
              </div>
            </section>
          </div>
        )}

        {activeView !== "languages" &&
          activeView !== "tags" &&
          activeView !== "reports" && (
            <section className="library-toolbar">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search snippets by title or code..."
              />

              <select
                value={selectedLanguage}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedLanguage(value);
                  setPage(1);
                  loadDashboard(sort, 1, activeView, value);
                }}
              >
                <option value="">All Languages</option>
                {languages.map((language) => (
                  <option key={language.language_id} value={language.name}>
                    {language.name}
                  </option>
                ))}
              </select>

              <select
                value={selectedTag}
                onChange={(e) => {
                  const value = e.target.value;
                  setSelectedTag(value);
                  setPage(1);
                  loadDashboard(sort, 1, activeView, selectedLanguage, value);
                }}
              >
                <option value="">All Tags</option>
                {tags.map((tag) => (
                  <option key={tag.tag_id} value={tag.name}>
                    {tag.name}
                  </option>
                ))}
              </select>

              <select value={sort} onChange={(e) => changeSort(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="stars">Most starred</option>
              </select>
            </section>
          )}

        {activeView !== "languages" &&
          activeView !== "tags" &&
          activeView !== "reports" && (
            <>
              <div className="library-heading">
                <h2>
                  {activeView === "mine"
                    ? "Your Snippets"
                    : activeView === "public"
                      ? "Explore Public Snippets"
                      : activeView === "starred"
                        ? "Your Favorite Snippets"
                        : "All Accessible Snippets"}
                </h2>
                <span>{filteredSnippets.length} snippets</span>
              </div>
              {filteredSnippets.length === 0 ? (
                <div className="empty-state">
                  <h3>No snippets found</h3>
                  <p>Try another search or create your first snippet.</p>
                  <button className="primary" onClick={openCreate}>
                    Create Snippet
                  </button>
                </div>
              ) : (
                <section className="snippet-grid">
                  {filteredSnippets.map((snippet) => (
                    <article className="snippet-card" key={snippet.snippet_id}>
                      <div className="snippet-card-header">
                        <span className="language-badge">
                          {getlanguageName(snippet.language_id)}
                        </span>
                        <span className={`visibility ${snippet.visibility}`}>
                          {snippet.visibility}
                        </span>
                      </div>

                      <h3>{snippet.title}</h3>

                      <p className="creator-label">
                        Created by{" "}
                        <span>{snippet.creator_username || "Unknown"}</span>
                      </p>

                      {snippet.tag_ids?.length > 0 && (
                        <div className="snippet-tags">
                          {snippet.tag_ids.map((tagId) => {
                            const tag = tags.find(
                              (item) => Number(item.tag_id) === Number(tagId),
                            );

                            return tag ? (
                              <span className="tag-badge" key={tagId}>
                                {tag.name}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}

                      <pre className="code-preview">
                        <code>{snippet.code}</code>
                      </pre>

                      <div className="snippet-meta">
                        <span>
                          {(() => {
                            const isStarred = starred.some(
                              (item) =>
                                Number(item.snippet_id) ===
                                Number(snippet.snippet_id),
                            );

                            return (
                              <button
                                className="star-button"
                                onClick={() =>
                                  isStarred
                                    ? unstarSnippet(snippet.snippet_id)
                                    : starSnippet(snippet.snippet_id)
                                }
                              >
                                {isStarred ? "★" : "☆"} {snippet.star_count}{" "}
                                stars
                              </button>
                            );
                          })()}
                        </span>

                        {Number(snippet.user_id) !== Number(user.user_id) && (
                          <button
                            className="report-button"
                            onClick={() => submitReport(snippet.snippet_id)}
                          >
                            Report
                          </button>
                        )}
                      </div>

                      {activeView === "mine" &&
                        (user.role === "admin" ||
                          Number(snippet.user_id) === Number(user.user_id)) && (
                          <div className="snippet-actions">
                            {snippet.visibility === "shared" &&
                              snippet.share_token && (
                                <button
                                  className="share-button"
                                  onClick={() => {
                                    const link = `${window.location.origin}/shared?token=${snippet.share_token}`;

                                    navigator.clipboard.writeText(link);
                                    alert("Share link copied!");
                                  }}
                                >
                                  ↗ Share Link
                                </button>
                              )}
                            <button
                              className="ghost"
                              onClick={() => openEdit(snippet)}
                            >
                              Edit
                            </button>

                            <button
                              className="ghost danger"
                              onClick={() => deleteSnippet(snippet.snippet_id)}
                            >
                              Delete
                            </button>
                          </div>
                        )}

                      {activeView === "public" && user.role === "admin" && (
                        <div className="snippet-actions">
                          <button
                            className="danger"
                            onClick={() => deleteSnippet(snippet.snippet_id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </section>
              )}

              {formOpen && (
                <div className="modal-backdrop">
                  <form className="snippet-form" onSubmit={saveSnippet}>
                    <h2>{editing ? "Edit Snippet" : "Create Snippet"}</h2>

                    <label>Snippet Title</label>
                    <input
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      placeholder="e.g. Database Connection"
                      required
                    />

                    <label>Programming Language</label>
                    <select
                      value={form.language_id}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          language_id: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select a language</option>
                      {languages.map((language) => (
                        <option
                          key={language.language_id}
                          value={language.language_id}
                        >
                          {language.name}
                        </option>
                      ))}
                    </select>

                    <label>Code</label>
                    <textarea
                      value={form.code}
                      onChange={(e) =>
                        setForm({ ...form, code: e.target.value })
                      }
                      placeholder="Paste your code here..."
                      rows={9}
                      required
                    />

                    <label>Visibility</label>
                    <select
                      value={form.visibility}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          visibility: e.target.value,
                        })
                      }
                    >
                      <option value="private">Private</option>
                      <option value="shared">Shared by link</option>
                      <option value="public">Public</option>
                    </select>

                    <label>Select Tags</label>
                    <div className="tag-options">
                      {tags.map((tag) => {
                        const tagId = Number(tag.tag_id);
                        const isSelected = form.tag_ids.includes(tagId);

                        return (
                          <button
                            key={tag.tag_id}
                            type="button"
                            className={`tag-option ${isSelected ? "selected" : ""}`}
                            onClick={() => {
                              setForm({
                                ...form,
                                tag_ids: isSelected
                                  ? form.tag_ids.filter((id) => id !== tagId)
                                  : [...form.tag_ids, tagId],
                              });
                            }}
                          >
                            {isSelected && <span>✓ </span>}
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => setFormOpen(false)}
                      >
                        Cancel
                      </button>
                      <button className="primary" disabled={saving}>
                        {saving ? "Saving..." : "Save Snippet"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
              {totalPages > 1 && (
                <div className="pagination">
                  <button onClick={goToPreviousPage} disabled={page === 1}>
                    Previous
                  </button>

                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button onClick={goToNextPage} disabled={page === totalPages}>
                    Next
                  </button>
                </div>
              )}
            </>
          )}
      </main>
    </div>
  );
}
