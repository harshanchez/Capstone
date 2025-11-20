import { ethers } from "hardhat";

interface CliConfig {
  registry: string;
  label: string;
  lat: number;
  lng: number;
  altitude?: number;
  accuracy?: number;
  timestamp?: number;
  proofRef?: string;
}

function parseArgs(): CliConfig {
  const args = process.argv.slice(2);
  const getArg = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : undefined;
  };

  const required = ["--registry", "--label", "--lat", "--lng"];
  for (const flag of required) {
    if (!getArg(flag)) {
      throw new Error(`Missing ${flag}`);
    }
  }

  return {
    registry: getArg("--registry")!,
    label: getArg("--label")!,
    lat: Number(getArg("--lat")),
    lng: Number(getArg("--lng")),
    altitude: getArg("--altitude") ? Number(getArg("--altitude")) : undefined,
    accuracy: getArg("--accuracy") ? Number(getArg("--accuracy")) : undefined,
    timestamp: getArg("--timestamp") ? Number(getArg("--timestamp")) : undefined,
    proofRef: getArg("--proof") ?? undefined
  };
}

async function main() {
  const config = parseArgs();
  const registry = await ethers.getContractAt("GeoRegistry", config.registry);

  const deviceId = ethers.keccak256(ethers.toUtf8Bytes(config.label));

  const proof = {
    latitudeMicro: Math.round(config.lat * 1_000_000),
    longitudeMicro: Math.round(config.lng * 1_000_000),
    altitudeCentimeters: Math.round((config.altitude ?? 0) * 100),
    horizontalAccuracyMillimeters: Math.round((config.accuracy ?? 5) * 1000),
    timestamp: config.timestamp ?? Math.floor(Date.now() / 1000),
    proofRef: config.proofRef ? ethers.keccak256(ethers.toUtf8Bytes(config.proofRef)) : ethers.ZeroHash
  };

  const tx = await registry.submitLocation(deviceId, proof);
  const receipt = await tx.wait();

  console.log("Location submitted", {
    deviceId,
    proof,
    txHash: receipt?.hash
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

