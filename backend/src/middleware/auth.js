import { supabaseAdmin } from '../lib/supabase.js';
import { AppError } from '../utils/errors.js';

export const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Yetkilendirme token\'ı bulunamadı.', 401, 'UNAUTHORIZED'));
    }

    const token = authHeader.split(' ')[1];

    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data.user) {
      return next(new AppError('Geçersiz veya süresi dolmuş token.', 401, 'INVALID_TOKEN'));
    }

    req.user = {
      id: data.user.id,
      email: data.user.email,
    };

    next();
  } catch (err) {
    next(new AppError('Kimlik doğrulama hatası.', 401, 'AUTH_ERROR'));
  }
};
