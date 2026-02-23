const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all projects
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        p.*,
        a.account_name,
        COUNT(DISTINCT ea.employee_id) as team_size,
        SUM(CASE WHEN ea.is_billable = TRUE THEN 1 ELSE 0 END) as billable_count,
        SUM(CASE WHEN ea.is_billable = FALSE THEN 1 ELSE 0 END) as non_billable_count
      FROM projects p
      LEFT JOIN accounts a ON p.account_id = a.account_id
      LEFT JOIN employee_assignments ea ON p.project_id = ea.project_id 
        AND (ea.end_date IS NULL OR ea.end_date >= CURDATE())
      WHERE p.is_active = TRUE
      GROUP BY p.project_id
      ORDER BY p.project_name
    `;
    
    const [projects] = await db.query(query);
    
    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch projects' 
    });
  }
});

// GET single project by ID
router.get('/:id', async (req, res) => {
  try {
    const query = `
      SELECT 
        p.*,
        a.account_name,
        a.account_code
      FROM projects p
      LEFT JOIN accounts a ON p.account_id = a.account_id
      WHERE p.project_id = ?
    `;
    
    const [project] = await db.query(query, [req.params.id]);
    
    if (project.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      data: project[0]
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch project' 
    });
  }
});

// GET project team members
router.get('/:id/team', async (req, res) => {
  try {
    const query = `
      SELECT 
        e.employee_id,
        e.employee_name,
        e.email,
        e.team,
        ea.assignment_id,
        ea.start_date,
        ea.end_date,
        ea.is_billable,
        ea.allocation_percentage,
        ea.role
      FROM employee_assignments ea
      JOIN employees e ON ea.employee_id = e.employee_id
      WHERE ea.project_id = ?
        AND (ea.end_date IS NULL OR ea.end_date >= CURDATE())
      ORDER BY e.employee_name
    `;
    
    const [team] = await db.query(query, [req.params.id]);
    
    res.json({
      success: true,
      count: team.length,
      data: team
    });
  } catch (error) {
    console.error('Error fetching project team:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch project team' 
    });
  }
});

// POST - Create new project
router.post('/', async (req, res) => {
  try {
    const { account_id, project_name, project_code, project_stream, start_date, end_date } = req.body;
    
    if (!account_id || !project_name || !project_code) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: account_id, project_name, project_code' 
      });
    }
    
    const query = `
      INSERT INTO projects (account_id, project_name, project_code, project_stream, start_date, end_date)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(query, [
      account_id, 
      project_name, 
      project_code, 
      project_stream || null,
      start_date || null, 
      end_date || null
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: {
        project_id: result.insertId,
        project_name,
        project_code
      }
    });
  } catch (error) {
    console.error('Error creating project:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false, 
        error: 'Project code already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create project' 
    });
  }
});

// PUT - Update project
router.put('/:id', async (req, res) => {
  try {
    const { account_id, project_name, project_code, project_stream, start_date, end_date, is_active } = req.body;
    
    const query = `
      UPDATE projects 
      SET account_id = ?, 
          project_name = ?, 
          project_code = ?, 
          project_stream = ?,
          start_date = ?,
          end_date = ?,
          is_active = ?
      WHERE project_id = ?
    `;
    
    const [result] = await db.query(query, [
      account_id, 
      project_name, 
      project_code,
      project_stream,
      start_date,
      end_date,
      is_active !== undefined ? is_active : true,
      req.params.id
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Project updated successfully'
    });
  } catch (error) {
    console.error('Error updating project:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update project' 
    });
  }
});

// DELETE - Soft delete project
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE projects SET is_active = FALSE WHERE project_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Project not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Project deactivated successfully'
    });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete project' 
    });
  }
});

module.exports = router;
