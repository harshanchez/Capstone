# Screenshot Capture Guide

This guide provides step-by-step instructions for capturing all necessary screenshots for the project report.

## Screenshots Directory Structure

Create a `screenshots/` folder in your project root to store all images.

## Required Screenshots

### 1. Smart Contract Deployment Output

**What to capture:** Terminal output showing contract deployment

**Steps:**
1. Open a terminal in the project root
2. Start Hardhat node: `npx hardhat node` (keep running in background)
3. Open a new terminal
4. Run: `npx hardhat run scripts/deploy.ts --network localhost`
5. Capture the terminal showing the deployment address

**File name:** `01-contract-deployment.png`

---

### 2. Device Registration Transaction

**What to capture:** Terminal showing device registration

**Steps:**
1. Ensure Hardhat node is running
2. Deploy contract (note the address)
3. Run device registration:
   ```bash
   node -e "const { ethers } = require('ethers'); const abi = require('./artifacts/contracts/GeoRegistry.sol/GeoRegistry.json').abi; const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545'); const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider); const registry = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', abi, wallet); (async () => { const label='rover-alpha'; const metadataHash=ethers.keccak256(ethers.toUtf8Bytes('rooftop-station')); const deviceId=ethers.keccak256(ethers.toUtf8Bytes(label)); const tx=await registry.registerDevice(deviceId, metadataHash); await tx.wait(); console.log('registered', label); })().catch(console.error);"
   ```
4. Capture the terminal output

**File name:** `02-device-registration.png`

---

### 3. Location Submission Transaction

**What to capture:** Terminal showing location proof submission

**Steps:**
1. After registering a device, submit a location:
   ```bash
   node -e "const { ethers } = require('ethers'); const abi = require('./artifacts/contracts/GeoRegistry.sol/GeoRegistry.json').abi; const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545'); const wallet = new ethers.Wallet('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80', provider); const registry = new ethers.Contract('0x5FbDB2315678afecb367f032d93F642f64180aa3', abi, wallet); (async () => { const label='rover-alpha'; const deviceId=ethers.keccak256(ethers.toUtf8Bytes(label)); const proof={ latitudeMicro: Math.round(28.6139*1e6), longitudeMicro: Math.round(77.2090*1e6), altitudeCentimeters: Math.round(230.2*100), horizontalAccuracyMillimeters: Math.round(1.5*1000), timestamp: Math.floor(Date.now()/1000), proofRef: ethers.keccak256(ethers.toUtf8Bytes('alpha-fix-1')) }; const tx=await registry.submitLocation(deviceId, proof); await tx.wait(); console.log('pushed location for', label); })().catch(console.error);"
   ```
2. Capture the terminal output

**File name:** `03-location-submission.png`

---

### 4. Test Execution Results

**What to capture:** Test suite output showing all passing tests

**Steps:**
1. Open terminal in project root
2. Run: `npx hardhat test`
3. Wait for all tests to complete
4. Capture the full terminal output showing all 6 passing tests

**File name:** `04-test-results.png`

---

### 5. Web Dashboard - Initial State

**What to capture:** Dashboard with configuration panel

**Steps:**
1. Start Hardhat node
2. Deploy contract (note address)
3. Open terminal in `ui/` directory
4. Run: `npm run dev`
5. Open browser to `http://localhost:5173`
6. Capture the dashboard showing:
   - Configuration inputs (RPC URL, WebSocket URL, Contract Address)
   - Empty device list
   - Connection status

**File name:** `05-dashboard-initial.png`

---

### 6. Web Dashboard - Device Monitoring

**What to capture:** Dashboard showing registered devices with location data

**Steps:**
1. Ensure Hardhat node is running with deployed contract
2. Register at least one device (rover-alpha)
3. Submit a location proof for that device
4. Open dashboard in browser
5. Configure connection settings
6. Add device label "rover-alpha" to watchlist
7. Capture the dashboard showing:
   - Device information (owner, status)
   - Latest location coordinates
   - Timestamp and accuracy data
   - Active status indicator

**File name:** `06-dashboard-device-monitoring.png`

---

### 7. Multi-Device Monitoring View

**What to capture:** Dashboard showing multiple devices simultaneously

**Steps:**
1. Register two devices (rover-alpha and rover-beta)
2. Submit location proofs for both devices
3. In dashboard, add both device labels to watchlist
4. Capture the dashboard showing:
   - Both devices in the list
   - Each device's location data
   - Real-time status for both

