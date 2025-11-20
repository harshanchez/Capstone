import { ethers } from "hardhat";

async function main() {
  const GeoRegistry = await ethers.getContractFactory("GeoRegistry");
  const registry = await GeoRegistry.deploy();
  await registry.waitForDeployment();

  console.log(`GeoRegistry deployed at: ${await registry.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

