import { expect } from "chai";
import { ethers } from "hardhat";

describe("GeoRegistry", () => {
  const deviceId = ethers.keccak256(ethers.toUtf8Bytes("device-a"));

  async function deployFixture() {
    const [owner, other] = await ethers.getSigners();
    const GeoRegistry = await ethers.getContractFactory("GeoRegistry");
    const registry = await GeoRegistry.deploy();
    await registry.waitForDeployment();
    return { registry, owner, other };
  }

  it("registers a device and stores metadata", async () => {
    const { registry, owner } = await deployFixture();
    const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("meta"));

    await expect(registry.connect(owner).registerDevice(deviceId, metadataHash))
      .to.emit(registry, "DeviceRegistered")
      .withArgs(deviceId, owner.address, metadataHash);

    const device = await registry.getDevice(deviceId);
    expect(device.owner).to.equal(owner.address);
    expect(device.metadataHash).to.equal(metadataHash);
    expect(device.active).to.equal(true);
  });

  it("prevents double registration", async () => {
    const { registry, owner } = await deployFixture();
    await registry.registerDevice(deviceId, ethers.ZeroHash);
    await expect(registry.registerDevice(deviceId, ethers.ZeroHash)).to.be.revertedWithCustomError(
      registry,
      "DeviceExists"
    );
  });

  it("lets the owner update metadata and status", async () => {
    const { registry, owner } = await deployFixture();
    await registry.registerDevice(deviceId, ethers.ZeroHash);

    const newMetadata = ethers.keccak256(ethers.toUtf8Bytes("updated"));
    await expect(registry.updateMetadata(deviceId, newMetadata))
      .to.emit(registry, "DeviceMetadataUpdated")
      .withArgs(deviceId, newMetadata);

    await expect(registry.setDeviceStatus(deviceId, false))
      .to.emit(registry, "DeviceStatusUpdated")
      .withArgs(deviceId, false);

    const device = await registry.getDevice(deviceId);
    expect(device.metadataHash).to.equal(newMetadata);
    expect(device.active).to.equal(false);
  });

  it("accepts a new location proof when timestamps increase", async () => {
    const { registry, owner } = await deployFixture();
    await registry.registerDevice(deviceId, ethers.ZeroHash);

    const proof = {
      latitudeMicro: 123456789,
      longitudeMicro: -987654321,
      altitudeCentimeters: 1200,
      horizontalAccuracyMillimeters: 3500,
      timestamp: 1_700_000_000,
      proofRef: ethers.keccak256(ethers.toUtf8Bytes("proof-1"))
    };

    await expect(registry.submitLocation(deviceId, proof))
      .to.emit(registry, "LocationSubmitted")
      .withArgs(
        deviceId,
        proof.latitudeMicro,
        proof.longitudeMicro,
        proof.altitudeCentimeters,
        proof.horizontalAccuracyMillimeters,
        proof.timestamp,
        proof.proofRef,
        owner.address
      );

    const latest = await registry.getLatestProof(deviceId);
    expect(latest.latitudeMicro).to.equal(proof.latitudeMicro);
  });

  it("rejects stale timestamps", async () => {
    const { registry } = await deployFixture();
    await registry.registerDevice(deviceId, ethers.ZeroHash);

    const base = {
      latitudeMicro: 1,
      longitudeMicro: 1,
      altitudeCentimeters: 0,
      horizontalAccuracyMillimeters: 100,
      timestamp: 1000,
      proofRef: ethers.ZeroHash
    };

    await registry.submitLocation(deviceId, base);

    const stale = { ...base, timestamp: 999 };
    await expect(registry.submitLocation(deviceId, stale)).to.be.revertedWithCustomError(
      registry,
      "InvalidTimestamp"
    );
  });

  it("blocks non owners from pushing data", async () => {
    const { registry, other } = await deployFixture();
    await registry.registerDevice(deviceId, ethers.ZeroHash);

    const proof = {
      latitudeMicro: 0,
      longitudeMicro: 0,
      altitudeCentimeters: 0,
      horizontalAccuracyMillimeters: 0,
      timestamp: 1,
      proofRef: ethers.ZeroHash
    };

    await expect(registry.connect(other).submitLocation(deviceId, proof)).to.be.revertedWithCustomError(
      registry,
      "NotDeviceOwner"
    );
  });
});

