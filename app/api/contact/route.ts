import { contactServices } from '@/data/siteData';
import { localRequest, session, tokenFromCookie, initialize, saveInquiry, rateLimit, sendEmail, setting } from '@/lib/demoServer';

type ContactBody = {
  name?: unknown;
  business?: unknown;
  email?: unknown;
  budget?: unknown;
  service?: unknown;
  message?: unknown;
};

const json = (data: unknown, status = 200) => Response.json(data, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

const budgets = ['₹2k–₹5k', '₹5k–₹10k', '₹10k–₹20k', '₹20k–₹50k', '₹50k+'];
export async function POST(request: Request) {
  if (!localRequest(request)) return json({ error: 'Not found' }, 404);
  await initialize();
  const account = await session(tokenFromCookie(request.headers.get('cookie')));
  if (!account) return json({ error: 'Sign in to submit a project brief.' }, 401);

  if (!await rateLimit('contact:'+account.id)) return json({error:'Too many submissions. Try again in ten minutes.'},429);

  let body: ContactBody;
  try {
    const raw = await request.text();
    if (raw.length > 16000) return json({error:'Request too large'},413);
    body = JSON.parse(raw) as ContactBody;
    if (!body || typeof body !== 'object') throw new Error();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const business = typeof body.business === 'string' ? body.business.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const budget = typeof body.budget === 'string' ? body.budget : '';
  const service = typeof body.service === 'string' ? body.service : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (name.length < 1 || name.length > 120 || !/^\S+@\S+\.\S+$/.test(email) || email.length > 254 || business.length > 160 || !budgets.includes(budget) || !contactServices.includes(service) || message.length < 10 || message.length > 4000) {
    return json({ error: 'Please check the form fields and try again.' }, 400);
  }

  const inquiry = {id:crypto.randomUUID(),accountId:account.id,email,service,message:[`Name: ${name}`,`Business: ${business}`,`Budget: ${budget}`,message].join('\n'),createdAt:new Date().toISOString(),status:'New' as const};
  await saveInquiry(inquiry);
  const delivery = await sendEmail(setting('ADMIN_EMAIL'),`Q-Bold project brief: ${service}`, [
    `Submitted by: ${account.label} (${account.email})`,
    `Name: ${name}`,
    `Business: ${business || 'Not provided'}`,
    `Reply email: ${email}`,
    `Monthly marketing budget: ${budget}`,
    `Service: ${service}`,
    '',
    'Project goals:',
    message,
  ].join('\n'));

  return json({ saved: true, notified: delivery }, 201);
}
