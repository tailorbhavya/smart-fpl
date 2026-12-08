import requests
import sys
from pprint import pprint


BASE_URL = "http://127.0.0.1:8000"

response = requests.get(
    f"{BASE_URL}/players",
    timeout=60
)

response.raise_for_status()

players = response.json()

players.sort(
    key=lambda p: p["minutes"],
    reverse=True
)

gks = [p["id"] for p in players if p["pos"] == "GK"]
defs = [p["id"] for p in players if p["pos"] == "DEF"]
mids = [p["id"] for p in players if p["pos"] == "MID"]
fwds = [p["id"] for p in players if p["pos"] == "FWD"]

payload = {
    "startingXI": gks[:1] + defs[:4] + mids[:3] + fwds[:3],
    "bench": gks[1:2] + defs[4:5] + mids[3:5]
}

endpoint = (
    sys.argv[1]
    if len(sys.argv) > 1
    else "analytics"
)

response = requests.post(
    f"{BASE_URL}/squad/{endpoint}",
    json=payload,
    timeout=60
)

print("Status:", response.status_code)

pprint(response.json())