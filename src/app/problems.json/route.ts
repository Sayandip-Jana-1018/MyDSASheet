import { ROWS } from '@/lib/catalog';

export const dynamic = 'force-static';
/** The list search and the sheet use. A static file: no server work. */
export const GET = () => Response.json(ROWS);
