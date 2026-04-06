import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function GET({ params, platform, request }) {
    const deviceId = params.id;
    const secretKey = request.headers.get('X-Device-Key');

    // 1. Verify device
    const device = await platform.env.DB.prepare('SELECT * FROM devices WHERE id = ? AND device_key = ?')
        .bind(deviceId, secretKey)
        .first();

    if (!device) {
        return json({ status: false, message: 'Unauthorized' }, { status: 401 });
    }

    // 2. Fetch pending commands
    const { results } = await platform.env.DB.prepare(`
        SELECT id, command, payload 
        FROM commands 
        WHERE device_id = ? AND status = 'PENDING' 
        ORDER BY created_at ASC
    `).bind(deviceId).all();

    // 3. Mark commands as SENT
    if (results.length > 0) {
        const ids = results.map(c => c.id).join(',');
        await platform.env.DB.prepare(`
            UPDATE commands SET status = 'SENT' WHERE id IN (${ids})
        `).run();
    }

    // 4. Update last_seen
    await platform.env.DB.prepare('UPDATE devices SET last_seen = CURRENT_TIMESTAMP WHERE id = ?')
        .bind(deviceId)
        .run();

    return json({ status: true, commands: results });
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ params, platform, request }) {
    const deviceId = params.id;
    const { command_id, status } = await request.json();
    const secretKey = request.headers.get('X-Device-Key');

    // Update command status (SUCCESS/ERROR)
    await platform.env.DB.prepare('UPDATE commands SET status = ? WHERE id = ? AND device_id = ?')
        .bind(status, command_id, deviceId)
        .run();

    return json({ status: true });
}
