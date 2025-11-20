import { ethers } from "ethers";
import { geoRegistryAbi } from "../abi/geoRegistry";

export const DEFAULT_RPC_URL = "http://127.0.0.1:8545";
export const DEFAULT_WS_URL = "ws://127.0.0.1:8545";

export const formatMicroDegrees = (value?: bigint | number) =>
  typeof value === "undefined" ? undefined : Number(value) / 1_000_000;

export const formatCentimeters = (value?: bigint | number) =>
  typeof value === "undefined" ? undefined : Number(value) / 100;

export const formatMillimeters = (value?: bigint | number) =>
  typeof value === "undefined" ? undefined : Number(value) / 1000;

export const secondsToDate = (value?: bigint | number) =>
  value ? new Date(Number(value) * 1000) : undefined;

export function toDeviceId(label: string) {
  return ethers.keccak256(ethers.toUtf8Bytes(label.trim()));
}

export function createJsonRpcContract(rpcUrl: string, registryAddress: string) {
  const provider = new ethers.JsonRpcProvider(rpcUrl);
  return new ethers.Contract(registryAddress, geoRegistryAbi, provider);
}

export function createWsContract(wsUrl: string, registryAddress: string) {
  const provider = new ethers.WebSocketProvider(wsUrl);
  return {
    provider,
    contract: new ethers.Contract(registryAddress, geoRegistryAbi, provider)
  };
}

