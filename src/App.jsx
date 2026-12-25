
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

const initialData = {
  trusts: [
    {
      id: "TR001",
      name: "K.M.S.P. Mandal",
      registrationNo: "TR-001",
      registrationDate: "1985-06-12",
      address: "Kudal, Sindhudurg, Maharashtra",
      contact: "9876543210",
      email: "info@kmsp.example",
      status: "Active",
      createdAt: "2026-12-10"
    }
  ],
  institutes: [
    {
      id: "INS001",
      trustId: "TR001",
      name: "Sant Rawool Maharaj Mahavidyalaya",
      code: "SRM001",
      instituteType: "College",
      establishmentDate: "1992-06-15",
      address: "Kudal, Sindhudurg, Maharashtra",
      contact: "9876543211",
      email: "office@srm.example",
      status: "Active",
      createdAt: "2026-12-10"
    }
  ],
  colleges: [
    {
      id: "COL001",
      instituteId: "INS001",
      name: "Sant Rawool Maharaj Mahavidyalaya, Kudal",
      code: "SRMC001",
      affiliation: "Mumbai University",
      establishmentDate: "1992-06-15",
      address: "Kudal, Sindhudurg, Maharashtra",
      contact: "9876543212",
      email: "college@srm.example",
      status: "Active",
      createdAt: "2026-12-10"
    }
  ]
};

const emptyForms = {
  Trust: {
    name: "", registrationNo: "", registrationDate: "",
    address: "", contact: "", email: "", status: "Active"
  },
  Institute: {
    trustId: "", name: "", code: "", instituteType: "College",
    establishmentDate: "", address: "", contact: "",
    email: "", status: "Active"
  },
  College: {
    instituteId: "", name: "", code: "", affiliation: "",
    establishmentDate: "", address: "", contact: "",
    email: "", status: "Active"
  }
};

function loadData() {
  try {
    const saved = localStorage.getItem("srmInstitutionData");
    return saved ? JSON.parse(saved) : initialData;
  } catch {
    return initialData;
  }
}

function generateId(prefix, records) {
  const numbers = records
    .map(item => Number(item.id.replace(prefix, "")))
    .filter(Number.isFinite);

  return prefix + String(Math.max(0, ...numbers) + 1).padStart(3, "0");
}

function Status({ value }) {
  return (
    <span className={`status ${value.toLowerCase()}`}>
      {value}
    </span>
  );
}

