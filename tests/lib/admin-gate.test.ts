import { describe, it, expect } from 'vitest';
import { createAdminGate, type AuthAdapter, type AuthUser } from '../../src/lib/admin/gate';

const ADMIN = { email: 'seanmac11741@gmail.com' };
const STRANGER = { email: 'someone@example.com' };

/** The in-memory auth adapter: a current user that tests change by hand. */
function memoryAuth(initial: AuthUser | null) {
  let user = initial;
  const listeners = new Set<(user: AuthUser | null) => void>();
  let loads = 0;
  const adapter: AuthAdapter = {
    onUser(listener) {
      listeners.add(listener);
      queueMicrotask(() => listener(user));
      return () => listeners.delete(listener);
    },
    async signIn() {
      setUser(ADMIN);
    },
    async signOut() {
      setUser(null);
    },
  };
  function setUser(next: AuthUser | null) {
    user = next;
    listeners.forEach((l) => l(user));
  }
  return {
    load: async () => {
      loads += 1;
      return adapter;
    },
    setUser,
    get loads() {
      return loads;
    },
  };
}

/** An idle trigger the test fires by hand. */
function manualIdle() {
  const waiting: (() => void)[] = [];
  return {
    whenIdle: (run: () => void) => void waiting.push(run),
    fire: () => waiting.splice(0).forEach((run) => run()),
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function gateWith(user: AuthUser | null) {
  const auth = memoryAuth(user);
  const idle = manualIdle();
  const visited: string[] = [];
  const gate = createAdminGate({
    loadAuth: auth.load,
    whenIdle: idle.whenIdle,
    navigate: (url) => visited.push(url),
  });
  return { gate, auth, idle, visited };
}

describe('Admin Gate: whenAdmin', () => {
  it('reports false when no one is signed in', async () => {
    const { gate, idle } = gateWith(null);
    const reports: boolean[] = [];
    gate.whenAdmin((isAdmin) => reports.push(isAdmin));
    idle.fire();
    await settle();
    expect(reports).toEqual([false]);
  });

  it('reports false for a signed-in user who is not the admin', async () => {
    const { gate, idle } = gateWith(STRANGER);
    const reports: boolean[] = [];
    gate.whenAdmin((isAdmin) => reports.push(isAdmin));
    idle.fire();
    await settle();
    expect(reports).toEqual([false]);
  });

  it('reports true for the admin', async () => {
    const { gate, idle } = gateWith(ADMIN);
    const reports: boolean[] = [];
    gate.whenAdmin((isAdmin) => reports.push(isAdmin));
    idle.fire();
    await settle();
    expect(reports).toEqual([true]);
  });

  it('reports again when sign-in changes', async () => {
    const { gate, auth, idle } = gateWith(null);
    const reports: boolean[] = [];
    gate.whenAdmin((isAdmin) => reports.push(isAdmin));
    idle.fire();
    await settle();
    auth.setUser(ADMIN);
    auth.setUser(STRANGER);
    expect(reports).toEqual([false, true, false]);
  });

  it('does not touch the auth adapter before the page is idle', async () => {
    const { gate, auth, idle } = gateWith(ADMIN);
    const reports: boolean[] = [];
    gate.whenAdmin((isAdmin) => reports.push(isAdmin));
    await settle();
    expect(auth.loads).toBe(0);
    expect(reports).toEqual([]);
    idle.fire();
    await settle();
    expect(auth.loads).toBe(1);
  });
});

describe('Admin Gate: requireAdmin', () => {
  it('resolves with the admin user', async () => {
    const { gate, visited } = gateWith(ADMIN);
    await expect(gate.requireAdmin()).resolves.toEqual(ADMIN);
    expect(visited).toEqual([]);
  });

  it('sends a signed-out visitor to /admin', async () => {
    const { gate, visited } = gateWith(null);
    let resolved = false;
    gate.requireAdmin().then(() => (resolved = true));
    await settle();
    expect(visited).toEqual(['/admin']);
    expect(resolved).toBe(false);
  });

  it('sends a signed-in user who is not the admin to /admin', async () => {
    const { gate, visited } = gateWith(STRANGER);
    gate.requireAdmin();
    await settle();
    expect(visited).toEqual(['/admin']);
  });
});

describe('Admin Gate: the /admin sign-in page', () => {
  it('watchAdmin tells signed out, not the admin and the admin apart, and follows sign-in and sign-out', async () => {
    const { gate, auth } = gateWith(null);
    const seen: string[] = [];
    gate.watchAdmin((status) => seen.push(status.kind));
    await settle();
    auth.setUser(STRANGER);
    await gate.signIn();
    await gate.signOut();
    expect(seen).toEqual(['signed-out', 'not-admin', 'admin', 'signed-out']);
  });

  it('watchAdmin hands over the admin user', async () => {
    const { gate } = gateWith(ADMIN);
    const users: (AuthUser | undefined)[] = [];
    gate.watchAdmin((status) => users.push(status.kind === 'admin' ? status.user : undefined));
    await settle();
    expect(users).toEqual([ADMIN]);
  });
});
