import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalProjects: 0,
    totalAccounts: 0,
    activeAssignments: 0,
    billableCount: 0,
    nonBillableCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentProjects, setRecentProjects] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [employeesRes, projectsRes, accountsRes, assignmentsRes] = await Promise.all([
        axios.get('/api/employees'),
        axios.get('/api/projects'),
        axios.get('/api/accounts'),
        axios.get('/api/assignments/active')
      ]);

      const billable = assignmentsRes.data.data.filter(a => a.is_billable).length;
      const nonBillable = assignmentsRes.data.data.filter(a => !a.is_billable).length;

      setStats({
        totalEmployees: employeesRes.data.count,
        totalProjects: projectsRes.data.count,
        totalAccounts: accountsRes.data.count,
        activeAssignments: assignmentsRes.data.count,
        billableCount: billable,
        nonBillableCount: nonBillable
      });

      setRecentProjects(projectsRes.data.data.slice(0, 5));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h2 style={{ marginBottom: '2rem', color: '#2d3748' }}>📊 Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-label">Total Employees</div>
          <div className="stat-value">{stats.totalEmployees}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📁</div>
          <div className="stat-label">Active Projects</div>
          <div className="stat-value">{stats.totalProjects}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🏭</div>
          <div className="stat-label">Accounts</div>
          <div className="stat-value">{stats.totalAccounts}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔗</div>
          <div className="stat-label">Active Assignments</div>
          <div className="stat-value">{stats.activeAssignments}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-label">Billable Assignments</div>
          <div className="stat-value">{stats.billableCount}</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-label">Non-Billable</div>
          <div className="stat-value">{stats.nonBillableCount}</div>
        </div>
      </div>

      <h3 style={{ marginBottom: '1rem', color: '#2d3748' }}>Recent Projects</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Project Name</th>
              <th>Code</th>
              <th>Account</th>
              <th>Team Size</th>
              <th>Billable</th>
              <th>Non-Billable</th>
            </tr>
          </thead>
          <tbody>
            {recentProjects.map(project => (
              <tr key={project.project_id}>
                <td><strong>{project.project_name}</strong></td>
                <td><span className="badge badge-info">{project.project_code}</span></td>
                <td>{project.account_name}</td>
                <td>{project.team_size || 0}</td>
                <td><span className="badge badge-success">{project.billable_count || 0}</span></td>
                <td><span className="badge badge-warning">{project.non_billable_count || 0}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
