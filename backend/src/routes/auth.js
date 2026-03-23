import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin, supabaseClient } from '../lib/supabase.js';
import { authenticateUser } from '../middleware/auth.js';
import { asyncHandler, AppError } from '../utils/errors.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
  password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır.'),
  username: z.string().min(3, 'Kullanıcı adı en az 3 karakter olmalıdır.'),
  full_name: z.string().min(2, 'Ad soyad en az 2 karakter olmalıdır.'),
});

const loginSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
  password: z.string().min(1, 'Şifre boş olamaz.'),
});

// POST /api/auth/register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'VALIDATION_ERROR');
    }

    const { email, password, username, full_name } = parsed.data;

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError) {
      if (authError.message.includes('already registered') || authError.message.includes('already exists')) {
        throw new AppError('Bu e-posta adresi zaten kayıtlı.', 409, 'EMAIL_EXISTS');
      }
      throw new AppError('Kayıt işlemi sırasında bir hata oluştu. Lütfen tekrar deneyin.', 400, 'REGISTRATION_ERROR');
    }

    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      id: authData.user.id,
      email: authData.user.email,
      username,
      full_name,
      monthly_generation_count: 0,
    });

    if (profileError) {
      // Rollback auth user if profile creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      throw new AppError('Profil oluşturulurken hata oluştu.', 500, 'PROFILE_CREATE_ERROR');
    }

    return res.status(201).json({
      message: 'Kayıt başarılı',
      user: {
        id: authData.user.id,
        email: authData.user.email,
      },
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.errors[0].message, 400, 'VALIDATION_ERROR');
    }

    const { email, password } = parsed.data;

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });

    if (error) {
      throw new AppError('E-posta veya şifre hatalı.', 401, 'INVALID_CREDENTIALS');
    }

    return res.json({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  })
);

// POST /api/auth/logout
router.post(
  '/logout',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { error } = await supabaseAdmin.auth.admin.signOut(req.user.id);

    if (error) {
      throw new AppError('Çıkış yapılırken hata oluştu.', 500, 'LOGOUT_ERROR');
    }

    return res.json({ message: 'Başarıyla çıkış yapıldı.' });
  })
);

// GET /api/auth/me
router.get(
  '/me',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .eq('id', req.user.id)
      .single();

    if (error || !data) {
      throw new AppError('Kullanıcı profili bulunamadı.', 404, 'PROFILE_NOT_FOUND');
    }

    return res.json({ user: data });
  })
);

export default router;
