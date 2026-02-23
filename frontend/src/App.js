import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard';
import Employees from './components/Employees';
import Projects from './components/Projects';
import Accounts from './components/Accounts';
import Assignments from './components/Assignments';
import Roster from './components/Roster';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="logo"> Hitachi Employee Management</h1>
            <ul className="nav-menu">
              <li><Link to="/">Dashboard</Link></li>
              <li><Link to="/employees">Employees</Link></li>
              <li><Link to="/projects">Projects</Link></li>
              <li><Link to="/accounts">Accounts</Link></li>
              <li><Link to="/assignments">Assignments</Link></li>
              <li><Link to="/roster">Roster</Link></li>
            </ul>
          </div>
        </nav>

        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/accounts" element={<Accounts />} />
            <Route path="/assignments" element={<Assignments />} />
            <Route path="/roster" element={<Roster />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
