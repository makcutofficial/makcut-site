// js/auth.js — Supabase Auth (เชื่อมต่อภายหลัง)
// TODO: ใส่ Supabase URL และ anon key ก่อน go-live

const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_KEY = 'YOUR_ANON_KEY';

// ── Session helpers ──
function getSession(){
  try { return JSON.parse(localStorage.getItem('mk-user')); } catch(e){ return null; }
}
function setSession(user){
  localStorage.setItem('mk-user', JSON.stringify(user));
}
function clearSession(){
  localStorage.removeItem('mk-user');
}

// ── Guard: เรียกใน page ที่ต้อง login ──
function requireAuth(redirectTo='09-login.html'){
  const user = getSession();
  if(!user){ window.location.href = redirectTo; return null; }
  return user;
}

// ── Guard: Admin only ──
function requireAdmin(redirectTo='09-login.html'){
  const user = getSession();
  if(!user || user.role !== 'admin'){ window.location.href = redirectTo; return null; }
  return user;
}

// ── Mock login (แทนที่ด้วย Supabase Auth เมื่อพร้อม) ──
const ADMIN_PREFIX = 'MKADM-';
const ADMIN_PASS   = 'makcut2025admin';

function mockLogin(identifier, password){
  const isAdmin = identifier.toUpperCase().startsWith(ADMIN_PREFIX);
  if(isAdmin && password !== ADMIN_PASS) return { error: 'รหัสผ่านไม่ถูกต้อง' };
  const user = {
    name: isAdmin ? 'Admin' : identifier.includes('@') ? identifier.split('@')[0] : 'ลูกค้า',
    identifier,
    role: isAdmin ? 'admin' : 'customer',
    loggedAt: new Date().toISOString()
  };
  setSession(user);
  return { user };
}

function logout(){
  clearSession();
  window.location.href = '09-login.html';
}