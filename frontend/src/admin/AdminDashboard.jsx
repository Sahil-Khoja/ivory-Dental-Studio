
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  LogOut,
  MessageSquare,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./admin.css";

const API_URL = "/api/inquiries";

const STATUSES = ["New", "Contacted", "Scheduled", "Completed"];

function AdminDashboard() {
  const navigate = useNavigate();

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("New");
  const [receptionistNotes, setReceptionistNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const getToken = () => localStorage.getItem("ivory_admin_token");

  const logout = () => {
    localStorage.removeItem("ivory_admin_token");
    navigate("/admin/login", { replace: true });
  };

  const handleUnauthorized = (response) => {
    if (response.status === 401) {
      logout();
      return true;
    }
    return false;
  };

  const fetchInquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (handleUnauthorized(response)) return;

      if (!response.ok) {
        throw new Error("Unable to load appointment inquiries.");
      }

      const data = await response.json();
      setInquiries(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      navigate("/admin/login", { replace: true });
      return;
    }

    fetchInquiries();
  }, [fetchInquiries, navigate]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const term = search.trim().toLowerCase();

      const matchesSearch =
        !term ||
        item.full_name?.toLowerCase().includes(term) ||
        item.phone?.toLowerCase().includes(term) ||
        item.email?.toLowerCase().includes(term) ||
        item.treatment?.toLowerCase().includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [inquiries, search, statusFilter]);

  const counts = useMemo(() => ({
    total: inquiries.length,
    new: inquiries.filter((item) => item.status === "New").length,
    contacted: inquiries.filter((item) => item.status === "Contacted").length,
    scheduled: inquiries.filter((item) => item.status === "Scheduled").length,
    completed: inquiries.filter((item) => item.status === "Completed").length,
  }), [inquiries]);

  const openDetails = (item) => {
    setSelectedInquiry(item);
    setSelectedStatus(item.status);
    setReceptionistNotes(item.receptionist_notes || "");
    setNotice("");
  };

  const saveInquiry = async () => {
    if (!selectedInquiry) return;

    setSaving(true);
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/${selectedInquiry.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          status: selectedStatus,
          receptionist_notes: receptionistNotes,
        }),
      });

      if (handleUnauthorized(response)) return;

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update inquiry.");
      }

      setInquiries((previous) =>
        previous.map((item) => item.id === data.id ? data : item)
      );

      setSelectedInquiry(data);
      setNotice("Appointment details updated successfully.");
    } catch (err) {
      setNotice(err.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const deleteInquiry = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this appointment inquiry?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      });

      if (handleUnauthorized(response)) return;

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete inquiry.");
      }

      setInquiries((previous) => previous.filter((item) => item.id !== id));
      setSelectedInquiry(null);
      setNotice("Appointment inquiry deleted.");
    } catch (err) {
      setNotice(err.message || "Unable to delete inquiry.");
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not specified";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="admin-dashboard-page">
      <header className="admin-topbar">
        <div className="admin-dashboard-brand">
          <div className="admin-brand-mark">I</div>
          <div>
            <strong>SHRADDHA</strong>
            <span>DENTAL CLINIC</span>
          </div>
        </div>

        <div className="admin-topbar-actions">
          <span className="admin-panel-label">ADMINISTRATION</span>
          <button className="admin-logout-button" onClick={logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="admin-dashboard-content">
        <div className="admin-dashboard-heading">
          <div>
            <p className="admin-eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p>Manage patient inquiries and appointment requests.</p>
          </div>

          <button
            className="admin-refresh-button"
            onClick={fetchInquiries}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? "admin-spinning" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="admin-dashboard-error" role="alert">
            {error}
            <button onClick={fetchInquiries}>Try again</button>
          </div>
        )}

        <section className="admin-stats-grid">
          <article className="admin-stat-card">
            <div className="admin-stat-icon"><Users /></div>
            <span>Total Inquiries</span>
            <strong>{counts.total}</strong>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon"><Activity /></div>
            <span>New Requests</span>
            <strong>{counts.new}</strong>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon"><MessageSquare /></div>
            <span>Contacted</span>
            <strong>{counts.contacted}</strong>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon"><CalendarDays /></div>
            <span>Scheduled</span>
            <strong>{counts.scheduled}</strong>
          </article>

          <article className="admin-stat-card">
            <div className="admin-stat-icon"><CheckCircle2 /></div>
            <span>Completed</span>
            <strong>{counts.completed}</strong>
          </article>
        </section>

        <section className="admin-inquiries-section">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">PATIENT MANAGEMENT</p>
              <h2>Appointment Inquiries</h2>
            </div>
            <span className="admin-results-count">
              {filteredInquiries.length} results
            </span>
          </div>

          <div className="admin-table-toolbar">
            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Search name, phone, email or treatment..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              className="admin-filter-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="admin-empty-state">
              <RefreshCw className="admin-spinning" size={25} />
              <p>Loading appointment inquiries...</p>
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="admin-empty-state">
              <FileText size={30} />
              <h3>No inquiries found</h3>
              <p>Try changing your search or status filter.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-inquiries-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Contact</th>
                    <th>Treatment</th>
                    <th>Preferred Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredInquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.full_name}</strong>
                        <small>Inquiry #{item.id}</small>
                      </td>
                      <td>
                        <span>{item.phone}</span>
                        <small>{item.email || "No email provided"}</small>
                      </td>
                      <td>{item.treatment}</td>
                      <td>{formatDate(item.preferred_date)}</td>
                      <td>
                        <span className={`admin-status status-${item.status.toLowerCase()}`}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="admin-view-button"
                          onClick={() => openDetails(item)}
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="admin-dashboard-footer">
          <Clock size={14} />
          Shraddha Dental Clinic · Appointment Management
        </p>
      </main>

      {selectedInquiry && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedInquiry(null);
            }
          }}
        >
          <section
            className="admin-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
          >
            <div className="admin-modal-heading">
              <div>
                <p className="admin-eyebrow">INQUIRY #{selectedInquiry.id}</p>
                <h2 id="admin-modal-title">Patient Details</h2>
              </div>
              <button
                className="admin-modal-close"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close details"
              >
                <X />
              </button>
            </div>

            <div className="admin-detail-grid">
              <div>
                <span>Patient Name</span>
                <strong>{selectedInquiry.full_name}</strong>
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{selectedInquiry.phone}</strong>
              </div>
              <div>
                <span>Email Address</span>
                <strong>{selectedInquiry.email || "Not provided"}</strong>
              </div>
              <div>
                <span>Treatment</span>
                <strong>{selectedInquiry.treatment}</strong>
              </div>
              <div>
                <span>Preferred Date</span>
                <strong>{formatDate(selectedInquiry.preferred_date)}</strong>
              </div>
              <div>
                <span>Preferred Time</span>
                <strong>{selectedInquiry.time_slot}</strong>
              </div>
              <div>
                <span>Submitted On</span>
                <strong>{formatDateTime(selectedInquiry.created_at)}</strong>
              </div>
              <div>
                <span>Patient Message</span>
                <strong>{selectedInquiry.notes || "No additional message"}</strong>
              </div>
            </div>

            <div className="admin-modal-divider" />

            <label className="admin-field-label" htmlFor="inquiry-status">
              Appointment Status
            </label>
            <select
              id="inquiry-status"
              className="admin-modal-input"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>

            <label className="admin-field-label" htmlFor="receptionist-notes">
              Receptionist Notes
            </label>
            <textarea
              id="receptionist-notes"
              className="admin-modal-input admin-notes-input"
              rows="4"
              maxLength={2000}
              placeholder="Add follow-up notes..."
              value={receptionistNotes}
              onChange={(event) => setReceptionistNotes(event.target.value)}
            />

            {notice && (
              <p className="admin-modal-notice" role="status">{notice}</p>
            )}

            <div className="admin-modal-actions">
              <button
                className="admin-delete-button"
                onClick={() => deleteInquiry(selectedInquiry.id)}
              >
                <Trash2 size={16} />
                Delete
              </button>

              <button
                className="admin-save-button"
                onClick={saveInquiry}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
