import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function DELETE({ params, platform }) {
    const userId = params.id;
    
    try {
        // 1. Get user to find finger_id and device_id
        const user = await platform.env.DB.prepare('SELECT finger_id, device_id FROM users WHERE id = ?')
            .bind(userId)
            .first();

        if (!user) {
            return json({ status: false, message: 'User not found' }, { status: 404 });
        }

        // 2. Queue a DELETE command for the ESP32
        await platform.env.DB.prepare(`
            INSERT INTO commands (device_id, command, payload) 
            VALUES (?, 'DELETE', ?)
        `).bind(user.device_id, JSON.stringify({ finger_id: user.finger_id })).run();

        // 3. Remove user from DB (or deactivate)
        await platform.env.DB.prepare('DELETE FROM users WHERE id = ?')
            .bind(userId)
            .run();

        return json({ status: true, message: 'User removed and command queued for device' });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}
