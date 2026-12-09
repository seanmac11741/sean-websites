import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';

describe('22 — Auth & Admin Page Shell', () => {
  // The Firebase client module and the admin email check moved behind the Admin Gate;
  // its behaviour is tested in tests/lib/admin-gate.test.ts.

  describe('admin page', () => {
    const adminPage = readFileSync('src/pages/admin/index.astro', 'utf-8');

    it('exists at src/pages/admin/index.astro', () => {
      expect(existsSync('src/pages/admin/index.astro')).toBe(true);
    });

    it('has a loading screen', () => {
      expect(adminPage).toContain('id="loading-screen"');
    });

    it('has a login screen with Google sign-in button', () => {
      expect(adminPage).toContain('id="login-screen"');
      expect(adminPage).toContain('id="google-signin-btn"');
      expect(adminPage).toContain('Sign in with Google');
    });

    it('has an unauthorized screen', () => {
      expect(adminPage).toContain('id="unauthorized-screen"');
      expect(adminPage).toContain('Access Denied');
    });

    it('has a dashboard screen', () => {
      expect(adminPage).toContain('id="dashboard-screen"');
    });

    it('has sign-out buttons', () => {
      expect(adminPage).toContain('id="signout-btn"');
      expect(adminPage).toContain('id="signout-unauth-btn"');
    });

    it('has a New Post button', () => {
      expect(adminPage).toContain('id="new-post-btn"');
      expect(adminPage).toContain('New Post');
    });

    it('has a posts list container', () => {
      expect(adminPage).toContain('id="posts-list"');
    });

    it('displays user email in dashboard', () => {
      expect(adminPage).toContain('id="user-email"');
    });
  });

  describe('Nav admin link', () => {
    const nav = readFileSync('src/components/Nav.astro', 'utf-8');

    it('has admin nav link (desktop)', () => {
      expect(nav).toContain('id="admin-nav-link"');
      expect(nav).toContain('href="/admin"');
    });

    it('has admin nav link (mobile)', () => {
      expect(nav).toContain('id="admin-nav-link-mobile"');
    });

    it('admin links are hidden by default', () => {
      const desktopMatch = nav.match(/id="admin-nav-link"[^>]*/);
      expect(desktopMatch?.[0]).toContain('hidden');
      const mobileMatch = nav.match(/id="admin-nav-link-mobile"[^>]*/);
      expect(mobileMatch?.[0]).toContain('hidden');
    });
  });
});
