import { ethers } from "hardhat";

/**
 * Usage:
 * npx hardhat run scripts/registerDevice.ts --network localhost --label deviceA --metadata sample-meta
 */
async function main() {
  const args = process.argv.slice(2);
  const labelIndex = args.indexOf("--label");
  if (labelIndex === -1 || !args[labelIndex + 1]) {
    throw new Error("Missing --label argument");
  }
  const label = args[labelIndex + 1];

  const metadataIndex = args.indexOf("--metadata");
  const metadata = metadataIndex !== -1 && args[metadataIndex + 1] ? args[metadataIndex + 1] : "";

  const deviceId = ethers.keccak256(ethers.toUtf8Bytes(label));
  const metadataHash = metadata ? ethers.keccak256(ethers.toUtf8Bytes(metadata)) : ethers.ZeroHash;

  const registryAddressIndex = args.indexOf("--registry");
  if (registryAddressIndex === -1 || !args[registryAddressIndex + 1]) {
    throw new Error("Missing --registry argument");
  }
  const registryAddress = args[registryAddressIndex + 1];

  const registry = await ethers.getContractAt("GeoRegistry", registryAddress);
  const tx = await registry.registerDevice(deviceId, metadataHash);
  const receipt = await tx.wait();

  console.log("Device registered", {
    label,
    deviceId,
    registry: registryAddress,
    txHash: receipt?.hash
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

