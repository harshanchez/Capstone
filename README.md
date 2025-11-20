## Local Decentralized Geo-Positioning Prototype

This repo contains a lightweight proof-of-location workflow inspired by the GEODNET paper. It runs entirely on a local Hardhat network and scales to two or three nearby devices so you can validate flows without public-chain costs.

### Architecture Snapshot
- `contracts/GeoRegistry.sol` — on-chain registry that tracks authorized devices and the latest GPS fix per device. Coordinates are stored as integers (micro-degrees + centimeters) to avoid floating point issues.
- `scripts/*.ts` — deployment + manual interaction helpers.
- `device-simulator/` — configurable CLI that pretends to be multiple field devices by replaying waypoints.
- `test/GeoRegistry.ts` — Hardhat tests that validate the main invariants (ownership, timestamp monotonicity, etc.).

### Prerequisites
- Node.js >= 18
- pnpm/npm (examples use `npx`)

### Install
```bash
npm install
```

### 1. Boot a local Hardhat network
```bash
npx hardhat node
```

Keep this terminal open; it exposes JSON-RPC on `127.0.0.1:8545`.

### 2. Deploy the registry
Open a new terminal in the project root:
```bash
npx hardhat run scripts/deploy.ts --network localhost
```
Copy the contract address that gets printed (e.g. `0x1234...`).

### 3. Register two or more devices
For each physical device (or simulated one), pick a stable label. The label is hashed into a deterministic `deviceId`.
```bash
npx hardhat run scripts/registerDevice.ts --network localhost \
  --registry 0xYourRegistryAddress \
  --label rover-alpha \
  --metadata rooftop-station
```
Repeat with another label for device #2, etc.

### 4. Push a location fix manually
```bash
npx hardhat run scripts/pushLocation.ts --network localhost \
  --registry 0xYourRegistryAddress \
  --label rover-alpha \
  --lat 28.6139 \
  --lng 77.2090 \
  --altitude 230.2 \
  --accuracy 1.5
```

### 5. Simulate multiple devices automatically
1. Copy the sample config:
   ```bash
   cp device-simulator/config/devices.example.json device-simulator/config/devices.local.json
   ```
2. Edit `registryAddress`, `rpcUrl`, and (optionally) waypoints / metadata.
3. Run the simulator (after compiling once so artifacts exist):
   ```bash
   npx hardhat compile
   npx ts-node device-simulator/src/index.ts --config device-simulator/config/devices.local.json
   ```
The script will register missing devices and replay each waypoint with the spacing defined by `intervalSeconds`. Perfect for demonstrating two to three concurrent reporters on a LAN.

### 6. Launch the web dashboard
The React UI inside `ui/` provides a live view for device metadata and `LocationSubmitted` events.

```bash
cd ui
npm install        # first time only
npm run dev        # or npm run build for a static export
```

Open the printed Vite URL (default `http://localhost:5173`) and supply:
- JSON-RPC URL: `http://127.0.0.1:8545`
- WebSocket URL: `ws://127.0.0.1:8545`
- GeoRegistry address: contract from step 2

Add device labels (e.g., `rover-alpha`) to the watch list to fetch on-chain state and subscribe to new events in real time.

### Testing
```bash
npx hardhat test
```

### Extending Toward GEODNET Goals
- Attach trusted hardware IDs or TEE attestations to the `metadataHash`.
- Replace the simple owner check with signature verification or staking + slashing.
- Emit additional events for downstream indexing (The Graph, substreams, etc.).
- Connect the simulator to actual GPS receivers via serial/NTRIP and forward data through the same interface.

This scaffold keeps the moving parts small but mirrors the on-chain/off-chain split described in the GEODNET paper so you can iterate quickly before tackling the full decentralized validator network.

