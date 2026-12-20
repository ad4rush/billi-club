import { canWrite } from "../auth";
import { hasPhoto, putPhoto } from "../photos";

// One small image per request keeps each save within the Workers free CPU limit.
export async function POST(req: Request) {
  if (!(await canWrite(req))) return Response.json({}, { status: 403 });
  const of = new URL(req.url).searchParams.get("preview");
  const limit = of ? 200_000 : 2_800_000;
  if (req.headers.get("content-type") !== "image/jpeg")
    return Response.json({}, { status: 415 });
  if (Number(req.headers.get("content-length")) > limit)
    return Response.json({}, { status: 413 });
  const data = await req.arrayBuffer();
  const head = new Uint8Array(data, 0, Math.min(3, data.byteLength));
  if (
    data.byteLength > limit ||
    head[0] !== 255 ||
    head[1] !== 216 ||
    head[2] !== 255 ||
    (of && !(await hasPhoto(of)))
  )
    return Response.json({}, { status: 400 });
  const key = of || crypto.randomUUID();
  await putPhoto(key, data, !!of);
  return Response.json({ key });
}
