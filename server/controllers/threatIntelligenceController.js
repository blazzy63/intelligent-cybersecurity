const pool = require("../config/database");

const {
    classifyIPAddress,
    checkIPGuardian,
    classifyReputation
} = require("../services/threatIntelligenceService");


const checkIPAddress = async (req, res) => {
    try {
        const { ip_address } = req.body;

        const ipInfo = classifyIPAddress(ip_address);

        if (!ipInfo.valid) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid IP address."
            });
        }

        // Do not submit private or reserved IP addresses.
        if (ipInfo.scope !== "public") {
            return res.status(200).json({
                success: true,
                message: "Non-public IP address. External reputation lookup skipped.",
                result: {
                    ip_address: ipInfo.ip,
                    ip_scope: ipInfo.scope,
                    reputation_status: "not_checked"
                }
            });
        }

        const intelligence = await checkIPGuardian(ipInfo.ip);

        const reputationStatus = classifyReputation(intelligence);

        const result = await pool.query(
            `INSERT INTO ip_reputation_checks (
                ip_address,
                provider,
                ip_scope,
                reputation_status,
                total_reports,
                raw_response,
                checked_by,
                checked_at
            )
            VALUES ($1, 'IPGuardian', $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)

            ON CONFLICT (ip_address, provider)
            DO UPDATE SET
                ip_scope = EXCLUDED.ip_scope,
                reputation_status = EXCLUDED.reputation_status,
                total_reports = EXCLUDED.total_reports,
                raw_response = EXCLUDED.raw_response,
                checked_by = EXCLUDED.checked_by,
                checked_at = CURRENT_TIMESTAMP

            RETURNING *`,
            [
                ipInfo.ip,
                ipInfo.scope,
                reputationStatus,
                intelligence.sources
                    ? intelligence.sources.length
                    : 0,
                JSON.stringify(intelligence),
                req.user.id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "IP threat intelligence check completed.",
            result: result.rows[0],
            intelligence
        });

    } catch (error) {
        console.error("Threat intelligence error:", error.message);

        return res.status(502).json({
            success: false,
            message: "Unable to complete the IP threat intelligence check."
        });
    }
};


const getIPReputationHistory = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM ip_reputation_checks
             ORDER BY checked_at DESC
             LIMIT 200`
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });

    } catch (error) {
        console.error("Threat intelligence history error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve threat intelligence history."
        });
    }
};


module.exports = {
    checkIPAddress,
    getIPReputationHistory
};