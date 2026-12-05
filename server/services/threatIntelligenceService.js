const axios = require("axios");
const ipaddr = require("ipaddr.js");
const net = require("net");
const https = require("https");

const IPGUARDIAN_URL = "https://ipguardian.net/api/check";

function classifyIPAddress(ip) {
    if (!ip || net.isIP(ip) === 0) {
        return {
            valid: false,
            scope: "invalid"
        };
    }

    const parsedIP = ipaddr.parse(ip);

    return {
        valid: true,
        ip: parsedIP.toString(),
        scope: parsedIP.range() === "unicast"
            ? "public"
            : "non_public"
    };
}

async function checkIPGuardian(ip) {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const response = await axios.post(
                IPGUARDIAN_URL,
                JSON.stringify(ip),
                {
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    timeout: 60000,
                    httpsAgent: new https.Agent({
                        keepAlive: false
                    })
                }
            );

            if (!response.data || response.data.success !== true) {
                throw new Error(
                    "IPGuardian returned an unsuccessful response."
                );
            }

            return response.data.results;

        } catch (error) {
            const temporaryErrors = [
                "ECONNRESET",
                "ETIMEDOUT",
                "ECONNABORTED",
                "EAI_AGAIN"
            ];

            if (
                !temporaryErrors.includes(error.code) ||
                attempt === maxAttempts
            ) {
                throw error;
            }

            console.log(
                `IPGuardian connection interrupted. Retrying (${attempt}/${maxAttempts})...`
            );

            await new Promise(resolve =>
                setTimeout(resolve, attempt * 2000)
            );
        }
    }
}

function classifyReputation(result) {
    if (!result || !result.found) {
        return "low_risk";
    }

    const sources = result.sources || [];

    const seriousCategories = [
        "attacks",
        "malware",
        "abuse"
    ];

    const seriousMatches = sources.filter(source =>
        seriousCategories.includes(
            String(source.category || "").toLowerCase()
        )
    );

    return seriousMatches.length > 0
        ? "high_risk"
        : "suspicious";
}

module.exports = {
    classifyIPAddress,
    checkIPGuardian,
    classifyReputation
};
