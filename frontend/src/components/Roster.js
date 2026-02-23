import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Roster() {
  const [roster, setRoster] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoster, setEditingRoster] = useState(null);
  const [formData, setFormData] = useState({
    employee_id: '',
    project_id: '',
    shift: '',
    location: '',
    effective_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rosterRes, employeesRes, projectsRes] = await Promise.all([
        axios.get('/api/roster'),
        axios.get('/api/employees'),
        axios.get('/api/projects')
      ]);
      setRoster(rosterRes.data.data);
      setEmployees(employeesRes.data.data);
      setProjects(projectsRes.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRoster) {
        await axios.put(`/api/roster/${editingRoster.roster_id}`, formData);
      } else {
        await axios.post('/api/roster', formData);
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving roster:', error);
      alert('Error saving roster: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (item) => {
    setEditingRoster(item);
    setFormData({
      employee_id: item.employee_id,
      project_id: item.project_id,
      shift: item.shift || '',
      location: item.location || '',
      effective_date: item.effective_date?.split('T')[0] || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this roster entry?')) {
      try {
        await axios.delete(`/api/roster/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting roster:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      project_id: '',
      shift: '',
      location: '',
      effective_date: ''
    });
    setEditingRoster(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  if (loading) {
    return <div className="loading">Loading roster...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Team Roster</h2>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Roster Entry
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Email</th>
              <th>Project</th>
              <th>Shift</th>
              <th>Location</th>
              <th>Effective Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {roster.map(item => (
              <tr key={item.roster_id}>
                <td><strong>{item.employee_name}</strong></td>
                <td>{item.email}</td>
                <td>
                  <span className="badge badge-info">{item.project_code}</span>
                  <br />
                  <small>{item.project_name}</small>
                </td>
                <td>
                  {item.shift ? (
                    <span className="badge badge-success">{item.shift}</span>
                  ) : 'N/A'}
                </td>
                <td>{item.location || 'N/A'}</td>
                <td>{new Date(item.effective_date).toLocaleDateString()}</td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(item)} style={{marginRight: '0.5rem'}}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.roster_id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingRoster ? 'Edit Roster Entry' : 'Add New Roster Entry'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Employee *</label>
                <select
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp.employee_id} value={emp.employee_id}>
                      {emp.employee_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Project *</label>
                <select
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map(project => (
                    <option key={project.project_id} value={project.project_id}>
                      {project.project_name} ({project.project_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Shift</label>
                <select
                  name="shift"
                  value={formData.shift}
                  onChange={handleInputChange}
                >
                  <option value="">Select Shift</option>
                  <option value="General">General</option>
                  <option value="Morning">Morning</option>
                  <option value="Evening">Evening</option>
                  <option value="Night">Night</option>
                  <option value="Rotational">Rotational</option>
                </select>
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="e.g., Bengaluru, Tokyo, Remote"
                />
              </div>

              <div className="form-group">
                <label>Effective Date *</label>
                <input
                  type="date"
                  name="effective_date"
                  value={formData.effective_date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingRoster ? 'Update' : 'Create'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Roster;
