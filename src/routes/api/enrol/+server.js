import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, platform }) {
    const { name, employee_id, finger_id, device_id, secret_key } = await request.json();

    // 1. Validate device
    const device = await platform.env.DB.prepare('SELECT * FROM devices WHERE id = ? AND device_key = ?')
        .bind(device_id, secret_key)
        .first();
    
    if (!device) {
        return json({ status: false, message: 'Invalid device or security key' }, { status: 401 });
    }

    // 2. Check for duplicate employee_id or finger_id on this device
    const existing = await platform.env.DB.prepare('SELECT * FROM users WHERE (employee_id = ? OR finger_id = ?) AND device_id = ?')
        .bind(employee_id, finger_id, device_id)
        .first();

    if (existing) {
        return json({ status: false, message: 'Employee ID or Finger ID already registered on this device' }, { status: 409 });
    }

    // 3. Register user
    const result = await platform.env.DB.prepare(`
        INSERT INTO users (name, employee_id, finger_id, device_id, active) 
        VALUES (?, ?, ?, ?, 1)
    `).bind(name, employee_id, finger_id, device_id).run();

    if (result.success) {
        return json({ 
            status: true, 
            message: `User ${name} successfully enrolled with Finger ID ${finger_id}`,
            user_id: result.meta.last_row_id 
        });
    } else {
        return json({ status: false, message: 'Database error' }, { status: 500 });
    }
}
