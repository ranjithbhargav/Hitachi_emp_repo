const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all assignments
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        ea.*,
        e.employee_name,
        e.email,
        a.account_name,
        p.project_name,
        p.project_code
      FROM employee_assignments ea
      JOIN employees e ON ea.employee_id = e.employee_id
      JOIN accounts a ON ea.account_id = a.account_id
      LEFT JOIN projects p ON ea.project_id = p.project_id
      ORDER BY ea.start_date DESC
    `;
    
    const [assignments] = await db.query(query);
    
    res.json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch assignments' 
    });
  }
});

// GET active assignments only
router.get('/active', async (req, res) => {
  try {
    const query = `
      SELECT 
        ea.*,
        e.employee_name,
        e.email,
        a.account_name,
        p.project_name,
        p.project_code
      FROM employee_assignments ea
      JOIN employees e ON ea.employee_id = e.employee_id
      JOIN accounts a ON ea.account_id = a.account_id
      LEFT JOIN projects p ON ea.project_id = p.project_id
      WHERE (ea.end_date IS NULL OR ea.end_date >= CURDATE())
      ORDER BY e.employee_name
    `;
    
    const [assignments] = await db.query(query);
    
    res.json({
      success: true,
      count: assignments.length,
      data: assignments
    });
  } catch (error) {
    console.error('Error fetching active assignments:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch active assignments' 
    });
  }
});

// GET single assignment by ID
router.get('/:id', async (req, res) => {
  try {
    const query = `
      SELECT 
        ea.*,
        e.employee_name,
        e.email,
        a.account_name,
        p.project_name,
        p.project_code
      FROM employee_assignments ea
      JOIN employees e ON ea.employee_id = e.employee_id
      JOIN accounts a ON ea.account_id = a.account_id
      LEFT JOIN projects p ON ea.project_id = p.project_id
      WHERE ea.assignment_id = ?
    `;
    
    const [assignment] = await db.query(query, [req.params.id]);
    
    if (assignment.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Assignment not found' 
      });
    }
    
    res.json({
      success: true,
      data: assignment[0]
    });
  } catch (error) {
    console.error('Error fetching assignment:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch assignment' 
    });
  }
});

// POST - Create new assignment
router.post('/', async (req, res) => {
  try {
    const { 
      employee_id, 
      account_id, 
      project_id, 
      start_date, 
      end_date, 
      allocation_percentage,
      is_billable,
      role 
    } = req.body;
    
    if (!employee_id || !account_id || !start_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required fields: employee_id, account_id, start_date' 
      });
    }
    
    const query = `
      INSERT INTO employee_assignments 
      (employee_id, account_id, project_id, start_date, end_date, allocation_percentage, is_billable, role)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [result] = await db.query(query, [
      employee_id,
      account_id,
      project_id || null,
      start_date,
      end_date || null,
      allocation_percentage || 100.00,
      is_billable !== undefined ? is_billable : true,
      role || null
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: {
        assignment_id: result.insertId
      }
    });
  } catch (error) {
    console.error('Error creating assignment:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to create assignment' 
    });
  }
});

// PUT - Update assignment
router.put('/:id', async (req, res) => {
  try {
    const { 
      employee_id, 
      account_id, 
      project_id, 
      start_date, 
      end_date, 
      allocation_percentage,
      is_billable,
      role 
    } = req.body;
    
    const query = `
      UPDATE employee_assignments 
      SET employee_id = ?, 
          account_id = ?, 
          project_id = ?, 
          start_date = ?, 
          end_date = ?,
          allocation_percentage = ?,
          is_billable = ?,
          role = ?
      WHERE assignment_id = ?
    `;
    
    const [result] = await db.query(query, [
      employee_id,
      account_id,
      project_id,
      start_date,
      end_date,
      allocation_percentage,
      is_billable,
      role,
      req.params.id
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Assignment not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Assignment updated successfully'
    });
  } catch (error) {
    console.error('Error updating assignment:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update assignment' 
    });
  }
});

// DELETE - Remove assignment
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM employee_assignments WHERE assignment_id = ?',
      [req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Assignment not found' 
      });
    }
    
    res.json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to delete assignment' 
    });
  }
});

module.exports = router;
