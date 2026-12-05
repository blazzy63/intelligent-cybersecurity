import time
import requests
import getpass

from collections import Counter
from scapy.all import sniff, IP, IPv6, TCP, UDP


# ==========================================
# CYBERGUARD NETWORK TRAFFIC COLLECTOR
# ==========================================

INTERFACE = "Wi-Fi"

LOCAL_IPV4 = "192.168.1.160"

BACKEND_URL = "http://localhost:5000/api"

CAPTURE_WINDOW = 30

REQUEST_TIMEOUT = 30


# ==========================================
# AUTHENTICATION
# ==========================================

def authenticate():

    print("\nCYBERGUARD BACKEND AUTHENTICATION")

    email = input("Enter your CyberGuard email: ")

    password = getpass.getpass("Enter your password: ")

    try:

        response = requests.post(
            f"{BACKEND_URL}/auth/login",
            json={
                "email": email,
                "password": password
            },
            timeout=REQUEST_TIMEOUT
        )

        response.raise_for_status()

        data = response.json()

        token = data.get("token")

        if not token:

            raise Exception(
                "Backend did not return an authentication token."
            )

        session = requests.Session()

        session.headers.update({
            "Authorization": f"Bearer {token}"
        })

        print("\nCyberGuard authentication successful.")

        return session

    except Exception as error:

        raise RuntimeError(
            f"CyberGuard authentication failed: {error}"
        )


# ==========================================
# NETWORK OBSERVATION
# ==========================================

def create_observation():

    stats = {
        "packets": 0,
        "bytes_transferred": 0,
        "source_bytes": 0,
        "destination_bytes": 0,
        "destination_ports": [],
        "protocols": [],
        "failed_connections": 0
    }

    start_time = time.time()

    def process_packet(packet):

        stats["packets"] += 1

        packet_size = len(packet)

        stats["bytes_transferred"] += packet_size

        source_ip = None
        destination_ip = None

        if IP in packet:

            source_ip = packet[IP].src
            destination_ip = packet[IP].dst

        elif IPv6 in packet:

            source_ip = packet[IPv6].src
            destination_ip = packet[IPv6].dst

        if source_ip == LOCAL_IPV4:

            stats["source_bytes"] += packet_size

        elif destination_ip == LOCAL_IPV4:

            stats["destination_bytes"] += packet_size

        if TCP in packet:

            stats["protocols"].append(6)

            stats["destination_ports"].append(
                int(packet[TCP].dport)
            )

            # TCP reset packets are used as an approximation
            # of failed connection activity.
            if packet[TCP].flags & 0x04:

                stats["failed_connections"] += 1

        elif UDP in packet:

            stats["protocols"].append(17)

            stats["destination_ports"].append(
                int(packet[UDP].dport)
            )

    print("\nStarting 30-second traffic capture...")

    sniff(
        iface=INTERFACE,
        timeout=CAPTURE_WINDOW,
        prn=process_packet,
        store=False
    )

    duration = time.time() - start_time

    if stats["packets"] == 0:

        print("No packets captured.")

        return None

    port_counts = Counter(stats["destination_ports"])

    protocol_counts = Counter(stats["protocols"])

    destination_port = (
        port_counts.most_common(1)[0][0]
        if port_counts
        else 443
    )

    protocol = (
        protocol_counts.most_common(1)[0][0]
        if protocol_counts
        else 6
    )

    observation = {
        "duration_seconds": round(duration, 2),
        "packets": stats["packets"],
        "bytes_transferred": stats["bytes_transferred"],
        "source_bytes": stats["source_bytes"],
        "destination_bytes": stats["destination_bytes"],
        "destination_port": destination_port,
        "protocol": protocol,
        "unique_destination_ports": len(
            set(stats["destination_ports"])
        ),
        "failed_connections": stats["failed_connections"]
    }

    return observation


# ==========================================
# BACKEND AI ANALYSIS
# ==========================================

def analyze_observation(session, observation):

    try:

        response = session.post(
            f"{BACKEND_URL}/ai/analyze",
            json=observation,
            timeout=REQUEST_TIMEOUT
        )

        response.raise_for_status()

        return response.json()

    except requests.RequestException as error:

        print("\nBackend communication error:", error)

        if error.response is not None:

            print(
                "Backend response:",
                error.response.text
            )

        return None


# ==========================================
# DISPLAY AI RESULTS
# ==========================================

def display_analysis(result):

    analysis = result.get("analysis", {})

    print("\nAI ANALYSIS")

    print("Anomaly:", analysis.get("is_anomaly"))

    print("Prediction:", analysis.get("prediction"))

    print("Severity:", analysis.get("severity"))

    print("Anomaly score:", analysis.get("anomaly_score"))

    print("Model:", analysis.get("model"))

    print("Message:", result.get("message"))

    # Case 1: A new anomaly was saved.
    if result.get("event"):

        event = result["event"]

        print("\nDATABASE EVENT SAVED")

        print("Event ID:", event.get("id"))

        print("Event type:", event.get("event_type"))

        print("Severity:", event.get("severity"))

        print("Status:", event.get("status"))

    # Case 2: Anomaly detected but duplicate suppressed.
    elif result.get("duplicate_suppressed"):

        existing_event = result.get(
            "existing_event", {}
        )

        print("\nDUPLICATE ALERT SUPPRESSED")

        print(
            "Existing Event ID:",
            existing_event.get("id")
        )

        print(
            "Cooldown:",
            result.get("cooldown_minutes"),
            "minutes"
        )

        print(
            "No additional database event was created."
        )

    # Case 3: An anomaly was detected but not saved.
    elif analysis.get("is_anomaly"):

        print(
            "\nAnomaly detected, but no new event was saved."
        )

    # Case 4: Normal network observation.
    elif result.get("success"):

        print(
            "\nNo anomaly detected. No security event created."
        )


# ==========================================
# MAIN MONITORING PROCESS
# ==========================================

def main():

    print("=" * 55)

    print("CYBERGUARD AUTOMATIC NETWORK MONITOR")

    print("=" * 55)

    print("Interface:", INTERFACE)

    print("Local IP:", LOCAL_IPV4)

    print("Capture window:", CAPTURE_WINDOW, "seconds")

    print("Backend:", BACKEND_URL)

    print("\nPress CTRL+C to stop monitoring.")

    session = authenticate()

    while True:

        observation = create_observation()

        if observation is None:

            continue

        print("\nNETWORK OBSERVATION")

        for key, value in observation.items():

            print(f"{key}: {value}")

        print(
            "\nSubmitting observation to CyberGuard backend..."
        )

        result = analyze_observation(
            session,
            observation
        )

        if result:

            display_analysis(result)

        print("\n" + "=" * 55)


# ==========================================
# APPLICATION ENTRY POINT
# ==========================================

if __name__ == "__main__":

    try:

        main()

    except KeyboardInterrupt:

        print("\nCyberGuard network monitoring stopped.")

    except Exception as error:

        print("\nCYBERGUARD ERROR:", error)