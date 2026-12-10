// Stand-in for the friends server (광장), shared by the checks.
// a small stand-in for the friends server: it keeps what the phone sends and answers like the real one
async function fakeServer(page, start) {
  const sv = Object.assign({ friends: [], req: [], out: [], nick: '', calls: [], taken: ['젤리왕'], users: ['bora', 'chan', 'dami', 'haru'] }, start);
  await page.context().route(/\/api\/f\/[a-z]+$/, async (r) => {
    const op = r.request().url().split('/').pop(), b = r.request().postDataJSON() || {};
    sv.calls.push({ op, ...b });
    const send = (o, status = 200) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
    const ids = () => sv.friends.map((x) => x.id);
    // a sleepy server, like the real one waking up: slow = every answer is late, slowOps = only those
    if (sv.slow && (op === 'sync' || (sv.slowOps || []).includes(op))) await new Promise((res) => setTimeout(res, sv.slow));
    if (sv.down && (op === 'sync' || sv.down === 'all')) return r.abort();
    if (op === 'sync') return send({ ok: true, friends: sv.friends, cheers: [], req: sv.req, out: sv.out, nick: sv.nick });
    if (op === 'check') return send({ ok: true, exists: sv.users.includes(b.q) });
    if (op === 'add') {
      if (!sv.users.includes(b.friend)) return send({ error: 'nouser' }, 404);
      if (b.token === 'goodgoodgoodgood') { sv.friends.push({ id: b.friend, st: null }); return send({ ok: true, state: 'friends', friends: ids() }); }
      sv.out.push({ id: b.friend }); return send({ ok: true, state: 'pending', friends: ids() });
    }
    if (op === 'accept') { const x = sv.req.find((y) => y.id === b.friend); sv.req = sv.req.filter((y) => y !== x); sv.friends.push({ ...x, st: null }); return send({ ok: true, friends: ids() }); }
    if (op === 'decline') { sv.req = sv.req.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'cancel') { sv.out = sv.out.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'remove') { sv.friends = sv.friends.filter((y) => y.id !== b.friend); return send({ ok: true, friends: ids() }); }
    if (op === 'nick') { if (sv.taken.includes(b.nick)) return send({ error: 'taken' }, 409); sv.nick = b.nick; return send({ ok: true, nick: b.nick }); }
    if (op === 'invite') return send({ ok: true, token: 'goodgoodgoodgood', days: 7 });
    return send({ error: 'not found' }, 404);
  });
  return sv;
}
module.exports = { fakeServer };
