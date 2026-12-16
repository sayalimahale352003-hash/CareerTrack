
import React, { useEffect, useState } from "react";
import "./App.css";

const API =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyApplication = {
    company_id: "",
    role: "",
    status: "Applied",
    applied_date: new Date().toISOString().slice(0, 10),
    job_type: "Internship",
    notes: ""
};

function App() {
    const [activeTab, setActiveTab] = useState("applications");

    const [applications, setApplications] = useState([]);
    const [companies, setCompanies] = useState([]);
    const [notes, setNotes] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [applicationForm, setApplicationForm] =
        useState(emptyApplication);

    const [editingId, setEditingId] = useState(null);

    const [companyName, setCompanyName] = useState("");
    const [companyWebsite, setCompanyWebsite] = useState("");
    const [companyLocation, setCompanyLocation] = useState("");

    const [noteContent, setNoteContent] = useState("");
    const [noteApplication, setNoteApplication] = useState("");

    // API REQUEST
    async function apiRequest(path, options = {}) {
        const response = await fetch(`${API}${path}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        return data;
    }

    // LOAD ALL DATA
    async function loadData() {
        setLoading(true);
        setError("");

        try {
            const [
                applicationData,
                companyData,
                noteData
            ] = await Promise.all([
                apiRequest("/applications"),
                apiRequest("/companies"),
                apiRequest("/notes")
            ]);

            setApplications(applicationData);
            setCompanies(companyData);
            setNotes(noteData);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }

    // LOAD COMPANIES ONLY
    async function loadCompanies() {
        try {
            const companyData = await apiRequest("/companies");
            setCompanies(companyData);

        } catch (err) {
            setError(err.message);
        }
    }

    // INITIAL DATA LOAD
    useEffect(() => {
        loadData();
    }, []);

    // REFRESH COMPANY DROPDOWN WHEN APPLICATION TAB OPENS
    useEffect(() => {
        if (activeTab === "applications") {
            loadCompanies();
        }
    }, [activeTab]);

    // SUCCESS MESSAGE
    function notify(text) {
        setMessage(text);
        setTimeout(() => setMessage(""), 3000);
    }

    // RESET APPLICATION FORM
    function resetApplicationForm() {
        setApplicationForm(emptyApplication);
        setEditingId(null);
    }

    // ADD OR UPDATE APPLICATION
    async function saveApplication(event) {
        event.preventDefault();

        if (!applicationForm.role.trim() ||
            !applicationForm.applied_date) {
            setError("Please enter the role and application date.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const payload = {
                ...applicationForm,
                company_id: applicationForm.company_id || null
            };

            if (editingId) {
                await apiRequest(`/applications/${editingId}`, {
                    method: "PUT",
                    body: JSON.stringify(payload)
                });

                notify("Application updated successfully.");

            } else {
                await apiRequest("/applications", {
                    method: "POST",
                    body: JSON.stringify(payload)
                });

                notify("Application added successfully.");
            }

            resetApplicationForm();
            await loadData();

        } catch (err) {
            setError(err.message);

        } finally {
            setSaving(false);
        }
    }

    // EDIT APPLICATION
    function editApplication(application) {
        setEditingId(application.id);

        setApplicationForm({
            company_id: application.company_id || "",
            role: application.role,
            status: application.status,
            applied_date: application.applied_date,
            job_type: application.job_type || "",
            notes: application.notes || ""
        });

        setActiveTab("applications");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // DELETE APPLICATION
    async function deleteApplication(id) {
        if (!window.confirm("Delete this application?")) return;

        try {
            await apiRequest(`/applications/${id}`, {
                method: "DELETE"
            });

            notify("Application deleted.");

            await loadData();

        } catch (err) {
            setError(err.message);
        }
    }

    // ADD COMPANY
    async function addCompany(event) {
        event.preventDefault();

        if (!companyName.trim()) {
            setError("Company name is required.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            await apiRequest("/companies", {
                method: "POST",
                body: JSON.stringify({
                    name: companyName.trim(),
                    website: companyWebsite.trim(),
                    location: companyLocation.trim()
                })
            });

            setCompanyName("");
            setCompanyWebsite("");
            setCompanyLocation("");

            notify("Company added successfully.");

            await loadData();

            // Refresh company dropdown immediately
            await loadCompanies();

        } catch (err) {
            setError(err.message);

        } finally {
            setSaving(false);
        }
    }

    // DELETE COMPANY
    async function deleteCompany(id) {
        if (!window.confirm("Delete this company?")) return;

        try {
            await apiRequest(`/companies/${id}`, {
                method: "DELETE"
            });

            notify("Company deleted.");

            await loadData();

        } catch (err) {
            setError(err.message);
        }
    }

    // ADD INTERVIEW NOTE
    async function addNote(event) {
        event.preventDefault();

        if (!noteContent.trim()) {
            setError("Please write an interview note.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            await apiRequest("/notes", {
                method: "POST",
                body: JSON.stringify({
                    application_id: noteApplication || null,
                    content: noteContent.trim()
                })
            });

            setNoteContent("");
            setNoteApplication("");

            notify("Interview note added.");

            await loadData();

        } catch (err) {
            setError(err.message);

        } finally {
            setSaving(false);
        }
    }

    // DELETE INTERVIEW NOTE
    async function deleteNote(id) {
        if (!window.confirm("Delete this note?")) return;

        try {
            await apiRequest(`/notes/${id}`, {
                method: "DELETE"
            });

            notify("Note deleted.");

            await loadData();

        } catch (err) {
            setError(err.message);
        }
    }

    // DASHBOARD COUNTS
    const counts = {
        total: applications.length,
        applied: applications.filter(
            a => a.status === "Applied"
        ).length,

        interview: applications.filter(
            a => a.status === "Interview"
        ).length,

        selected: applications.filter(
            a => a.status === "Selected"
        ).length
    };

    return (
        <div className="app-shell">

            {/* HEADER */}
            <header className="topbar">

                <div className="brand">
                    <div className="brand-icon">CT</div>

                    <div>
                        <h2>CareerTrack</h2>
                        <span>Internship & Job Tracker</span>
                    </div>
                </div>

                <span className="topbar-label">
                    My Career Workspace
                </span>

            </header>

            <main className="container">

                {/* WELCOME SECTION */}
                <section className="welcome">

                    <div>
                        <p className="eyebrow">
                            YOUR CAREER JOURNEY
                        </p>

                        <h1>Track your next opportunity.</h1>

                        <p className="welcome-description">
                            Organize job applications, companies
                            and interview notes in one place.
                        </p>
                    </div>

                    <div className="welcome-art">↗</div>

                </section>

                {/* DASHBOARD STATISTICS */}
                <section className="stats-grid">

                    <StatCard
                        label="Total Applications"
                        value={counts.total}
                        symbol="▤"
                    />

                    <StatCard
                        label="Applied"
                        value={counts.applied}
                        symbol="◷"
                    />

                    <StatCard
                        label="Interviews"
                        value={counts.interview}
                        symbol="◎"
                    />

                    <StatCard
                        label="Selected"
                        value={counts.selected}
                        symbol="✓"
                    />

                </section>

                {/* NAVIGATION TABS */}
                <nav className="tabs">

                    {[
                        ["applications", "Applications"],
                        ["companies", "Companies"],
                        ["notes", "Interview Notes"]
                    ].map(([id, label]) => (

                        <button
                            key={id}
                            className={
                                activeTab === id
                                    ? "tab active"
                                    : "tab"
                            }
                            onClick={() => {
                                setActiveTab(id);
                                setError("");
                            }}
                        >
                            {label}
                        </button>

                    ))}

                </nav>

                {/* SUCCESS AND ERROR MESSAGES */}
                {message && (
                    <div className="success-message">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {/* LOADING */}
                {loading ? (

                    <div className="loading">
                        Loading your career data...
                    </div>

                ) : (

                    <>

                        {/* APPLICATIONS TAB */}
                        {activeTab === "applications" && (

                            <section className="content-grid">

                                {/* APPLICATION FORM */}
                                <div className="panel form-panel">

                                    <div className="panel-heading">

                                        <div>
                                            <h2>
                                                {editingId
                                                    ? "Edit Application"
                                                    : "Add Application"}
                                            </h2>

                                            <p>
                                                Keep your opportunity
                                                details up to date.
                                            </p>
                                        </div>

                                    </div>

                                    <form onSubmit={saveApplication}>

                                        <label>Company</label>

                                        <select
                                            value={applicationForm.company_id}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    company_id: e.target.value
                                                })
                                            }
                                        >

                                            <option value="">
                                                Select company (optional)
                                            </option>

                                            {companies.map(c => (
                                                <option
                                                    key={c.id}
                                                    value={c.id}
                                                >
                                                    {c.name}
                                                </option>
                                            ))}

                                        </select>

                                        {companies.length === 0 && (
                                            <small>
                                                No companies available.
                                                Add a company in the Companies tab.
                                            </small>
                                        )}

                                        <label>Job Role *</label>

                                        <input
                                            required
                                            value={applicationForm.role}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    role: e.target.value
                                                })
                                            }
                                            placeholder="e.g. Java Developer Intern"
                                        />

                                        <label>Application Date *</label>

                                        <input
                                            required
                                            type="date"
                                            value={applicationForm.applied_date}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    applied_date: e.target.value
                                                })
                                            }
                                        />

                                        <label>Status</label>

                                        <select
                                            value={applicationForm.status}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    status: e.target.value
                                                })
                                            }
                                        >
                                            <option>Applied</option>
                                            <option>Interview</option>
                                            <option>Selected</option>
                                            <option>Rejected</option>
                                        </select>

                                        <label>Job Type</label>

                                        <select
                                            value={applicationForm.job_type}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    job_type: e.target.value
                                                })
                                            }
                                        >
                                            <option>Internship</option>
                                            <option>Full-time</option>
                                            <option>Part-time</option>
                                            <option>Remote</option>
                                        </select>

                                        <label>Notes</label>

                                        <textarea
                                            rows="3"
                                            value={applicationForm.notes}
                                            onChange={e =>
                                                setApplicationForm({
                                                    ...applicationForm,
                                                    notes: e.target.value
                                                })
                                            }
                                            placeholder="Additional details..."
                                        />

                                        <button
                                            className="primary-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : editingId
                                                    ? "Update Application"
                                                    : "Add Application"}
                                        </button>

                                        {editingId && (

                                            <button
                                                type="button"
                                                className="secondary-button"
                                                onClick={resetApplicationForm}
                                            >
                                                Cancel Edit
                                            </button>

                                        )}

                                    </form>

                                </div>

                                {/* APPLICATION LIST */}
                                <div className="panel list-panel">

                                    <div className="panel-heading">

                                        <div>
                                            <h2>My Applications</h2>

                                            <p>
                                                {applications.length}
                                                {" "}recorded opportunities
                                            </p>
                                        </div>

                                    </div>

                                    {applications.length === 0 ? (

                                        <div className="empty-state">

                                            <div>▤</div>

                                            <h3>No applications yet</h3>

                                            <p>
                                                Add your first job or
                                                internship application.
                                            </p>

                                        </div>

                                    ) : (

                                        <div className="application-list">

                                            {applications.map(a => (

                                                <article
                                                    className="application-item"
                                                    key={a.id}
                                                >

                                                    <div className="application-info">

                                                        <div className="company-avatar">
                                                            {(a.company_name || "C")
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </div>

                                                        <div>
                                                            <h3>{a.role}</h3>

                                                            <p>
                                                                {a.company_name ||
                                                                    "Company not selected"}
                                                            </p>

                                                            <small>
                                                                {a.applied_date}
                                                                {" · "}
                                                                {a.job_type}
                                                            </small>
                                                        </div>

                                                    </div>

                                                    <span
                                                        className={`status status-${a.status.toLowerCase()}`}
                                                    >
                                                        {a.status}
                                                    </span>

                                                    <div className="item-actions">

                                                        <button
                                                            onClick={() =>
                                                                editApplication(a)
                                                            }
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            className="delete-button"
                                                            onClick={() =>
                                                                deleteApplication(a.id)
                                                            }
                                                        >
                                                            Delete
                                                        </button>

                                                    </div>

                                                </article>

                                            ))}

                                        </div>

                                    )}

                                </div>

                            </section>

                        )}

                        {/* COMPANIES TAB */}
                        {activeTab === "companies" && (

                            <section className="content-grid">

                                {/* ADD COMPANY FORM */}
                                <div className="panel form-panel">

                                    <h2>Add Company</h2>

                                    <p>Maintain your company list.</p>

                                    <form onSubmit={addCompany}>

                                        <label>Company Name *</label>

                                        <input
                                            required
                                            value={companyName}
                                            onChange={e =>
                                                setCompanyName(e.target.value)
                                            }
                                            placeholder="Company name"
                                        />

                                        <label>Website</label>

                                        <input
                                            value={companyWebsite}
                                            onChange={e =>
                                                setCompanyWebsite(e.target.value)
                                            }
                                            placeholder="https://example.com"
                                        />

                                        <label>Location</label>

                                        <input
                                            value={companyLocation}
                                            onChange={e =>
                                                setCompanyLocation(e.target.value)
                                            }
                                            placeholder="Pune"
                                        />

                                        <button
                                            className="primary-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : "Add Company"}
                                        </button>

                                    </form>

                                </div>

                                {/* COMPANY LIST */}
                                <div className="panel list-panel">

                                    <h2>Companies</h2>

                                    {companies.length === 0 ? (

                                        <div className="empty-state">
                                            <h3>No companies added</h3>

                                            <p>
                                                Add a company using the form.
                                            </p>
                                        </div>

                                    ) : (

                                        companies.map(c => (

                                            <article
                                                className="simple-item"
                                                key={c.id}
                                            >

                                                <div>
                                                    <h3>{c.name}</h3>

                                                    <p>
                                                        {c.location ||
                                                            "Location not provided"}
                                                    </p>

                                                    {c.website && (
                                                        <a
                                                            href={c.website}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                        >
                                                            {c.website}
                                                        </a>
                                                    )}

                                                </div>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        deleteCompany(c.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </article>

                                        ))

                                    )}

                                </div>

                            </section>

                        )}

                        {/* INTERVIEW NOTES TAB */}
                        {activeTab === "notes" && (

                            <section className="content-grid">

                                {/* ADD NOTE FORM */}
                                <div className="panel form-panel">

                                    <h2>Add Interview Note</h2>

                                    <p>
                                        Record interview preparation
                                        and feedback.
                                    </p>

                                    <form onSubmit={addNote}>

                                        <label>Related Application</label>

                                        <select
                                            value={noteApplication}
                                            onChange={e =>
                                                setNoteApplication(e.target.value)
                                            }
                                        >

                                            <option value="">
                                                No application selected
                                            </option>

                                            {applications.map(a => (

                                                <option
                                                    key={a.id}
                                                    value={a.id}
                                                >
                                                    {a.role} - {a.company_name || "Company"}
                                                </option>

                                            ))}

                                        </select>

                                        <label>Note *</label>

                                        <textarea
                                            required
                                            rows="5"
                                            value={noteContent}
                                            onChange={e =>
                                                setNoteContent(e.target.value)
                                            }
                                            placeholder="Write your interview notes..."
                                        />

                                        <button
                                            className="primary-button"
                                            disabled={saving}
                                        >
                                            {saving
                                                ? "Saving..."
                                                : "Save Note"}
                                        </button>

                                    </form>

                                </div>

                                {/* NOTES LIST */}
                                <div className="panel list-panel">

                                    <h2>Interview Notes</h2>

                                    {notes.length === 0 ? (

                                        <div className="empty-state">

                                            <h3>No interview notes yet</h3>

                                            <p>
                                                Your saved notes will appear here.
                                            </p>

                                        </div>

                                    ) : (

                                        notes.map(n => (

                                            <article
                                                className="simple-item"
                                                key={n.id}
                                            >

                                                <div>
                                                    <h3>
                                                        {n.company_name ||
                                                            "General Note"}
                                                    </h3>

                                                    <small>
                                                        {n.role ||
                                                            "No related application"}
                                                    </small>

                                                    <p>{n.content}</p>
                                                </div>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        deleteNote(n.id)
                                                    }
                                                >
                                                    Delete
                                                </button>

                                            </article>

                                        ))

                                    )}

                                </div>

                            </section>

                        )}

                    </>

                )}

            </main>

            {/* FOOTER */}
            <footer>
                CareerTrack © 2026 · Organize your career journey
            </footer>

        </div>
    );
}

// DASHBOARD STATISTICS CARD
function StatCard({ label, value, symbol }) {
    return (
        <div className="stat-card">

            <div className="stat-symbol">
                {symbol}
            </div>

            <div>
                <p>{label}</p>
                <h2>{value}</h2>
            </div>

        </div>
    );
}

export default App;
