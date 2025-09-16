import { pool } from '../db.js';

// Get DM template
export const getDMTemplate = async (req, res) => {
  try {
    const result = await pool.query('SELECT template FROM dm_templates WHERE is_active = true ORDER BY created_at DESC LIMIT 1');
    
    if (result.rows.length === 0) {
      // Return default template
      const defaultTemplate = `Hi {{firstName}}! 👋

I saw your post about {{keywords}} and wanted to reach out. I'm a local HVAC professional serving {{town}} and would love to help you with your heating and cooling needs.

We specialize in:
🔧 {{keywords}} installation & repair
❄️ Energy-efficient solutions
⚡ Same-day emergency service
💰 Free consultations & estimates

I'd be happy to provide you with a free consultation to discuss your specific situation. When would be a good time for a quick call?

Best regards,
[Your HVAC Business]
📞 Licensed & Insured`;

      res.json({ template: defaultTemplate, isDefault: true });
    } else {
      res.json({ template: result.rows[0].template, isDefault: false });
    }
  } catch (error) {
    console.error('❌ Error fetching DM template:', error);
    res.status(500).json({ message: "Failed to fetch DM template" });
  }
};

// Update DM template
export const updateDMTemplate = async (req, res) => {
  const { template } = req.body;
  
  if (!template || template.trim().length === 0) {
    return res.status(400).json({ message: "Template cannot be empty" });
  }
  
  try {
    // Deactivate current template
    await pool.query('UPDATE dm_templates SET is_active = false WHERE is_active = true');
    
    // Insert new template
    const result = await pool.query(
      'INSERT INTO dm_templates (template, is_active, created_at) VALUES ($1, $2, $3) RETURNING id',
      [template, true, new Date().toISOString()]
    );
    
    console.log(`✅ DM template updated (ID: ${result.rows[0].id})`);
    res.json({ 
      message: 'DM template updated successfully',
      templateId: result.rows[0].id
    });
  } catch (error) {
    console.error('❌ Error updating DM template:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

// Get auto-contact settings
export const getAutoContactSettings = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM auto_contact_settings ORDER BY created_at DESC LIMIT 1');
    
    if (result.rows.length === 0) {
      // Return default settings
      res.json({
        enabled: false,
        delay_minutes: 5,
        max_daily_contacts: 20,
        isDefault: true
      });
    } else {
      res.json({ ...result.rows[0], isDefault: false });
    }
  } catch (error) {
    console.error('❌ Error fetching auto-contact settings:', error);
    res.status(500).json({ message: "Failed to fetch auto-contact settings" });
  }
};

// Update auto-contact settings
export const updateAutoContactSettings = async (req, res) => {
  const { enabled, delay_minutes, max_daily_contacts } = req.body;
  
  try {
    // Check if settings exist
    const existing = await pool.query('SELECT id FROM auto_contact_settings ORDER BY created_at DESC LIMIT 1');
    
    if (existing.rows.length === 0) {
      // Insert new settings
      const result = await pool.query(
        'INSERT INTO auto_contact_settings (enabled, delay_minutes, max_daily_contacts, created_at) VALUES ($1, $2, $3, $4) RETURNING id',
        [enabled || false, delay_minutes || 5, max_daily_contacts || 20, new Date().toISOString()]
      );
      
      console.log(`✅ Auto-contact settings created (ID: ${result.rows[0].id})`);
    } else {
      // Update existing settings
      await pool.query(
        'UPDATE auto_contact_settings SET enabled = $1, delay_minutes = $2, max_daily_contacts = $3, updated_at = $4 WHERE id = $5',
        [enabled || false, delay_minutes || 5, max_daily_contacts || 20, new Date().toISOString(), existing.rows[0].id]
      );
      
      console.log(`✅ Auto-contact settings updated (ID: ${existing.rows[0].id})`);
    }
    
    res.json({ message: 'Auto-contact settings updated successfully' });
  } catch (error) {
    console.error('❌ Error updating auto-contact settings:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};
