'use client';

import type { DemoAccount, DemoDashboardData, DemoInquiry, InquiryStatus } from '@/lib/demoTypes';

let account: DemoAccount | null = null;
let pending: Promise<void> | null = null;
const listeners = new Set<() => void>();
const update = (next: DemoAccount | null) => { if (JSON.stringify(account) === JSON.stringify(next)) return; account = next; listeners.forEach(listener => listener()); };
async function request<T>(action: string, body?: Record<string, unknown>, method = body ? 'POST' : 'GET'): Promise<T> {
  const response = await fetch('/api/demo?action=' + encodeURIComponent(action), {
    method, credentials:'same-origin', cache:'no-store',
    ...(body ? {headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})} : {}),
  });
  const data = await response.json().catch(() => ({})) as {error?:string};
    if (!response.ok) {
    if (response.status === 401 && action !== 'login') update(null);
      const message = data as {error?:string};
      throw new Error(message.error || (response.status === 404 ? 'Demo accounts are not available in this environment.' : 'Request failed.'));
  }
  return data as T;
}
export const authService = {
  getAccount: () => account,
  subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  refresh: () => {
    if (!pending) pending = request<{account:DemoAccount|null}>('session').then(data=>update(data.account)).catch(()=>update(null)).finally(()=>{pending=null;});
    return pending;
  },
  login: async (email: string, password: string) => {
    const data = await request<{account:DemoAccount}>('login',{email,password}); update(data.account); return data.account;
  },
  signup: async (name: string, email: string, password: string) => { const data = await request<{account:DemoAccount}>('signup',{name,email,password}); update(data.account); return data.account; },
  forgot: (email: string) => request<{message:string}>('forgot',{email}),
  reset: (token: string, password: string) => request<{message:string}>('reset',{token,password}),
  logout: async () => { await request<{account:null}>('session',undefined,'DELETE'); update(null); },
  dashboard: (admin = false) => request<DemoDashboardData>(admin ? 'admin' : 'dashboard'),
  sendInquiry: async (service: string, message: string) => {
    const result = await request<{inquiry:DemoInquiry}>('inquiry',{service,message});
    return result.inquiry;
  },
  setStatus: (id: string, status: InquiryStatus) => request<{inquiry:DemoInquiry}>('set-status',{id,status}),
  replyInquiry: (id: string, message: string) => request<{inquiry:DemoInquiry}>('reply-inquiry',{id,message}),
};
