import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function GET({ platform }) {
    try {
        const { results } = await platform.env.DB.prepare('SELECT * FROM devices ORDER BY id ASC').all();
        return json({ status: true, devices: results });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}
