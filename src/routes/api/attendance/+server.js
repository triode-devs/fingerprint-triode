import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function GET({ url, platform }) {
    const limit = url.searchParams.get('limit') || 50;
    const offset = url.searchParams.get('offset') || 0;
    
    try {
        const { results } = await platform.env.DB.prepare(`
            SELECT a.*, u.name as user_name 
            FROM attendance a 
            JOIN users u ON a.user_id = u.id 
            ORDER BY a.punched_at DESC 
            LIMIT ? OFFSET ?
        `).bind(limit, offset).all();
        
        return json({ status: true, logs: results });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, platform }) {
    const { finger_id, device_id } = await request.json();

    // 1. Validate device exists
    const device = await platform.env.DB.prepare('SELECT * FROM devices WHERE id = ?')
        .bind(device_id)
        .first();
    
    if (!device) {
        return json({ status: false, message: 'Invalid device ID' }, { status: 401 });
    }

    // 2. Look up user by finger_id and device_id
    const user = await platform.env.DB.prepare('SELECT * FROM users WHERE finger_id = ? AND device_id = ? AND active = 1')
        .bind(finger_id, device_id)
        .first();

    if (!user) {
        return json({ status: false, message: 'User not found or inactive' }, { status: 404 });
    }

    // 3. Determine punch type (Toggle logic: if last punch today was IN, make this OUT)
    const lastPunch = await platform.env.DB.prepare(`
        SELECT punch_type FROM attendance 
        WHERE user_id = ? 
        AND date(punched_at) = date('now') 
        ORDER BY punched_at DESC LIMIT 1
    `).bind(user.id).first();

    const punchType = lastPunch?.punch_type === 'IN' ? 'OUT' : 'IN';

    // 4. Fetch Accurate Time from API
    let punchedAt = new Date().toISOString();
    try {
        const timeRes = await fetch('http://worldtimeapi.org/api/timezone/Etc/UTC');
        const timeData = await timeRes.json();
        if (timeData && timeData.datetime) punchedAt = timeData.datetime;
    } catch (e) {
        console.error('Time API failed, falling back to server time');
    }

    // 5. Record attendance
    await platform.env.DB.prepare('INSERT INTO attendance (user_id, device_id, punch_type, punched_at) VALUES (?, ?, ?, ?)')
        .bind(user.id, device_id, punchType, punchedAt)
        .run();

    // 6. Update device last_seen
    await platform.env.DB.prepare('UPDATE devices SET last_seen = ? WHERE id = ?')
        .bind(punchedAt, device_id)
        .run();

    return json({
        status: true,
        user_name: user.name,
        punch_type: punchType,
        timestamp: new Date().toISOString()
    });
}
