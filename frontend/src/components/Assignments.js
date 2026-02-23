import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [formData, setFormData] = useState({
    employee_id: '',
    account_id: '',
    project_id: '',
    start_date: '',
    end_date: '',
    allocation_percentage: '100',
    is_billable: true,
    role: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, employeesRes, accountsRes, projectsRes] = await Promise.all([
        axios.get('/api/assignments'),
        axios.get('/api/employees'),
        axios.get('/api/accounts'),
        axios.get('/api/projects')
      ]);
      setAssignments(assignmentsRes.data.data);
      setEmployees(employeesRes.data.data);
      setAccounts(accountsRes.data.data);
      setProjects(projectsRes.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAssignment) {
        await axios.put(`/api/assignments/${editingAssignment.assignment_id}`, formData);
      } else {
        await axios.post('/api/assignments', formData);
      }
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving assignment:', error);
      alert('Error saving assignment: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (assignment) => {
    setEditingAssignment(assignment);
    setFormData({
      employee_id: assignment.employee_id,
      account_id: assignment.account_id,
      project_id: assignment.project_id || '',
      start_date: assignment.start_date?.split('T')[0] || '',
      end_date: assignment.end_date?.split('T')[0] || '',
      allocation_percentage: assignment.allocation_percentage || '100',
      is_billable: assignment.is_billable,
      role: assignment.role || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await axios.delete(`/api/assignments/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting assignment:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      account_id: '',
      project_id: '',
      start_date: '',
      end_date: '',
      allocation_percentage: '100',
      is_billable: true,
      role: ''
    });
    setEditingAssignment(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  if (loading) {
    return <div className="loading">Loading assignments...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Employee Assignments</h2>
        <button className="btn btn-primary" onClick={openAddModal}>
          + Add Assignment
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Account</th>
              <th>Project</th>
              <th>Role</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Allocation</th>
              <th>Billable</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map(assignment => (
              <tr key={assignment.assignment_id}>
                <td><strong>{assignment.employee_name}</strong></td>
                <td>{assignment.account_name}</td>
                <td>
                  {assignment.project_name ? (
                    <span className="badge badge-info">{assignment.project_code}</span>
                  ) : 'N/A'}
                </td>
                <td>{assignment.role || 'N/A'}</td>
                <td>{new Date(assignment.start_date).toLocaleDateString()}</td>
                <td>
                  {assignment.end_date ? 
                    new Date(assignment.end_date).toLocaleDateString() : 
                    <span className="badge badge-success">Ongoing</span>
                  }
                </td>
                <td>{assignment.allocation_percentage}%</td>
                <td>
                  {assignment.is_billable ? 
                    <span className="badge badge-success">Billable</span> : 
                    <span className="badge badge-warning">Non-Billable</span>
                  }
                </td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(assignment)} style={{marginRight: '0.5rem'}}>
                    Edit
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(assignment.assignment_id)}>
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
              <h3>{editingAssignment ? 'Edit Assignment' : 'Add New Assignment'}</h3>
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
                <label>Project</label>
                <select
                  name="project_id"
                  value={formData.project_id}
                  onChange={handleInputChange}
                >
                  <option value="">Select Project (Optional)</option>
                  {projects.map(project => (
                    <option key={project.project_id} value={project.project_id}>
                      {project.project_name} ({project.project_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Role</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  placeholder="e.g., Senior Engineer, SRE Lead"
                />
              </div>

              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleInputChange}
                  required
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

              <div className="form-group">
                <label>Allocation Percentage *</label>
                <input
                  type="number"
                  name="allocation_percentage"
                  value={formData.allocation_percentage}
                  onChange={handleInputChange}
                  min="1"
                  max="100"
                  required
                />
              </div>

              <div className="form-group">
                <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                  <input
                    type="checkbox"
                    name="is_billable"
                    checked={formData.is_billable}
                    onChange={handleInputChange}
                    style={{width: 'auto'}}
                  />
                  Billable Assignment
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {editingAssignment ? 'Update' : 'Create'}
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

export default Assignments;