function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForms.Trust);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("srmInstitutionData", JSON.stringify(data));
  }, [data]);

  const allRecords = [
    ...data.trusts.map(x => ({ ...x, type: "Trust" })),
    ...data.institutes.map(x => ({ ...x, type: "Institute" })),
    ...data.colleges.map(x => ({ ...x, type: "College" }))
  ];

  const active = allRecords.filter(x => x.status === "Active").length;
  const inactive = allRecords.filter(x => x.status === "Inactive").length;

  const recent = [...allRecords]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const records = page === "Trust"
    ? data.trusts
    : page === "Institute"
      ? data.institutes
      : data.colleges;

  const filteredRecords = records.filter(item => {
    const matchesSearch = [
      item.name, item.id, item.code, item.registrationNo
    ].filter(Boolean).join(" ").toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesStatus;
  });

  const getTrustName = id =>
    data.trusts.find(x => x.id === id)?.name || "Not assigned";

  const getInstituteName = id =>
    data.institutes.find(x => x.id === id)?.name || "Not assigned";

  function openAdd() {
    setEditingId(null);
    setForm({ ...emptyForms[page] });
    setError("");
    setShowForm(true);
  }

  function openEdit(item) {
    setEditingId(item.id);
    setForm({ ...emptyForms[page], ...item });
    setError("");
    setShowForm(true);
  }

  function saveRecord(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter the name.");
      return;
    }

    if (page === "Trust" && !form.registrationNo.trim()) {
      setError("Please enter registration number.");
      return;
    }

    if (page === "Institute" && !form.trustId) {
      setError("Please select a Trust.");
      return;
    }

    if (page === "Institute" && !form.code.trim()) {
      setError("Please enter Institute Code.");
      return;
    }

    if (page === "College" && !form.instituteId) {
      setError("Please select an Institute.");
      return;
    }

    if (page === "College" && !form.code.trim()) {
      setError("Please enter College Code.");
      return;
    }

    if (form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email.");
      return;
    }

    const key = page.toLowerCase() + "s";

    if (editingId) {
      setData(old => ({
        ...old,
        [key]: old[key].map(item =>
          item.id === editingId
            ? { ...form, id: editingId }
            : item
        )
      }));
    } else {
      const prefix =
        page === "Trust" ? "TR" :
        page === "Institute" ? "INS" : "COL";

      const newRecord = {
        ...form,
        id: generateId(prefix, records),
        createdAt: new Date().toISOString()
      };

      setData(old => ({
        ...old,
        [key]: [...old[key], newRecord]
      }));
    }

    setShowForm(false);
    setEditingId(null);
    setError("");
  }

  function deleteRecord(item) {
    if (page === "Trust" &&
      data.institutes.some(x => x.trustId === item.id)) {
      alert("This Trust is linked with an Institute. Reassign or delete the Institute first.");
      return;
    }

    if (page === "Institute" &&
      data.colleges.some(x => x.instituteId === item.id)) {
      alert("This Institute is linked with a College. Reassign or delete the College first.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${item.name}?`)) {
      return;
    }

    const key = page.toLowerCase() + "s";

    setData(old => ({
      ...old,
      [key]: old[key].filter(x => x.id !== item.id)
    }));
  }

  function changePage(value) {
    setPage(value);
    setSearch("");
    setFilter("All");
  }

  function resetData() {
    if (window.confirm("Restore sample data? Your current changes will be replaced.")) {
      setData(initialData);
    }
  }

  function renderFields() {
    return (
      <>
        {page === "Institute" && (
          <label>
            Select Trust *
            <select
              name="trustId"
              value={form.trustId}
              onChange={updateForm}
              required
            >
              <option value="">Select Trust</option>
              {data.trusts.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {page === "College" && (
          <label>
            Select Institute *
            <select
              name="instituteId"
              value={form.instituteId}
              onChange={updateForm}
              required
            >
              <option value="">Select Institute</option>
              {data.institutes.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          {page} Name *
          <input
            name="name"
            value={form.name}
            onChange={updateForm}
            required
            placeholder={`Enter ${page} name`}
          />
        </label>

        {page === "Trust" && (
          <>
            <label>
              Registration Number *
              <input
                name="registrationNo"
                value={form.registrationNo}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Registration Date
              <input
                type="date"
                name="registrationDate"
                value={form.registrationDate}
                onChange={updateForm}
              />
            </label>
          </>
        )}

        {page !== "Trust" && (
          <>
            <label>
              {page} Code *
              <input
                name="code"
                value={form.code}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Establishment Date
              <input
                type="date"
                name="establishmentDate"
                value={form.establishmentDate}
                onChange={updateForm}
              />
            </label>
          </>
        )}

        {page === "Institute" && (
          <label>
            Institute Type
            <select
              name="instituteType"
              value={form.instituteType}
              onChange={updateForm}
            >
              <option>College</option>
              <option>School</option>
              <option>Training Institute</option>
              <option>Other</option>
            </select>
          </label>
        )}

        {page === "College" && (
          <label>
            Affiliated University / Board
            <input
              name="affiliation"
              value={form.affiliation}
              onChange={updateForm}
            />
          </label>
        )}

        <label>
          Address
          <textarea
            name="address"
            value={form.address}
            onChange={updateForm}
          />
        </label>

        <label>
          Contact Number
          <input
            name="contact"
            value={form.contact}
            onChange={updateForm}
          />
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={updateForm}
          />
        </label>

        <label>
          Status
          <select
            name="status"
            value={form.status}
            onChange={updateForm}
          >
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </label>
      </>
    );
  }

  function updateForm(e) {
    setForm(old => ({
      ...old,
      [e.target.name]: e.target.value
    }));
  }

  return (
    <div className="app">

      <aside className="sidebar">
        <h2>SRM MIS</h2>
        <p>Institution Management</p>

        <button onClick={() => changePage("Dashboard")}>
          ▦ Dashboard
        </button>

        <button onClick={() => changePage("Trust")}>
          ⌂ Trust Management
        </button>

        <button onClick={() => changePage("Institute")}>
          ▤ Institute Management
        </button>

        <button onClick={() => changePage("College")}>
          ▥ College Management
        </button>
      </aside>

      <main className="main">

        <header className="header">
          <div>
            <h1>
              {page === "Dashboard"
                ? "Institution Dashboard"
                : `${page} Management`}
            </h1>
            <p>SRM MIS | Institution Management System</p>
          </div>
          <span className="admin">Administrator</span>
        </header>

        {page === "Dashboard" ? (
          <>
            <section className="stats">
              <div className="stat-card blue">
                <span>Total Trusts</span>
                <h2>{data.trusts.length}</h2>
                <p>Registered Trusts</p>
              </div>

              <div className="stat-card green">
                <span>Total Institutes</span>
                <h2>{data.institutes.length}</h2>
                <p>Registered Institutes</p>
              </div>

              <div className="stat-card purple">
                <span>Total Colleges</span>
                <h2>{data.colleges.length}</h2>
                <p>Registered Colleges</p>
              </div>
            </section>

            <section className="panel">
              <h2>Quick Access</h2>
              <div className="quick-access">
                {["Trust", "Institute", "College"].map(item => (
                  <button
                    key={item}
                    onClick={() => changePage(item)}
                  >
                    {item} Management →
                  </button>
                ))}
              </div>
            </section>

            <section className="summary-grid">
              {[
                { title: "Trust Details Summary", items: data.trusts, type: "Trust" },
                { title: "Institute Details Summary", items: data.institutes, type: "Institute" },
                { title: "College Details Summary", items: data.colleges, type: "College" }
              ].map(group => (
                <div className="panel" key={group.type}>
                  <h2>{group.title}</h2>
                  {group.items.length === 0 && <p>No records available.</p>}
                  {group.items.slice(0, 4).map(item => (
                    <div className="summary-row" key={item.id}>
                      <div>
                        <strong>{item.name}</strong>
                        <small>
                          {group.type === "Institute"
                            ? getTrustName(item.trustId)
                            : group.type === "College"
                              ? getInstituteName(item.instituteId)
                              : item.registrationNo}
                        </small>
                      </div>
                      <Status value={item.status} />
                    </div>
                  ))}
                </div>
              ))}
            </section>

            <section className="panel">
              <h2>Active / Inactive Status</h2>
              <div className="status-counts">
                <div>
                  <h3>{active}</h3>
                  <p>Active Records</p>
                </div>
                <div>
                  <h3>{inactive}</h3>
                  <p>Inactive Records</p>
                </div>
              </div>

              <div className="progress">
                <div style={{
                  width: `${allRecords.length
                    ? active / allRecords.length * 100 : 0}%`
                }} />
              </div>
            </section>

            <section className="panel">
              <h2>Recently Added Records</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Type</th>
                      <th>Date Added</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map(item => (
                      <tr key={item.type + item.id}>
                        <td>{item.name}</td>
                        <td>{item.type}</td>
                        <td>{item.createdAt}</td>
                        <td><Status value={item.status} /></td>
                      </tr>
                    ))}
                    {recent.length === 0 && (
                      <tr><td colSpan="4">No records found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : (
          <section className="panel">
            <div className="management-header">
              <div>
                <h2>{page} Records</h2>
                <p>Total Records: {records.length}</p>
              </div>

              <button className="add-btn" onClick={openAdd}>
                + Add {page}
              </button>
            </div>

            <div className="toolbar">
              <input
                placeholder={`Search ${page}...`}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
              >
                <option>All</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    {page === "Trust" && <th>Registration No.</th>}
                    {page === "Institute" && <th>Trust</th>}
                    {page === "College" && <th>Institute</th>}
                    <th>Address</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRecords.map(item => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.name}</td>

                      {page === "Trust" && (
                        <td>{item.registrationNo}</td>
                      )}

                      {page === "Institute" && (
                        <td>{getTrustName(item.trustId)}</td>
                      )}

                      {page === "College" && (
                        <td>{getInstituteName(item.instituteId)}</td>
                      )}

                      <td>{item.address || "—"}</td>
                      <td>{item.contact || "—"}</td>
                      <td><Status value={item.status} /></td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => openEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteRecord(item)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan="8">No records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <button className="reset-btn" onClick={resetData}>
              Restore Sample Data
            </button>
          </section>
        )}

      </main>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>
                {editingId ? "Update" : "Add New"} {page}
              </h2>
              <button onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={saveRecord}>
              <div className="form-grid">
                {renderFields()}
              </div>

              {error && <p className="error">{error}</p>}

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="add-btn">
                  {editingId ? "Update Record" : "Save Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