**File name:** `07-dashboard-multi-device.png`

---

### 8. Device Simulator Execution

**What to capture:** Terminal showing simulator running with multiple waypoints

**Steps:**
1. Ensure Hardhat node is running
2. Deploy contract
3. Update `device-simulator/config/devices.local.json` with contract address
4. Run: `npx ts-node device-simulator/src/index.ts --config device-simulator/config/devices.local.json`
5. Capture the terminal showing:
   - Device registration messages
   - Waypoint submission transactions
   - Transaction hashes
   - "Simulation complete" message

**File name:** `08-device-simulator.png`

---

### 9. Smart Contract Code (Optional but Recommended)

**What to capture:** IDE showing the GeoRegistry.sol contract

**Steps:**
1. Open `contracts/GeoRegistry.sol` in your code editor
2. Capture a clean view showing:
   - Contract structure
   - Key functions
   - Data structures

**File name:** `09-smart-contract-code.png`

---

### 10. Project Structure (Optional)

**What to capture:** File explorer showing project directory structure

**Steps:**
1. Open file explorer in project root
2. Expand key directories:
   - contracts/
   - scripts/
   - test/
   - device-simulator/
   - ui/
3. Capture the directory tree

**File name:** `10-project-structure.png`

---

## Screenshot Tools

### Windows:
- **Snipping Tool**: Built-in, press `Win + Shift + S`
- **Print Screen**: `PrtScn` key, then paste in image editor
- **Windows + Shift + S**: Quick screenshot tool

### Mac:
- **Command + Shift + 4**: Select area to capture
- **Command + Shift + 3**: Full screen capture

### Linux:
- **GNOME Screenshot**: `gnome-screenshot` command
- **Flameshot**: `flameshot gui` (if installed)

### Browser Extensions:
- **Full Page Screen Capture** (Chrome/Firefox)
- Useful for capturing full dashboard views

---

## Tips for Better Screenshots

1. **Clean Terminal**: Clear terminal before capturing (`clear` command)
2. **Full Screen**: Maximize terminal/application windows
3. **High Resolution**: Use high DPI settings if available
4. **Consistent Naming**: Use the suggested file names
5. **Annotations**: You can add text annotations later if needed
6. **Crop Unnecessary Areas**: Focus on relevant content

---

## Adding Screenshots to Report

After capturing screenshots:

1. Place all images in `screenshots/` folder
2. Update `Project_Report.md` section 10.4 with image references:

```markdown
### 10.4 Screenshots

**Figure 1: Smart Contract Deployment**
![Contract Deployment](screenshots/01-contract-deployment.png)

**Figure 2: Device Registration**
![Device Registration](screenshots/02-device-registration.png)

**Figure 3: Location Submission**
![Location Submission](screenshots/03-location-submission.png)

**Figure 4: Test Execution Results**
![Test Results](screenshots/04-test-results.png)

**Figure 5: Web Dashboard - Initial State**
![Dashboard Initial](screenshots/05-dashboard-initial.png)

**Figure 6: Web Dashboard - Device Monitoring**
![Dashboard Monitoring](screenshots/06-dashboard-device-monitoring.png)

**Figure 7: Multi-Device Monitoring**
![Multi-Device View](screenshots/07-dashboard-multi-device.png)

**Figure 8: Device Simulator Execution**
![Device Simulator](screenshots/08-device-simulator.png)
```

---

## Quick Capture Script

You can create a simple script to automate some captures:

```bash
# capture-test-results.sh
npx hardhat test > screenshots/test-output.txt
# Then manually capture the terminal
```

---

## Checklist

- [ ] Contract deployment screenshot
- [ ] Device registration screenshot
- [ ] Location submission screenshot
- [ ] Test results screenshot
- [ ] Dashboard initial state
- [ ] Dashboard with device data
- [ ] Multi-device dashboard view
- [ ] Device simulator execution
- [ ] (Optional) Smart contract code
- [ ] (Optional) Project structure

---

## Notes

- Screenshots should be in PNG format for best quality
- Keep file sizes reasonable (under 2MB each)
- Ensure text is readable in screenshots
- Use consistent window sizes for similar screenshots
- Consider using a tool like Greenshot or ShareX for better annotation capabilities

