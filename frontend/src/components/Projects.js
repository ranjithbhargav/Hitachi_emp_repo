import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    account_id: '',
    project_name: '',
    project_code: '',
    project_stream: '',
    start_date: '',
    end_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [projectsRes, accountsRes] = await Promise.all([
        axios.get('/api/projects'),
        axios.get('/api/accounts')
      ]);
      setProjects(projectsRes.data.data);
      setAccounts(accountsRes.data.data);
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
      if (editingProject) {
        await axios.put(`/api/projects/${editingProject.project_id}`, formData);
      } else {
        await axios.post('/api/projects', formData);
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Error saving project: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (project) => {
    setEditingProject(project);
    setFormData({
      account_id: project.account_id,
      project_name: project.project_name,
      project_code: project.project_code,
      project_stream: project.project_stream || '',
      start_date: project.start_date?.split('T')[0] || '',
      end_date: project.end_date?.split('T')[0] || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this project?')) {
      try {
        await axios.delete(`/api/projects/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting project:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      account_id: '',
      project_name: '',
      project_code: '',
      project_stream: '',
      start_date: '',
      end_date: ''
    });
    setEditingProject(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  if (loading) {
    return <div className="loading">Loading projects...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>📁 Projects</h2>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Project
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Code</th>
              <th>Account</th>
              <th>Stream</th>
              <th>Team Size</th>
              <th>Billable</th>
              <th>Non-Billable</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(project => (
              <tr key={project.project_id}>
                <td><strong>{project.project_name}</strong></td>
                <td><span className="badge badge-info">{project.project_code}</span></td>
                <td>{project.account_name}</td>
                <td>{project.project_stream || 'N/A'}</td>
                <td><span className="badge badge-success">{project.team_size || 0}</span></td>
                <td>{project.billable_count || 0}</td>
                <td>{project.non_billable_count || 0}</td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(project)} style={{marginRight: '0.5rem'}}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(project.project_id)}>
                    Deactivate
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
              <h3>{editingProject ? 'Edit Project' : 'Add New Project'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Account *</label>
                <select
                  name="account_id"
                  value={formData.account_id}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Account</option>
                  {accounts.map(account => (
                    <option key={account.account_id} value={account.account_id}>
                      {account.account_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  name="project_name"
                  value={formData.project_name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Project Code *</label>
                <input
                  type="text"
                  name="project_code"
                  value={formData.project_code}
                  onChange={handleInputChange}
                  placeholder="e.g., SRE-T3"
                  required
                />
              </div>

              <div className="form-group">
                <label>Project Stream</label>
                <input
                  type="text"
                  name="project_stream"
                  value={formData.project_stream}
                  onChange={handleInputChange}
                  placeholder="e.g., EDER, TIS"
                />
              </div>

              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingProject ? 'Update' : 'Create'}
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

export default Projects;
