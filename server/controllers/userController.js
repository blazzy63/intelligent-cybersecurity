const pool = require("../config/database");

async function getAnalysts(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, full_name, email, role
       FROM users
       WHERE role = 'analyst'
       AND is_active = TRUE
       ORDER BY full_name ASC`
    );

    return res.status(200).json({
      success: true,
      analysts: result.rows,
    });
  } catch (error) {
    console.error("Get analysts error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve analysts",
    });
  }
}

module.exports = {
  getAnalysts,
};