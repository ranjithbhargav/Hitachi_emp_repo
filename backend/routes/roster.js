const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all roster entries
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        tr.*,
        e.employee_name,
        e.email,
        p.project_name,
        p.project_code
      FROM team_roster tr
      JOIN employees e ON tr.employee_id = e.employee_id
      JOIN projects p ON tr.project_id = p.project_id
      ORDER BY tr.effective_date DESC
    `;
    
    const [roster] = await db.query(query);
    
    res.json({
      success: true,
      count: roster.length,
      data: roster
    });
  } catch (error) {
    console.error('Error fetching roster:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch roster' 
    });
  }
});

// GET roster by project
router.get('/project/:projectId', async (req, res) => {
  try {
    const query = `
      SELECT 
        tr.*,
        e.employee_name,
        e.email,
        e.team
      FROM team_roster tr
      JOIN employees e ON tr.employee_id = e.employee_id
      WHERE tr.project_id = ?
      ORDER BY tr.shift, e.employee_name
    `;
    
    const [roster] = await db.query(query, [req.params.projectId]);
    
    res.json({
      success: true,
      count: roster.length,
      data: roster
    });
  } catch (error) {
    console.error('Error fetching project roster:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch project roster' 
    });
  }
});

// GET roster by employee
router.get('/employee/:employeeId', async (req, res) => {
  try {
    const query = `
      SELECT 
        tr.*,
        p.project_name,
        p.project_code
      FROM team_roster tr
      JOIN projects p ON tr.project_id = p.project_id
      WHERE tr.employee_id = ?
      ORDER BY tr.effective_date DESC
    `;
    
    const [roster] = await db.query(query, [req.params.employeeId]);
    
    res.json({
      success: true,
      count: roster.length,
      data: roster
    });
  } catch (error) {
    console.error('Error fetching employee roster:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch employee roster' 
    });
  }
});

// POST - Create new roster entry
router.post('/', async (req, res) => {
  try {
    const { employee_id, project_id, shift, location, effective_date } = req.body;
    
    if (!employee_id || !project_id || !effective_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: employee_id, project_id, effective_date' 
      });
    }
    
    const query = `
      INSERT INTO team_roster (employee_id, project_id, shift, location, effective_date)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(query, [
      employee_id,
      project_id,
      shift || null,
      location || null,
      effective_date
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Roster entry created successfully',
      data: {
        roster_id: result.insertId
      }
    });
  } catch (error) {
    console.error('Error creating roster entry:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create roster entry' 
    });
  }
});

// PUT - Update roster entry
router.put('/:id', async (req, res) => {
  try {
    const { employee_id, project_id, shift, location, effective_date } = req.body;
    
    const query = `
      UPDATE team_roster 
      SET employee_id = ?, 
          project_id = ?, 
          shift = ?, 
          location = ?,
          effective_date = ?
      WHERE roster_id = ?
    `;
    
    const [result] = await db.query(query, [
      employee_id,
      project_id,
      shift,
      location,
      effective_date,
      req.params.id
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Roster entry not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Roster entry updated successfully'
    });
  } catch (error) {
    console.error('Error updating roster entry:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update roster entry' 
    });
  }
});

// DELETE - Remove roster entry
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM team_roster WHERE roster_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Roster entry not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Roster entry deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting roster entry:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete roster entry' 
    });
  }
});

module.exports = router;
