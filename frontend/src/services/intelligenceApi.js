
const BASE_URL = "http://127.0.0.1:8000";

async function requestSquadData(endpoint, payload, signal) {
  const response = await fetch(
    `${BASE_URL}/squad/${endpoint}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : `Unable to load squad ${endpoint}`
    );
  }

  return data;
}

export function fetchSquadAnalytics(payload, signal) {
  return requestSquadData("analytics", payload, signal);
}

export function fetchTransferRecommendations(payload, signal) {
  return requestSquadData("recommendations", payload, signal);
}

export function fetchCaptaincyRecommendations(payload, signal) {
  return requestSquadData("captaincy", payload, signal);
}

export async function fetchSquadIntelligence(payload, signal) {
  const [analytics, transfers, captaincy] = await Promise.all([
    fetchSquadAnalytics(payload, signal),
    fetchTransferRecommendations(payload, signal),
    fetchCaptaincyRecommendations(payload, signal),
  ]);

  return {
    analytics,
    transfers,
    captaincy,
  };
}
