import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { ethers } from "ethers";
import GeoRegistryArtifact from "../../artifacts/contracts/GeoRegistry.sol/GeoRegistry.json";

type Waypoint = {
  lat: number;
  lng: number;
  alt?: number;
  accuracy?: number;
  proof?: string;
};

type DevicePlan = {
  label: string;
  metadata?: string;
  privateKey: string;
  accuracyMeters?: number;
  intervalSeconds?: number;
  waypoints: Waypoint[];
};

type SimulatorConfig = {
  rpcUrl: string;
  registryAddress: string;
  loops?: number;
  devices: DevicePlan[];
};

const args = process.argv.slice(2);
const configFlagIndex = args.indexOf("--config");
const configPath = configFlagIndex !== -1 ? args[configFlagIndex + 1] : "device-simulator/config/devices.json";

async function loadConfig(path: string): Promise<SimulatorConfig> {
  const absolute = join(process.cwd(), path);
  const file = await readFile(absolute, "utf8");
  return JSON.parse(file) as SimulatorConfig;
}

async function ensureDevice(registry: ethers.Contract, deviceId: string, metadata?: string) {
  try {
    await registry.getDevice(deviceId);
  } catch {
    const metadataHash = metadata ? ethers.keccak256(ethers.toUtf8Bytes(metadata)) : ethers.ZeroHash;
    const tx = await registry.registerDevice(deviceId, metadataHash);
    await tx.wait();
    console.log(`Registered device ${deviceId}`);
  }
}

async function pushWaypoint(
  registry: ethers.Contract,
  deviceId: string,
  waypoint: Waypoint,
  accuracyMeters?: number
) {
  const proof = {
    latitudeMicro: Math.round(waypoint.lat * 1_000_000),
    longitudeMicro: Math.round(waypoint.lng * 1_000_000),
    altitudeCentimeters: Math.round((waypoint.alt ?? 0) * 100),
    horizontalAccuracyMillimeters: Math.round((waypoint.accuracy ?? accuracyMeters ?? 5) * 1000),
    timestamp: Math.floor(Date.now() / 1000),
    proofRef: waypoint.proof ? ethers.keccak256(ethers.toUtf8Bytes(waypoint.proof)) : ethers.ZeroHash
  };

  const tx = await registry.submitLocation(deviceId, proof);
  const receipt = await tx.wait();
  console.log(`Waypoint sent for ${deviceId} → tx ${receipt?.hash}`);
}

async function runDevice(
  provider: ethers.JsonRpcProvider,
  registryAddress: string,
  plan: DevicePlan,
  loops: number
) {
  const wallet = new ethers.Wallet(plan.privateKey, provider);
  const registry = new ethers.Contract(registryAddress, GeoRegistryArtifact.abi, wallet);

  const deviceId = ethers.keccak256(ethers.toUtf8Bytes(plan.label));
  await ensureDevice(registry, deviceId, plan.metadata);

  for (let loop = 0; loop < loops; loop += 1) {
    for (const waypoint of plan.waypoints) {
      await pushWaypoint(registry, deviceId, waypoint, plan.accuracyMeters);
      const waitSeconds = plan.intervalSeconds ?? 5;
      await delay(waitSeconds * 1000);
    }
  }
}

async function main() {
  const config = await loadConfig(configPath);
  const provider = new ethers.JsonRpcProvider(config.rpcUrl);
  const loops = config.loops ?? 1;

  for (const plan of config.devices) {
    await runDevice(provider, config.registryAddress, plan, loops);
  }

  console.log("Simulation complete");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

