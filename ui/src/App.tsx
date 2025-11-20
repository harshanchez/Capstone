import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import "./App.css";
import {
  DEFAULT_RPC_URL,
  DEFAULT_WS_URL,
  createWsContract,
  formatCentimeters,
  formatMicroDegrees,
  formatMillimeters,
  secondsToDate,
  toDeviceId
} from "./lib/geoRegistry";
import { geoRegistryAbi } from "./abi/geoRegistry";

const DEFAULT_REGISTRY = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

type DeviceSnapshot = {
  label: string;
  deviceId: string;
  status: "idle" | "loading" | "ready" | "error" | "disconnected";
  error?: string;
  device?: {
    owner: string;
    metadataHash: string;
    active: boolean;
    registeredAt: number;
  };
  proof?: {
    latitudeMicro: bigint;
    longitudeMicro: bigint;
    altitudeCentimeters: number;
    horizontalAccuracyMillimeters: number;
    timestamp: bigint;
    proofRef: string;
    reporter?: string;
  } | null;
};

type DeviceWatch = {
  label: string;
  deviceId: string;
};

function App() {
  const [rpcUrl, setRpcUrl] = useState(DEFAULT_RPC_URL);
  const [wsUrl, setWsUrl] = useState(DEFAULT_WS_URL);
  const [registryAddress, setRegistryAddress] = useState(DEFAULT_REGISTRY);

  const [connectionState, setConnectionState] = useState<"idle" | "connecting" | "ready" | "error">("idle");
  const [connectionError, setConnectionError] = useState<string>();
  const [baseContract, setBaseContract] = useState<ethers.Contract>();

  const [labelInput, setLabelInput] = useState("");
  const [watchers, setWatchers] = useState<DeviceWatch[]>(() => [
    { label: "rover-alpha", deviceId: toDeviceId("rover-alpha") },
    { label: "rover-beta", deviceId: toDeviceId("rover-beta") }
  ]);

  const watchMap = useMemo(() => new Map(watchers.map((watch) => [watch.deviceId, watch])), [watchers]);

  const [snapshots, setSnapshots] = useState<Record<string, DeviceSnapshot>>({});
  const [subscriptionError, setSubscriptionError] = useState<string>();

  useEffect(() => {
    if (!registryAddress) {
      setBaseContract(undefined);
      setConnectionState("idle");
      setConnectionError(undefined);
      return;
    }
    let cancelled = false;
    setConnectionState("connecting");
    const provider = new ethers.JsonRpcProvider(rpcUrl);

    provider
      .getNetwork()
      .then(() => {
        if (cancelled) return;
        setBaseContract(new ethers.Contract(registryAddress, geoRegistryAbi, provider));
        setConnectionState("ready");
        setConnectionError(undefined);
      })
      .catch((err) => {
        if (cancelled) return;
        setBaseContract(undefined);
        setConnectionState("error");
        setConnectionError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      cancelled = true;
    };
  }, [registryAddress, rpcUrl]);

  const refreshDevice = useCallback(
    async (watch: DeviceWatch) => {
      if (!baseContract) return;
      setSnapshots((prev) => ({
        ...prev,
        [watch.deviceId]: {
          ...prev[watch.deviceId],
          label: watch.label,
          deviceId: watch.deviceId,
          status: "loading",
          error: undefined
        }
      }));

      try {
        const device = await baseContract.getDevice(watch.deviceId);
        const proof = await baseContract.getLatestProof(watch.deviceId);
        setSnapshots((prev) => ({
          ...prev,
          [watch.deviceId]: {
            label: watch.label,
            deviceId: watch.deviceId,
            status: "ready",
            device: {
              owner: device.owner,
              metadataHash: device.metadataHash,
              active: device.active,
              registeredAt: Number(device.registeredAt)
            },
            proof: {
              latitudeMicro: proof.latitudeMicro,
              longitudeMicro: proof.longitudeMicro,
              altitudeCentimeters: proof.altitudeCentimeters,
              horizontalAccuracyMillimeters: proof.horizontalAccuracyMillimeters,
              timestamp: proof.timestamp,
              proofRef: proof.proofRef
            }
          }
        }));
      } catch (err) {
        const errorMessage =
          err && typeof err === "object" && "reason" in err
            ? String((err as { reason?: string }).reason)
            : err instanceof Error
            ? err.message
            : "Unable to fetch data";

        setSnapshots((prev) => ({
          ...prev,
          [watch.deviceId]: {
            label: watch.label,
            deviceId: watch.deviceId,
            status: connectionState === "ready" ? "error" : "disconnected",
            error: errorMessage,
            device: undefined,
            proof: null
          }
        }));
      }
    },
    [baseContract, connectionState]
  );

  useEffect(() => {
    if (!baseContract || !watchers.length) return;
    watchers.forEach((watch) => {
      void refreshDevice(watch);
    });
  }, [baseContract, watchers, refreshDevice]);

  useEffect(() => {
    if (!registryAddress || !watchMap.size) return;
    let destroyed = false;
    try {
      const { provider, contract } = createWsContract(wsUrl, registryAddress);
      const handler = (
        deviceId: string,
        latitudeMicro: bigint,
        longitudeMicro: bigint,
        altitudeCentimeters: number,
        horizontalAccuracyMillimeters: number,
        timestamp: bigint,
        proofRef: string,
        reporter: string
      ) => {
        if (destroyed) return;
        const watch = watchMap.get(deviceId);
        if (!watch) return;
        setSnapshots((prev) => {
          const previous = prev[deviceId] ?? {
            label: watch.label,
            deviceId,
            status: "idle"
          };
          return {
            ...prev,
            [deviceId]: {
              ...previous,
              status: "ready",
              proof: {
                latitudeMicro,
                longitudeMicro,
                altitudeCentimeters,
                horizontalAccuracyMillimeters,
                timestamp,
                proofRef,
                reporter
              }
            }
          };
        });
      };

      contract.on("LocationSubmitted", handler);
      setSubscriptionError(undefined);

      return () => {
        destroyed = true;
        contract.off("LocationSubmitted", handler);
        provider.destroy?.();
      };
    } catch (err) {
      setSubscriptionError(err instanceof Error ? err.message : String(err));
    }
  }, [registryAddress, wsUrl, watchMap]);

  const handleAddWatch = () => {
    const label = labelInput.trim();
    if (!label) return;
    const deviceId = toDeviceId(label);
    if (watchers.some((watch) => watch.deviceId === deviceId)) {
      setLabelInput("");
      return;
    }
    setWatchers((prev) => [...prev, { label, deviceId }]);
    setLabelInput("");
  };

  const handleRemoveWatch = (deviceId: string) => {
    setWatchers((prev) => prev.filter((watch) => watch.deviceId !== deviceId));
    setSnapshots((prev) => {
      const next = { ...prev };
      delete next[deviceId];
      return next;
    });
  };

  const snapshotList = watchers.map((watch) => {
    const current = snapshots[watch.deviceId];
    return (
      current ?? {
        label: watch.label,
        deviceId: watch.deviceId,
        status: baseContract ? "idle" : "disconnected"
      }
    );
  });

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Local-only GEODNET Prototype</p>
          <h1>GeoRegistry Live Console</h1>
          <p>
            Connect to the Hardhat node, subscribe to <code>LocationSubmitted</code> events, and inspect the
            latest proof per device label. Keep the node + contracts running locally while this dashboard is open.
          </p>
        </div>
        <div className={`status-pill status-${connectionState}`}>
          {connectionState === "ready" && "Connected"}
          {connectionState === "idle" && "Idle"}
          {connectionState === "connecting" && "Connecting..."}
          {connectionState === "error" && "Connection Error"}
        </div>
      </header>

      <section className="panel">
        <h2>Connection Settings</h2>
        <div className="grid">
          <label>
            JSON-RPC URL
            <input value={rpcUrl} onChange={(event) => setRpcUrl(event.target.value)} placeholder={DEFAULT_RPC_URL} />
          </label>
          <label>
            WebSocket URL
            <input value={wsUrl} onChange={(event) => setWsUrl(event.target.value)} placeholder={DEFAULT_WS_URL} />
          </label>
          <label className="full">
            GeoRegistry Address
            <input
              value={registryAddress}
              onChange={(event) => setRegistryAddress(event.target.value)}
              placeholder={DEFAULT_REGISTRY}
            />
          </label>
        </div>
        {connectionError && <p className="error">RPC error: {connectionError}</p>}
      </section>

      <section className="panel">
        <h2>Device Watchlist</h2>
        <div className="watch-form">
          <input
            value={labelInput}
            onChange={(event) => setLabelInput(event.target.value)}
            placeholder="Enter device label (e.g., rover-alpha)"
          />
          <button type="button" onClick={handleAddWatch}>
            Track Device
          </button>
          <button type="button" onClick={() => watchers.forEach((watch) => void refreshDevice(watch))}>
            Manual Refresh
          </button>
        </div>
        {!!subscriptionError && (
          <p className="error">WebSocket listener error: {subscriptionError}. Check the WS URL/port.</p>
        )}
        <div className="chip-row">
          {watchers.map((watch) => (
            <span key={watch.deviceId} className="chip">
              {watch.label}
              <button type="button" onClick={() => handleRemoveWatch(watch.deviceId)} aria-label="Remove device">
                ×
              </button>
            </span>
          ))}
          {!watchers.length && <p className="muted">No devices being tracked yet.</p>}
        </div>
      </section>

      <section className="panel">
        <h2>Latest Proofs</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Label</th>
                <th>Device ID</th>
                <th>Owner</th>
                <th>Registered</th>
                <th>Coordinates</th>
                <th>Altitude / Accuracy</th>
                <th>Timestamp</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {snapshotList.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted">
                    Add a label to view data.
                  </td>
                </tr>
              )}
              {snapshotList.map((snapshot) => {
                const coords =
                  snapshot.proof &&
                  `${formatMicroDegrees(snapshot.proof.latitudeMicro)?.toFixed(6)}, ${formatMicroDegrees(
                    snapshot.proof.longitudeMicro
                  )?.toFixed(6)}`;

                const altitude =
                  snapshot.proof && `${formatCentimeters(snapshot.proof.altitudeCentimeters)?.toFixed(2)} m`;

                const accuracy =
                  snapshot.proof && `${formatMillimeters(snapshot.proof.horizontalAccuracyMillimeters)?.toFixed(2)} m`;

                const recordedAt = secondsToDate(snapshot.proof?.timestamp);

                return (
                  <tr key={snapshot.deviceId}>
                    <td>{snapshot.label}</td>
                    <td className="mono">{shortenHex(snapshot.deviceId)}</td>
                    <td className="mono">{snapshot.device?.owner ?? "—"}</td>
                    <td>{snapshot.device ? new Date(snapshot.device.registeredAt * 1000).toLocaleString() : "—"}</td>
                    <td>{coords ?? "—"}</td>
                    <td>
                      {altitude ?? "—"}
                      <br />
                      <span className="muted">± {accuracy ?? "—"}</span>
                    </td>
                    <td>{recordedAt ? recordedAt.toLocaleString() : "—"}</td>
                    <td>
                      <span className={`badge badge-${snapshot.status}`}>{snapshot.status}</span>
                      {snapshot.error && <p className="error tiny">{snapshot.error}</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function shortenHex(value: string, chars = 6) {
  if (!value) return "";
  return `${value.slice(0, chars + 2)}…${value.slice(-chars)}`;
}

export default App;
