import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, platform }) {
    const { finger_id, device_id } = await request.json();

    // 1. Create enrollment request
    const result = await platform.env.DB.prepare(`
        INSERT INTO enrolment_requests (device_id, finger_id) 
        VALUES (?, ?)
    `).bind(device_id, finger_id).run();

    if (result.success) {
        return json({ 
            status: true, 
            message: `Enrolment request created. Awaiting Admin confirmation.`,
            request_id: result.meta.last_row_id 
        });
    } else {
        return json({ status: false, message: 'Database error' }, { status: 500 });
    }
}

/** @type {import('./$types').RequestHandler} */
export async function GET({ platform }) {
    try {
        const { results } = await platform.env.DB.prepare(`
            SELECT * FROM enrolment_requests WHERE status = 'PENDING' ORDER BY requested_at DESC
        `).all();
        return json({ status: true, requests: results });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}

/** @type {import('./$types').RequestHandler} */
export async function PATCH({ request, platform }) {
    const { request_id, name, employee_id } = await request.json();

    try {
        // 1. Get the request
        const enrolRequest = await platform.env.DB.prepare('SELECT * FROM enrolment_requests WHERE id = ?')
            .bind(request_id)
            .first();

        if (!enrolRequest) {
            return json({ status: false, message: 'Request not found' }, { status: 404 });
        }

        // 2. Create the user
        await platform.env.DB.prepare(`
            INSERT INTO users (name, employee_id, finger_id, device_id, active) 
            VALUES (?, ?, ?, ?, 1)
        `).bind(name, employee_id, enrolRequest.finger_id, enrolRequest.device_id).run();

        // 3. Mark request as CONFIRMED
        await platform.env.DB.prepare("UPDATE enrolment_requests SET status = 'CONFIRMED' WHERE id = ?")
            .bind(request_id)
            .run();

        return json({ status: true, message: `User ${name} successfully registered` });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}
