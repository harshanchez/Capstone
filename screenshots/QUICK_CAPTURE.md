# Quick Screenshot Capture Commands

Use these commands in sequence to capture all required screenshots.

## Setup (One-time)

1. **Start Hardhat Node** (Terminal 1):
   ```bash
   npx hardhat node
   ```
   Keep this running!

2. **Deploy Contract** (Terminal 2):
   ```bash
   npx hardhat run scripts/deploy.ts --network localhost
   ```
   Copy the contract address (e.g., `0x5FbDB2315678afecb367f032d93F642f64180aa3`)

## Screenshot 1: Contract Deployment
- **Command**: Already done above
- **Capture**: Terminal 2 showing deployment address
- **Save as**: `01-contract-deployment.png`

## Screenshot 2: Device Registration
- **Command** (Terminal 2):
   ```bash
   node -e "const { ethers } = require('ethers'); const abi = require('./artifacts/contracts/GeoRegistry.sol/GeoRegistry.json').abi; const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545'); const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider); const registry = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', abi, wallet); (async () => { const label='rover-alpha'; const metadataHash=ethers.keccak256(ethers.toUtf8Bytes('rooftop-station')); const deviceId=ethers.keccak256(ethers.toUtf8Bytes(label)); const tx=await registry.registerDevice(deviceId, metadataHash); await tx.wait(); console.log('registered', label); })().catch(console.error);"
   ```
- **Capture**: Terminal output showing "registered rover-alpha"
- **Save as**: `02-device-registration.png`

## Screenshot 3: Location Submission
- **Command** (Terminal 2):
   ```bash
   node -e "const { ethers } = require('ethers'); const abi = require('./artifacts/contracts/GeoRegistry.sol/GeoRegistry.json').abi; const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545'); const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider); const registry = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', abi, wallet); (async () => { const label='rover-alpha'; const deviceId=ethers.keccak256(ethers.toUtf8Bytes(label)); const proof={ latitudeMicro: Math.round(28.6139*1e6), longitudeMicro: Math.round(77.2090*1e6), altitudeCentimeters: Math.round(230.2*100), horizontalAccuracyMillimeters: Math.round(1.5*1000), timestamp: Math.floor(Date.now()/1000), proofRef: ethers.keccak256(ethers.toUtf8Bytes('alpha-fix-1')) }; const tx=await registry.submitLocation(deviceId, proof); await tx.wait(); console.log('pushed location for', label); })().catch(console.error);"
   ```
- **Capture**: Terminal output showing "pushed location for rover-alpha"
- **Save as**: `03-location-submission.png`

## Screenshot 4: Test Results
- **Command** (Terminal 3 - new terminal):
   ```bash
   npx hardhat test
   ```
- **Capture**: Full terminal showing all 6 passing tests
- **Save as**: `04-test-results.png`

## Screenshot 5: Dashboard Initial
- **Steps**:
   1. Terminal 4: `cd ui && npm run dev`
   2. Open browser: `http://localhost:5173`
   3. Capture: Dashboard with empty device list
- **Save as**: `05-dashboard-initial.png`

## Screenshot 6: Dashboard with Device
- **Steps**:
   1. Ensure device is registered (from Screenshot 2)
   2. Ensure location is submitted (from Screenshot 3)
   3. In dashboard: Configure RPC/WS URLs and contract address
   4. Add "rover-alpha" to watchlist
   5. Capture: Dashboard showing device data
- **Save as**: `06-dashboard-device-monitoring.png`

## Screenshot 7: Multi-Device Dashboard
- **Steps**:
   1. Register second device (rover-beta):
      ```bash
      node -e "const { ethers } = require('ethers'); const abi = require('./artifacts/contracts/GeoRegistry.sol/GeoRegistry.json').abi; const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545'); const wallet = new ethers.Wallet('0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d', provider); const registry = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', abi, wallet); (async () => { const label='rover-beta'; const metadataHash=ethers.keccak256(ethers.toUtf8Bytes('mobile-mapper')); const deviceId=ethers.keccak256(ethers.toUtf8Bytes(label)); const tx=await registry.registerDevice(deviceId, metadataHash); await tx.wait(); console.log('registered', label); })().catch(console.error);"
      ```
   2. Submit location for rover-beta
   3. In dashboard: Add both "rover-alpha" and "rover-beta"
   4. Capture: Dashboard showing both devices
- **Save as**: `07-dashboard-multi-device.png`

## Screenshot 8: Device Simulator
- **Command** (Terminal 2):
   ```bash
   npx ts-node device-simulator/src/index.ts --config device-simulator/config/devices.local.json
   ```
- **Capture**: Terminal showing waypoint submissions
- **Save as**: `08-device-simulator.png`

## Tips

- Use **Windows + Shift + S** for quick screenshots on Windows
- Capture full terminal windows for better context
- Ensure text is readable before saving
- Use consistent naming: `01-`, `02-`, etc.

