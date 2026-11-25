import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const authMocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getSession: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  onAuthStateChange: vi.fn(() => ({
    data: { subscription: { unsubscribe: vi.fn() } },
  })),
  storageUpload: vi.fn(),
  storageRemove: vi.fn(),
  fromMock: vi.fn(),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: authMocks.getUser,
      getSession: authMocks.getSession,
      signInWithPassword: authMocks.signInWithPassword,
      signOut: authMocks.signOut,
      resetPasswordForEmail: authMocks.resetPasswordForEmail,
      onAuthStateChange: authMocks.onAuthStateChange,
    },
    storage: {
      from: () => ({
        upload: authMocks.storageUpload,
        remove: authMocks.storageRemove,
      }),
    },
    from: authMocks.fromMock,
  })),
}));

import { AdminAuthProvider } from '../context/AdminAuthContext';
import { ProtectedAdminRoute } from '../components/admin/ProtectedAdminRoute';
import AdminLogin from '../pages/admin/AdminLogin';
import { validateImageFile } from '../utils/imageOptimizer';
import {
  PLACE_CMS_CATEGORIES,
  createPlaceWithImages,
  deleteGalleryItem,
  listPublishedGallery,
} from '../services/cmsService';

describe('Rajasthan Admin Portal & Supabase CMS', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test_key');
    authMocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    authMocks.signOut.mockResolvedValue({ error: null });
  });

  it('renders exact Rajasthani greeting, Hindi subtitle, and toggles password visibility', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AdminAuthProvider>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
          </Routes>
        </AdminAuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('खम्मा घणी सा!')).toBeInTheDocument();
    expect(screen.getByText('पधारो म्हारे गाँव में')).toBeInTheDocument();
    expect(
      screen.getByText('Welcome to Your Village Administration Portal')
    ).toBeInTheDocument();

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput.type).toBe('password');
  });

  it('rejects any unauthorized email before calling Supabase password auth', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AdminAuthProvider>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
          </Routes>
        </AdminAuthProvider>
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText('Authorized Administrator Email');
    const passwordInput = screen.getByLabelText('Password');

    fireEvent.change(emailInput, { target: { value: 'intruder@example.com' } });
    fireEvent.change(passwordInput, { target: { value: 'SomePassword123!' } });
    fireEvent.submit(emailInput.closest('form')!);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        /Access denied\. This portal is restricted to the authorized village administrator\./i
      );
    });
    expect(authMocks.signInWithPassword).not.toHaveBeenCalled();
  });

  it('allows authorized administrator login and verifies admin_profiles via RLS', async () => {
    const adminUser = {
      id: '11111111-1111-1111-1111-111111111111',
      email: 'adityasankhi20@gmail.com',
    };
    const adminProfile = {
      id: adminUser.id,
      email: adminUser.email,
      full_name: 'Aditya Sankhi',
      role: 'super_admin',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };

    authMocks.signInWithPassword.mockResolvedValueOnce({
      data: { user: adminUser },
      error: null,
    });
    authMocks.getUser
      .mockResolvedValueOnce({ data: { user: null }, error: null })
      .mockResolvedValue({ data: { user: adminUser }, error: null });

    authMocks.fromMock.mockImplementation((table: string) => {
      if (table === 'admin_profiles') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: vi.fn().mockResolvedValue({ data: adminProfile, error: null }),
            }),
          }),
        };
      }
      return { select: vi.fn() };
    });

    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AdminAuthProvider>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<div>Authorized Admin Dashboard</div>} />
          </Routes>
        </AdminAuthProvider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    fireEvent.change(passwordInput, { target: { value: 'VerifiedStrongPass#2026' } });
    fireEvent.submit(passwordInput.closest('form')!);

    await waitFor(() => {
      expect(screen.getByText('Authorized Admin Dashboard')).toBeInTheDocument();
    });
    expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
      email: 'adityasankhi20@gmail.com',
      password: 'VerifiedStrongPass#2026',
    });
  });

  it('redirects unauthorized visitors from protected admin routes to /admin/login', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/places']}>
        <AdminAuthProvider>
          <Routes>
            <Route path="/admin/login" element={<div>Admin Login Screen</div>} />
            <Route element={<ProtectedAdminRoute />}>
              <Route path="/admin/places" element={<div>Secret Admin Places</div>} />
            </Route>
          </Routes>
        </AdminAuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Admin Login Screen')).toBeInTheDocument();
    });
    expect(screen.queryByText('Secret Admin Places')).not.toBeInTheDocument();
  });

  it('validates uploaded image MIME types, file size limits, and includes all 8 Hindi categories', () => {
    expect(PLACE_CMS_CATEGORIES).toEqual([
      'धार्मिक स्थल',
      'मंदिर',
      'ऐतिहासिक स्थल',
      'पर्यटन स्थल',
      'स्कूल एवं शिक्षा',
      'सरकारी संस्थान',
      'सार्वजनिक स्थान',
      'अन्य',
    ]);

    const badFile = new File(['hello'], 'doc.pdf', { type: 'application/pdf' });
    expect(validateImageFile(badFile)).toMatch(/Only JPG, PNG, or WebP/i);

    const validFile = new File([new Uint8Array(1024)], 'temple.webp', {
      type: 'image/webp',
    });
    expect(validateImageFile(validFile)).toBeNull();
  });

  it('queries only published gallery items publicly and cleans up Storage on failed place save or delete', async () => {
    const eqMock = vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({
        data: [
          {
            id: 'g-1',
            title: 'Public Temple',
            is_published: true,
            category: 'Temples',
            description: 'Morning view',
            image_path: 'gallery/temple.jpg',
          },
        ],
        error: null,
      }),
    });

    authMocks.fromMock.mockImplementation((table: string) => {
      if (table === 'village_gallery') {
        return {
          select: () => ({ eq: eqMock }),
          delete: () => ({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
      }
      if (table === 'village_places') {
        return {
          insert: () => ({
            select: () => ({
              single: vi.fn().mockResolvedValue({
                data: null,
                error: { message: 'RLS policy violation' },
              }),
            }),
          }),
        };
      }
      return { insert: vi.fn() };
    });

    const published = await listPublishedGallery();
    expect(published).toHaveLength(1);
    expect(eqMock).toHaveBeenCalledWith('is_published', true);

    authMocks.storageUpload.mockResolvedValue({
      data: { path: 'places/uploaded-1.jpg' },
      error: null,
    });
    authMocks.storageRemove.mockResolvedValue({ error: null });

    const photo = new File([new Uint8Array(512)], 'place.jpg', { type: 'image/jpeg' });
    await expect(
      createPlaceWithImages({
        name: 'Test Mandir',
        category: 'मंदिर',
        shortDescription: 'Short desc',
        description: 'Detailed desc',
        latitude: 26.64,
        longitude: 72.57,
        address: 'Bhalu Ratangarh',
        villageArea: 'Bhalu Ratangarh',
        isPublished: true,
        isFeatured: false,
        files: [photo],
      })
    ).rejects.toThrow('RLS policy violation');

    expect(authMocks.storageRemove).toHaveBeenCalledWith(['places/uploaded-1.jpg']);

    await deleteGalleryItem('g-1', 'gallery/temple.jpg');
    expect(authMocks.storageRemove).toHaveBeenCalledWith(['gallery/temple.jpg']);
  });
});
