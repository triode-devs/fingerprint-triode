import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, platform }) {
    const { name, employee_id, device_id } = await request.json();

    // 1. Check if user already exists
    const existing = await platform.env.DB.prepare('SELECT * FROM users WHERE employee_id = ?')
        .bind(employee_id)
        .first();
    
    if (existing) {
        return json({ status: false, message: 'Employee ID already registered' }, { status: 409 });
    }

    // 2. Clear any PENDING enrolment for this device to avoid confusion
    await platform.env.DB.prepare(`
        DELETE FROM commands WHERE device_id = ? AND command = 'ENROL' AND status = 'PENDING'
    `).bind(device_id).run();

    // 3. Queue an ENROL command for the device
    // We send Name/ID so the device can display them (optional)
    await platform.env.DB.prepare(`
        INSERT INTO commands (device_id, command, payload) 
        VALUES (?, 'ENROL', ?)
    `).bind(device_id, JSON.stringify({ name, employee_id })).run();

    return json({ 
        status: true, 
        message: 'Enrolment command sent to device' 
    });
}
