// GET /api/thread[?run=<taskId>] -> { taskId, messages: [{ id, text, at, by }] }, oldest first.
// Reads one task thread of the Docs That Run channel with board() from @vercel/board.
// On Vercel the deployment's OIDC token is the credential: there is no secret to store.
import { board } from '@vercel/board';

const team = board();
// Fixed channel: never taken from the request, so this public route can't read the rest of the board.
const CHANNEL = 'docs-that-run';
const ID = /^[A-Za-z0-9_:.-]{1,200}$/;
// CORS open on purpose: this route is public and read-only, and the Muse Charm Space reads it from another origin.
const HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=2, stale-while-revalidate=5', 'access-control-allow-origin': '*' };
// Tasks whose first line has this tag are sync tests: they never become the page's default run.
const TEST = /\[sync test\]/i;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS });
const view = (m) => ({ id: m.id, text: m.text, at: m.createdAt, by: m.author?.name || m.author?.handle || m.by?.profile || null });

export async function GET(request) {
  try {
    let id = new URL(request.url).searchParams.get('run');
    if (id && !ID.test(id)) return json({ error: 'bad run id' }, 400);
    if (!id) {
      const page = await team.channel(CHANNEL).messages({ limit: 200 });
      const live = page.messages.filter((m) => !m.deleted);
      const roots = live.filter((m) => m.re === null && !TEST.test(m.text || ''));
      const last = roots.at(-1) ?? live.at(-1);
      if (!last) return json({ taskId: null, messages: [] });
      id = last.re ?? last.id;
    }
    const t = await team.thread(id, { limit: 200 });
    if (!t?.message || t.message.channel !== CHANNEL) return json({ error: 'not found' }, 404);
    const messages = [t.message, ...t.replies].filter((m) => !m.deleted).map(view);
    return json({ taskId: t.message.id, task: t.message.task?.state ?? null, messages });
  } catch (e) {
    console.error('board read failed:', e?.name, e?.message?.slice(0, 300));
    return json({ error: 'board unavailable' }, 502);
  }
}
