import { pool } from '../db.js';

export const getLeads = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('❌ Error fetching leads:', error);
    res.status(500).json({ message: "Failed to fetch leads" });
  }
}

export const updateLead = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  
  try {
    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramIndex = 1;
    
    // Handle specific fields
    Object.keys(updateData).forEach(key => {
      if (key === 'profile_data') {
        updateFields.push(`${key} = $${paramIndex}`);
        values.push(JSON.stringify(updateData[key]));
      } else {
        updateFields.push(`${key} = $${paramIndex}`);
        values.push(updateData[key]);
      }
      paramIndex++;
    });
    
    // Always update the updated_at timestamp
    updateFields.push(`updated_at = $${paramIndex}`);
    values.push(new Date().toISOString());
    values.push(id); // Add ID for WHERE clause
    
    const query = `
      UPDATE leads 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramIndex + 1}
      RETURNING *
    `;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    
    console.log(`✅ Lead updated successfully: ID ${id}`);
    res.json({ 
      message: 'Lead updated successfully',
      lead: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Error updating lead:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}

export const getLead = async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await pool.query('SELECT * FROM leads WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('❌ Error fetching lead:', error);
    res.status(500).json({ message: "Failed to fetch lead" });
  }
}

export async function addLead(req, res) {
  const {
    first_name,
    last_name, 
    facebook_name,
    email,
    phone,
    town,
    group_name,
    keywords,
    notes,
    status,
    contact_status,
    lead_score,
    profile_data,
    date_added,
    created_at,
    updated_at,
    source,
    url
  } = req.body;

  try {
    // Check for duplicate leads based on multiple criteria
    const duplicateCheck = await pool.query(
      `SELECT id, first_name, last_name, facebook_name, email, phone, town, group_name, source, url 
       FROM leads 
       WHERE (
         (first_name = $1 AND last_name = $2 AND town = $6) OR
         (facebook_name = $3 AND town = $6) OR
         (email = $4 AND email IS NOT NULL) OR
         (phone = $5 AND phone IS NOT NULL) OR
         (source = $17 AND url = $18 AND url IS NOT NULL)
       )`,
      [
        first_name || 'Unknown',
        last_name || '',
        facebook_name || 'Unknown',
        email,
        phone,
        town || 'Unknown',
        group_name || 'Facebook Groups',
        keywords || ['hvac'],
        notes || '',
        status || 'new',
        contact_status || 'not_contacted',
        lead_score || 50,
        JSON.stringify(profile_data || {}),
        date_added || new Date().toISOString(),
        created_at || new Date().toISOString(),
        updated_at || new Date().toISOString(),
        source || 'facebook',
        url
      ]
    );

    if (duplicateCheck.rows.length > 0) {
      const existingLead = duplicateCheck.rows[0];
      console.log(`⚠️ Duplicate lead detected: ${first_name} ${last_name} (existing ID: ${existingLead.id})`);
      
      return res.status(409).json({ 
        message: 'Duplicate lead detected',
        duplicateLead: {
          id: existingLead.id,
          first_name: existingLead.first_name,
          last_name: existingLead.last_name,
          facebook_name: existingLead.facebook_name,
          town: existingLead.town,
          group_name: existingLead.group_name,
          source: existingLead.source
        }
      });
    }

    // No duplicate found, proceed with insertion
    const result = await pool.query(
      `INSERT INTO leads (
        first_name, last_name, facebook_name, email, phone, town, group_name,
        keywords, notes, status, contact_status, lead_score, profile_data,
        date_added, created_at, updated_at, source, url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING id`,
      [
        first_name || 'Unknown',
        last_name || '',
        facebook_name || 'Unknown', 
        email,
        phone,
        town || 'Unknown',
        group_name || 'Facebook Groups',
        keywords || ['hvac'],
        notes || '',
        status || 'new',
        contact_status || 'not_contacted',
        lead_score || 50,
        JSON.stringify(profile_data || {}),
        date_added || new Date().toISOString(),
        created_at || new Date().toISOString(),
        updated_at || new Date().toISOString(),
        source || 'facebook',
        url
      ]
    );
    
    console.log(`✅ Lead added successfully: ${first_name} ${last_name} (ID: ${result.rows[0].id})`);
    res.status(201).json({ 
      message: 'Lead added successfully',
      leadId: result.rows[0].id,
      lead: { first_name, last_name, town, lead_score }
    });
  } catch (err) {
    console.error('❌ Error inserting lead:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
  }
}
