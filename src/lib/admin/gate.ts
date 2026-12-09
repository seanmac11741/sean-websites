/**
 * The Admin Gate: the one place that knows the admin rule — the signed-in user's
 * email is Sean's admin email. Auth is reached through an AuthAdapter that is
 * loaded on demand, so pages that only ask "show the Admin link?" pay nothing
 * until the browser is idle.
 */

const ADMIN_EMAIL = 'seanmac11741@gmail.com';

export interface AuthUser {
  email: string | null;
}

/** The seam to the auth provider: the current user, sign in, sign out. */
export interface AuthAdapter<U extends AuthUser = AuthUser> {
  /** Calls `listener` with the current user now and on every change; returns an unsubscribe. */
  onUser(listener: (user: U | null) => void): () => void;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
}

export type AdminStatus<U extends AuthUser = AuthUser> =
  | { kind: 'signed-out' }
  | { kind: 'not-admin'; user: U }
  | { kind: 'admin'; user: U };

export interface AdminGateDeps<U extends AuthUser> {
  /** Loads the auth adapter (the production one dynamically imports Firebase Auth). */
  loadAuth: () => Promise<AuthAdapter<U>>;
  /** Runs `run` once the page has loaded and the browser is idle. */
  whenIdle: (run: () => void) => void;
  /** Leaves the page for `url`. */
  navigate: (url: string) => void;
}

function statusOf<U extends AuthUser>(user: U | null): AdminStatus<U> {
  if (!user) return { kind: 'signed-out' };
  return user.email === ADMIN_EMAIL ? { kind: 'admin', user } : { kind: 'not-admin', user };
}

export function createAdminGate<U extends AuthUser>({ loadAuth, whenIdle, navigate }: AdminGateDeps<U>) {
  let auth: Promise<AuthAdapter<U>> | undefined;
  const adapter = () => (auth ??= loadAuth());

  /** For the admin pages: every change of who is signed in, as an AdminStatus. */
  function watchAdmin(callback: (status: AdminStatus<U>) => void): void {
    adapter().then((a) => a.onUser((user) => callback(statusOf(user))));
  }

  return {
    /** For the Nav: whether the admin is signed in, after load and idle, then on every change. */
    whenAdmin(callback: (isAdmin: boolean) => void): void {
      whenIdle(() => watchAdmin((status) => callback(status.kind === 'admin')));
    },

    /** For admin pages that need Sean: resolves with the admin, or sends anyone else to /admin. */
    requireAdmin(): Promise<U> {
      return new Promise((resolve) => {
        adapter().then((a) => {
          let decided = false;
          let stop: (() => void) | undefined;
          stop = a.onUser((user) => {
            if (decided) return;
            decided = true;
            stop?.();
            const status = statusOf(user);
            if (status.kind === 'admin') resolve(status.user);
            else navigate('/admin');
          });
          if (decided) stop();
        });
      });
    },

    watchAdmin,
    signIn: () => adapter().then((a) => a.signIn()),
    signOut: () => adapter().then((a) => a.signOut()),
  };
}
