// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

/// @title GeoRegistry
/// @notice Minimal decentralized registry that stores attested GPS points on-chain.
///         Intended for local experimentation inspired by the GEODNET proof-of-location flow.
contract GeoRegistry {
    struct Device {
        address owner;
        bytes32 metadataHash; // Off-chain description (IPFS hash, JSON hash, etc.)
        bool active;
        uint64 registeredAt;
    }

    struct LocationProof {
        int64 latitudeMicro; // latitude * 1e6 (micro-degrees) to avoid floating numbers
        int64 longitudeMicro; // longitude * 1e6 (micro-degrees)
        int32 altitudeCentimeters;
        uint32 horizontalAccuracyMillimeters;
        uint64 timestamp;
        bytes32 proofRef; // optional off-chain reference (IPFS, hash of raw NMEA, etc.)
    }

    mapping(bytes32 => Device) private devices;
    mapping(bytes32 => LocationProof) private latestProof;

    event DeviceRegistered(bytes32 indexed deviceId, address indexed owner, bytes32 metadataHash);
    event DeviceMetadataUpdated(bytes32 indexed deviceId, bytes32 metadataHash);
    event DeviceStatusUpdated(bytes32 indexed deviceId, bool active);
    event LocationSubmitted(
        bytes32 indexed deviceId,
        int64 latitudeMicro,
        int64 longitudeMicro,
        int32 altitudeCentimeters,
        uint32 horizontalAccuracyMillimeters,
        uint64 timestamp,
        bytes32 proofRef,
        address indexed reporter
    );

    error DeviceExists(bytes32 deviceId);
    error UnknownDevice(bytes32 deviceId);
    error InactiveDevice(bytes32 deviceId);
    error NotDeviceOwner(address caller);
    error InvalidTimestamp();

    modifier onlyDeviceOwner(bytes32 deviceId) {
        Device memory deviceInfo = devices[deviceId];
        if (deviceInfo.owner == address(0)) revert UnknownDevice(deviceId);
        if (deviceInfo.owner != msg.sender) revert NotDeviceOwner(msg.sender);
        _;
    }

    /// @notice Registers a new device that will push location data.
    /// @param deviceId Unique identifier derived off-chain (e.g., keccak256(hardware serial)).
    /// @param metadataHash Optional metadata pointer.
    function registerDevice(bytes32 deviceId, bytes32 metadataHash) external {
        if (devices[deviceId].owner != address(0)) revert DeviceExists(deviceId);

        devices[deviceId] = Device({
            owner: msg.sender,
            metadataHash: metadataHash,
            active: true,
            registeredAt: uint64(block.timestamp)
        });

        emit DeviceRegistered(deviceId, msg.sender, metadataHash);
    }

    /// @notice Updates metadata for an existing device.
    function updateMetadata(bytes32 deviceId, bytes32 metadataHash) external onlyDeviceOwner(deviceId) {
        devices[deviceId].metadataHash = metadataHash;
        emit DeviceMetadataUpdated(deviceId, metadataHash);
    }

    /// @notice Enables or disables a device without removing historical data.
    function setDeviceStatus(bytes32 deviceId, bool active) external onlyDeviceOwner(deviceId) {
        devices[deviceId].active = active;
        emit DeviceStatusUpdated(deviceId, active);
    }

    /// @notice Stores the most recent location proof for a given device.
    function submitLocation(bytes32 deviceId, LocationProof calldata proof) external onlyDeviceOwner(deviceId) {
        if (!devices[deviceId].active) revert InactiveDevice(deviceId);
        if (proof.timestamp == 0) revert InvalidTimestamp();

        LocationProof memory current = latestProof[deviceId];
        if (current.timestamp > 0 && proof.timestamp <= current.timestamp) {
            revert InvalidTimestamp();
        }

        latestProof[deviceId] = proof;

        emit LocationSubmitted(
            deviceId,
            proof.latitudeMicro,
            proof.longitudeMicro,
            proof.altitudeCentimeters,
            proof.horizontalAccuracyMillimeters,
            proof.timestamp,
            proof.proofRef,
            msg.sender
        );
    }

    function getDevice(bytes32 deviceId) external view returns (Device memory) {
        Device memory deviceInfo = devices[deviceId];
        if (deviceInfo.owner == address(0)) revert UnknownDevice(deviceId);
        return deviceInfo;
    }

    function getLatestProof(bytes32 deviceId) external view returns (LocationProof memory) {
        if (devices[deviceId].owner == address(0)) revert UnknownDevice(deviceId);
        return latestProof[deviceId];
    }
}

