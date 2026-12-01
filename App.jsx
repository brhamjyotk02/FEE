import React, { useEffect, useState } from 'react';

const CURRENT_STUDENT = 'Brhamjyot kaur';
const STORAGE_KEY = 'universityComplaints';
const categories = ['Classroom', 'Lab', 'Wi-Fi', 'Washroom', 'Other'];
const priorities = ['Low', 'Medium', 'High'];
const statuses = ['Pending', 'In Progress', 'Resolved'];

function readComplaints() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function App() {
  const [complaints, setComplaints] = useState(readComplaints);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [myComplaintsOnly, setMyComplaintsOnly] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  }, [complaints]);

  function submitComplaint(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const description = formData.get('description').trim();

    if (description.length < 20) {
      setFormError('Description must be at least 20 characters long.');
      return;
    }

    const complaint = {
      id: `${Date.now()}-${Math.random()}`,
      studentName: formData.get('studentName').trim(),
      title: formData.get('title').trim(),
      category: formData.get('category'),
      description,
      priority: formData.get('priority'),
      status: 'Pending',
      createdAt: Date.now(),
    };

    setComplaints((current) => [complaint, ...current]);
    setFormError('');
    form.reset();
    form.elements.studentName.value = CURRENT_STUDENT;
  }

  function updateStatus(id, nextStatus) {
    setComplaints((current) => current.map((complaint) => {
      if (complaint.id !== id || complaint.status === 'Resolved') return complaint;
      if (nextStatus === 'Pending' && complaint.status === 'Resolved') return complaint;
      return { ...complaint, status: nextStatus };
    }));
  }

  const visibleComplaints = complaints
    .filter((complaint) => complaint.studentName.toLowerCase().includes(search.toLowerCase()))
    .filter((complaint) => categoryFilter === 'All' || complaint.category === categoryFilter)
    .filter((complaint) => priorityFilter === 'All' || complaint.priority === priorityFilter)
    .filter((complaint) => !myComplaintsOnly || complaint.studentName.toLowerCase() === CURRENT_STUDENT.toLowerCase())
    .sort((a, b) => b.createdAt - a.createdAt);

  const pendingCount = complaints.filter((complaint) => complaint.status === 'Pending').length;
  const inputStyle = { padding: '8px', margin: '4px 0 12px', width: '100%', boxSizing: 'border-box' };
  const sectionStyle = { border: '1px solid #ddd', borderRadius: '8px', padding: '16px', marginBottom: '16px' };

  return (
    <main style={{ maxWidth: '900px', margin: '24px auto', padding: '0 16px', fontFamily: 'Arial, sans-serif', color: '#222' }}>
      <h1>Campus Complaint Dashboard</h1>
      <p>User: <strong>{CURRENT_STUDENT}</strong></p>
      <p><strong>Pending complaints: {pendingCount}</strong></p>

      <section style={sectionStyle}>
        <h2>Submit a complaint</h2>
        <form onSubmit={submitComplaint}>
          <label>Student name<input style={inputStyle} name="studentName" defaultValue={CURRENT_STUDENT} required /></label>
          <label>Complaint title<input style={inputStyle} name="title" required /></label>
          <label>Category
            <select style={inputStyle} name="category" defaultValue="Classroom">
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>Description<textarea style={{ ...inputStyle, minHeight: '90px' }} name="description" required minLength={20} /></label>
          <label>Priority
            <select style={inputStyle} name="priority" defaultValue="Medium">
              {priorities.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </label>
          {formError && <p role="alert" style={{ color: '#b42318' }}>{formError}</p>}
          <button type="submit">Submit complaint</button>
        </form>
      </section>

      <section style={sectionStyle}>
        <h2>Complaints</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          <input aria-label="Search by student name" placeholder="Search student name" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option>All</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
          <select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            <option>All</option>
            {priorities.map((priority) => <option key={priority}>{priority}</option>)}
          </select>
          <button type="button" onClick={() => setMyComplaintsOnly((current) => !current)}>
            {myComplaintsOnly ? 'Show all complaints' : 'Show my complaints'}
          </button>
        </div>

        {complaints.length === 0 ? (
          <p>No complaints yet. Be the first to report a campus problem!</p>
        ) : visibleComplaints.length === 0 ? (
          <p>No complaints match these filters.</p>
        ) : (
          visibleComplaints.map((complaint) => (
            <article key={complaint.id} style={{ borderTop: '1px solid #ddd', padding: '12px 0' }}>
              <h3>{complaint.title}</h3>
              <p><strong>{complaint.studentName}</strong> · {complaint.category} · {complaint.priority} priority</p>
              <p>{complaint.description}</p>
              <p>Submitted: {new Date(complaint.createdAt).toLocaleString()}</p>
              <label>Status: {' '}
                <select
                  aria-label={`Status for ${complaint.title}`}
                  value={complaint.status}
                  disabled={complaint.status === 'Resolved'}
                  onChange={(event) => updateStatus(complaint.id, event.target.value)}
                >
                  {statuses
                    .filter((status) => complaint.status !== 'Resolved' || status !== 'Pending')
                    .map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
            </article>
          ))
        )}
      </section>
    </main>
  );
}

export default App;
