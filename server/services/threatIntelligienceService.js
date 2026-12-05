async function checkIPGuardian(ip) {
    const response = await axios.post(
        IPGUARDIAN_URL,
        JSON.stringify(ip),
        {
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            timeout: 60000
        }
    );

    if (!response.data || response.data.success !== true) {
        throw new Error("IPGuardian returned an unsuccessful response.");
    }

    return response.data.results;
}