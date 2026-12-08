import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_DEMO_STATE } from '../src/data/seedData.js';
import type { DemoStoreState } from '../src/types/store.js';
import { hashPassword } from './auth.js';

export interface StaffAccount {
  uid: string;
  email: string;
  name: string;
  role: 'admin' | 'operations';
  passwordHash: string;
  active: boolean;
}

export interface ServerStoreState extends DemoStoreState {
  staffUsers: StaffAccount[];
}

const DEFAULT_DATA_PATH = process.env.VERCEL
  ? '/tmp/store.json'
  : path.resolve(import.meta.dirname, 'data', 'store.json');

function createInitialServerState(): ServerStoreState {
  const cloned = JSON.parse(JSON.stringify(INITIAL_DEMO_STATE)) as DemoStoreState;
  // Hash seed customer passwords so plaintext passwords are never persisted
  cloned.accounts = cloned.accounts.map((acc) => ({
    ...acc,
    demoPassword: acc.demoPassword.includes(':') ? acc.demoPassword : hashPassword(acc.demoPassword),
  }));
  return {
    ...cloned,
    staffUsers: [
      {
        uid: 'staff-demo-01',
        email: 'staff@thechrismassfrost.example',
        name: 'Store Operations Lead',
        role: 'admin',
        passwordHash: hashPassword('StaffDemo2026!'),
        active: true,
      },
    ],
  };
}

export function loadServerState(dataPath = DEFAULT_DATA_PATH): ServerStoreState {
  try {
    if (!fs.existsSync(dataPath)) {
      const initial = createInitialServerState();
      saveServerState(initial, dataPath);
      return initial;
    }
    const raw = fs.readFileSync(dataPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerStoreState>;
    const fallback = createInitialServerState();
    return {
      ...fallback,
      ...parsed,
      staffUsers: Array.isArray(parsed.staffUsers) && parsed.staffUsers.length > 0
        ? parsed.staffUsers
        : fallback.staffUsers,
    };
  } catch {
    return createInitialServerState();
  }
}

export function saveServerState(state: ServerStoreState, dataPath = DEFAULT_DATA_PATH): void {
  const dir = path.dirname(dataPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${dataPath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, dataPath);
}

export function resetServerState(dataPath = DEFAULT_DATA_PATH): ServerStoreState {
  const fresh = createInitialServerState();
  saveServerState(fresh, dataPath);
  return fresh;
}
