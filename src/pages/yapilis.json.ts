import { getCollection } from 'astro:content';

/** Tariflerin adımları ve püf noktaları; ilk ekran beklemesin diye listeden ayrıdır. */
export async function GET() {
  const l = await getCollection('tarifler');
  return Response.json(
    Object.fromEntries(l.map(({ id, data: { adimlar, puf } }) => [id, { adimlar, puf }])),
  );
}
