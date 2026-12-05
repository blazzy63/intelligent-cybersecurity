import { useEffect, useState } from "react";
import {
    Search,
    Shield,
    ShieldCheck,
    AlertTriangle,
    Globe,
    RefreshCw,
    Server,
    Clock,
    Activity
} from "lucide-react";

import {
    checkIPReputation,
    getIPReputationHistory
} from "../services/threatIntelligenceService";

import "./ThreatIntelligence.css";

function ThreatIntelligence() {
    const [ipAddress, setIpAddress] = useState("");
    const [result, setResult] = useState(null);
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState("");

    const loadHistory = async () => {
        try {
            setHistoryLoading(true);

            const response = await getIPReputationHistory();

            setHistory(
                response.results ||
                response.data ||
                response.history ||
                []
            );
        } catch (err) {
            console.error("History loading error:", err);
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, []);

    const handleCheck = async (e) => {
        e.preventDefault();

        if (!ipAddress.trim()) {
            setError("Please enter an IP address.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setResult(null);

            const response = await checkIPReputation(
                ipAddress.trim()
            );

            if (!response.success) {
                throw new Error(
                    response.message || "IP check failed."
                );
            }

            setResult(
                response.result ||
                response.data ||
                response
            );

            await loadHistory();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to check this IP address."
            );
        } finally {
            setLoading(false);
        }
    };

    const intelligence =
        result?.intelligence ||
        result?.raw_response ||
        {};

    const network = intelligence.network || {};

    const sources = intelligence.sources || [];

    const reputationStatus =
        result?.reputation_status || "unknown";

    const getStatusClass = (status) => {
        switch (status) {
            case "low_risk":
                return "ti-low-risk";

            case "suspicious":
                return "ti-suspicious";

            case "high_risk":
                return "ti-high-risk";

            default:
                return "ti-unknown";
        }
    };

    const formatStatus = (status) => {
        return String(status || "Unknown")
            .replaceAll("_", " ")
            .toUpperCase();
    };

    return (
        <div className="threat-intelligence-page">

            <div className="ti-page-header">
                <div>
                    <h1>Threat Intelligence</h1>

                    <p>
                        Investigate IP addresses and identify
                        potential security threats.
                    </p>
                </div>

                <div className="ti-header-icon">
                    <Shield size={28} />
                </div>
            </div>

            {/* IP CHECK SECTION */}

            <div className="ti-search-card">

                <div className="ti-section-heading">
                    <Search size={21} />

                    <div>
                        <h2>IP Reputation Checker</h2>

                        <p>
                            Check an IP address against
                            external threat intelligence sources.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleCheck}
                    className="ti-search-form"
                >
                    <input
                        type="text"
                        value={ipAddress}
                        onChange={(e) =>
                            setIpAddress(e.target.value)
                        }
                        placeholder="Enter an IP address e.g. 8.8.8.8"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <RefreshCw
                                    size={17}
                                    className="ti-spin"
                                />
                                Checking...
                            </>
                        ) : (
                            <>
                                <Search size={17} />
                                Check IP
                            </>
                        )}
                    </button>
                </form>

                {error && (
                    <div className="ti-error">
                        <AlertTriangle size={18} />
                        {error}
                    </div>
                )}

            </div>

            {/* RESULT SECTION */}

            {result && (

                <div className="ti-results">

                    <div className="ti-result-heading">
                        <div>
                            <h2>Investigation Results</h2>

                            <p>
                                IP address:{" "}
                                <strong>
                                    {result.ip_address ||
                                        intelligence.ip ||
                                        ipAddress}
                                </strong>
                            </p>
                        </div>

                        <span
                            className={`ti-status ${getStatusClass(
                                reputationStatus
                            )}`}
                        >
                            {formatStatus(reputationStatus)}
                        </span>
                    </div>

                    <div className="ti-result-grid">

                        <div className="ti-info-card">
                            <ShieldCheck size={23} />

                            <span>Reputation Status</span>

                            <strong>
                                {formatStatus(reputationStatus)}
                            </strong>
                        </div>

                        <div className="ti-info-card">
                            <Globe size={23} />

                            <span>Country</span>

                            <strong>
                                {network.country || "Unknown"}
                            </strong>
                        </div>

                        <div className="ti-info-card">
                            <Server size={23} />

                            <span>Organisation</span>

                            <strong>
                                {network.org || "Unknown"}
                            </strong>
                        </div>

                        <div className="ti-info-card">
                            <Activity size={23} />

                            <span>Network Type</span>

                            <strong>
                                {network.type || "Unknown"}
                            </strong>
                        </div>

                    </div>

                    <div className="ti-sources-card">

                        <h3>
                            Threat Intelligence Sources
                        </h3>

                        <p>
                            {intelligence.found
                                ? "This IP address was found in one or more threat intelligence sources."
                                : "This IP address was not found in the checked threat lists."}
                        </p>

                        {sources.length > 0 ? (

                            <div className="ti-source-list">

                                {sources.map((source, index) => (

                                    <div
                                        className="ti-source-item"
                                        key={index}
                                    >
                                        <div>
                                            <strong>
                                                {source.maintainer ||
                                                    source.filename ||
                                                    "Unknown source"}
                                            </strong>

                                            <span>
                                                Category:{" "}
                                                {source.category ||
                                                    "Unspecified"}
                                            </span>
                                        </div>

                                        <span className="ti-source-type">
                                            {source.type || "Unknown"}
                                        </span>
                                    </div>

                                ))}

                            </div>

                        ) : (

                            <div className="ti-no-sources">
                                No threat-list matches were returned.
                            </div>

                        )}

                    </div>

                    <div className="ti-disclaimer">
                        <AlertTriangle size={18} />

                        <span>
                            A clean threat-list result does not
                            guarantee that an IP address is safe.
                            Results depend on the available
                            intelligence sources.
                        </span>
                    </div>

                </div>

            )}

            {/* HISTORY SECTION */}

            <div className="ti-history-card">

                <div className="ti-history-heading">

                    <div>
                        <h2>Recent IP Checks</h2>

                        <p>
                            Previously investigated IP addresses.
                        </p>
                    </div>

                    <button
                        onClick={loadHistory}
                        disabled={historyLoading}
                        className="ti-refresh-button"
                    >
                        <RefreshCw
                            size={17}
                            className={
                                historyLoading ? "ti-spin" : ""
                            }
                        />

                        Refresh
                    </button>

                </div>

                {historyLoading ? (

                    <p className="ti-empty">
                        Loading IP reputation history...
                    </p>

                ) : history.length === 0 ? (

                    <p className="ti-empty">
                        No IP reputation checks recorded yet.
                    </p>

                ) : (

                    <div className="ti-table-wrapper">

                        <table className="ti-table">

                            <thead>
                                <tr>
                                    <th>IP Address</th>
                                    <th>Provider</th>
                                    <th>Scope</th>
                                    <th>Reputation</th>
                                    <th>Sources</th>
                                    <th>Checked At</th>
                                </tr>
                            </thead>

                            <tbody>

                                {history.map((item) => (

                                    <tr key={item.id}>

                                        <td>
                                            <strong>
                                                {item.ip_address}
                                            </strong>
                                        </td>

                                        <td>
                                            {item.provider}
                                        </td>

                                        <td>
                                            {item.ip_scope}
                                        </td>

                                        <td>
                                            <span
                                                className={`ti-status ${getStatusClass(
                                                    item.reputation_status
                                                )}`}
                                            >
                                                {formatStatus(
                                                    item.reputation_status
                                                )}
                                            </span>
                                        </td>

                                        <td>
                                            {item.total_reports ?? 0}
                                        </td>

                                        <td>
                                            {item.checked_at
                                                ? new Date(
                                                    item.checked_at
                                                ).toLocaleString()
                                                : "Unknown"}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default ThreatIntelligence;