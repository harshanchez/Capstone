export const geoRegistryAbi = [
  { "inputs": [{ "internalType": "bytes32", "name": "deviceId", "type": "bytes32" }], "name": "DeviceExists", "type": "error" },
  { "inputs": [{ "internalType": "bytes32", "name": "deviceId", "type": "bytes32" }], "name": "InactiveDevice", "type": "error" },
  { "inputs": [], "name": "InvalidTimestamp", "type": "error" },
  { "inputs": [{ "internalType": "address", "name": "caller", "type": "address" }], "name": "NotDeviceOwner", "type": "error" },
  { "inputs": [{ "internalType": "bytes32", "name": "deviceId", "type": "bytes32" }], "name": "UnknownDevice", "type": "error" },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "indexed": false, "internalType": "bytes32", "name": "metadataHash", "type": "bytes32" }
    ],
    "name": "DeviceMetadataUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "owner", "type": "address" },
      { "indexed": false, "internalType": "bytes32", "name": "metadataHash", "type": "bytes32" }
    ],
    "name": "DeviceRegistered",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "indexed": false, "internalType": "bool", "name": "active", "type": "bool" }
    ],
    "name": "DeviceStatusUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "indexed": false, "internalType": "int64", "name": "latitudeMicro", "type": "int64" },
      { "indexed": false, "internalType": "int64", "name": "longitudeMicro", "type": "int64" },
      { "indexed": false, "internalType": "int32", "name": "altitudeCentimeters", "type": "int32" },
      { "indexed": false, "internalType": "uint32", "name": "horizontalAccuracyMillimeters", "type": "uint32" },
      { "indexed": false, "internalType": "uint64", "name": "timestamp", "type": "uint64" },
      { "indexed": false, "internalType": "bytes32", "name": "proofRef", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "reporter", "type": "address" }
    ],
    "name": "LocationSubmitted",
    "type": "event"
  },
  {
    "inputs": [{ "internalType": "bytes32", "name": "deviceId", "type": "bytes32" }],
    "name": "getDevice",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "owner", "type": "address" },
          { "internalType": "bytes32", "name": "metadataHash", "type": "bytes32" },
          { "internalType": "bool", "name": "active", "type": "bool" },
          { "internalType": "uint64", "name": "registeredAt", "type": "uint64" }
        ],
        "internalType": "struct GeoRegistry.Device",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "bytes32", "name": "deviceId", "type": "bytes32" }],
    "name": "getLatestProof",
    "outputs": [
      {
        "components": [
          { "internalType": "int64", "name": "latitudeMicro", "type": "int64" },
          { "internalType": "int64", "name": "longitudeMicro", "type": "int64" },
          { "internalType": "int32", "name": "altitudeCentimeters", "type": "int32" },
          { "internalType": "uint32", "name": "horizontalAccuracyMillimeters", "type": "uint32" },
          { "internalType": "uint64", "name": "timestamp", "type": "uint64" },
          { "internalType": "bytes32", "name": "proofRef", "type": "bytes32" }
        ],
        "internalType": "struct GeoRegistry.LocationProof",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "internalType": "bytes32", "name": "metadataHash", "type": "bytes32" }
    ],
    "name": "registerDevice",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "internalType": "bool", "name": "active", "type": "bool" }
    ],
    "name": "setDeviceStatus",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      {
        "components": [
          { "internalType": "int64", "name": "latitudeMicro", "type": "int64" },
          { "internalType": "int64", "name": "longitudeMicro", "type": "int64" },
          { "internalType": "int32", "name": "altitudeCentimeters", "type": "int32" },
          { "internalType": "uint32", "name": "horizontalAccuracyMillimeters", "type": "uint32" },
          { "internalType": "uint64", "name": "timestamp", "type": "uint64" },
          { "internalType": "bytes32", "name": "proofRef", "type": "bytes32" }
        ],
        "internalType": "struct GeoRegistry.LocationProof",
        "name": "proof",
        "type": "tuple"
      }
    ],
    "name": "submitLocation",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "deviceId", "type": "bytes32" },
      { "internalType": "bytes32", "name": "metadataHash", "type": "bytes32" }
    ],
    "name": "updateMetadata",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

export type GeoRegistryAbi = typeof geoRegistryAbi;

