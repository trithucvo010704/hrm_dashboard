import { fetchData } from '../api';
import {
  CreatePairingCodeRequest,
  PairingCodeResponse,
  WorkerDeviceResponse,
  WorkerHealth,
  WorkerPairStatus,
  WorkerProfileStatus,
} from '../types/social-campaign';

const workerBaseUrl = process.env.NEXT_PUBLIC_WORKER_URL || 'http://localhost:3000';

export class WorkerDeviceService {
  static createPairingCode(request: CreatePairingCodeRequest = {}) {
    return fetchData<PairingCodeResponse>('/api/worker-devices/pairing-codes', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static listDevices() {
    return fetchData<WorkerDeviceResponse[]>('/api/worker-devices');
  }

  static revokeDevice(id: string) {
    return fetchData<WorkerDeviceResponse>(`/api/worker-devices/${id}/revoke`, {
      method: 'POST',
    });
  }

  static async getLocalHealth() {
    const response = await fetch(`${workerBaseUrl}/health`);
    return response.json() as Promise<WorkerHealth>;
  }

  static async getLocalProfileStatus(profileKey?: string) {
    const query = profileKey ? `?profileKey=${encodeURIComponent(profileKey)}` : '';
    const response = await fetch(`${workerBaseUrl}/worker-profile-status${query}`);
    return response.json() as Promise<WorkerProfileStatus>;
  }

  static async getLocalPairStatus() {
    const response = await fetch(`${workerBaseUrl}/pair-status`);
    const body = await response.json();
    // Local worker sidecar is a Node process, so it keeps a looser response contract than Spring Boot.
    return (body.data ?? body.payload ?? body) as WorkerPairStatus;
  }

  static async pairLocalWorker(payload: { backendUrl: string; code: string; deviceName?: string }) {
    const response = await fetch(`${workerBaseUrl}/pair-worker`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const body = await response.json();
    if (!response.ok || body.status === 0) {
      throw new Error(body.message || 'Không pair được worker local.');
    }
    // Local worker sidecar is a Node process, so it keeps a looser response contract than Spring Boot.
    return (body.data ?? body.payload ?? body) as WorkerPairStatus;
  }

  static async connectLocalWorker() {
    const response = await fetch(`${workerBaseUrl}/connect-worker`, {
      method: 'POST',
    });
    const body = await response.json();
    if (!response.ok || body.status === 0) {
      throw new Error(body.message || 'Không kết nối được worker local.');
    }
    return body;
  }

  static async openLocalFacebookProfile(profileKey?: string) {
    const response = await fetch(`${workerBaseUrl}/setup-profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileKey }),
    });
    const body = await response.json();
    if (!response.ok || body.status === 0) {
      throw new Error(body.message || 'Không mở được Chrome profile.');
    }
    return body;
  }
}
