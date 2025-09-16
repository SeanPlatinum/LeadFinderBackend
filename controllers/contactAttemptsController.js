import { pool } from '../db.js';

// Add contact attempt
export const addContactAttempt = async (req, res) => {
  const {
    lead_id,
    contact_type,
    message_content,
    sent_at,
    status,
    sent_via
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO contact_attempts (
        lead_id, contact_type, message_content, sent_at, status, sent_via, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id`,
      [
        lead_id,
        contact_type || 'facebook',
        message_content || '',
        sent_at || new Date().toISOString(),
        status || 'sent',
        sent_via || '',
        new Date().toISOString()
      ]
    );
    
    console.log(`✅ Contact attempt recorded: Lead ${lead_id} via ${contact_type}`);
    res.status(201).json({ 
      message: 'Contact attempt recorded successfully',
      attemptId: result.rows[0].id
    });
  } catch (err) {
    console.error('❌ Error recording contact attempt:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};

// Get contact attempts
export const getContactAttempts = async (req, res) => {
  const { lead_id } = req.query;
  
  try {
    let query = `
      SELECT ca.*, l.first_name, l.last_name, l.facebook_name 
      FROM contact_attempts ca
      JOIN leads l ON ca.lead_id = l.id
      ORDER BY ca.sent_at DESC
    `;
    let params = [];
    
    if (lead_id) {
      query = `
        SELECT ca.*, l.first_name, l.last_name, l.facebook_name 
        FROM contact_attempts ca
        JOIN leads l ON ca.lead_id = l.id
        WHERE ca.lead_id = $1
        ORDER BY ca.sent_at DESC
      `;
      params = [lead_id];
    }
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error fetching contact attempts:', error);
    res.status(500).json({ message: "Failed to fetch contact attempts" });
  }
};

// Update contact attempt status (for responses)
export const updateContactAttempt = async (req, res) => {
  const { id } = req.params;
  const { status, response_content, response_received_at } = req.body;
  
  try {
    const result = await pool.query(
      `UPDATE contact_attempts 
       SET status = $1, response_content = $2, response_received_at = $3
       WHERE id = $4
       RETURNING *`,
      [status, response_content, response_received_at, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Contact attempt not found' });
    }
    
    console.log(`✅ Contact attempt updated: ID ${id}`);
    res.json({ 
      message: 'Contact attempt updated successfully',
      attempt: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Error updating contact attempt:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
};
