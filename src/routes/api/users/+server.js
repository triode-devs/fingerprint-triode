import { json } from '@sveltejs/kit';

/** @type {import('./$types').RequestHandler} */
export async function GET({ platform }) {
    try {
        const { results } = await platform.env.DB.prepare('SELECT * FROM users ORDER BY enrolled_at DESC').all();
        return json({ status: true, users: results });
    } catch (e) {
        return json({ status: false, message: e.message }, { status: 500 });
    }
}
