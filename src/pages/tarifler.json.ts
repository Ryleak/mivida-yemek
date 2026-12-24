import { getCollection } from 'astro:content';

/** Uygulama içindeki öneriler için bütün tarifler; uzun metin yapilis.json'da durur. */
export async function GET() {
  const l = await getCollection('tarifler');
  // JSON tanımsız alanı yazmaz.
  return Response.json(l.map((t) => ({ id: t.id, ...t.data, adimlar: undefined, puf: undefined })));
}
