import jwt from 'jsonwebtoken';
import { AppError } from '../utils/http.js';
export function authenticate(req,res,next) { const header = req.headers.authorization || ''; const token = header.startsWith('Bearer ') ? header.slice(7) : null; if (!token) return next(new AppError('Authentication required.',401)); try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); } catch { next(new AppError('Session expired or invalid. Please sign in again.',401)); } }
