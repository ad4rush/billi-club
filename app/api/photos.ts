import { env } from "cloudflare:workers";
const { BUCKET } = env as unknown as { BUCKET: R2Bucket };

export const isUpload = (key: string) => /^[0-9a-f-]{36}$/.test(key);
const path = (key: string) =>
  key.startsWith("surgeries/") ? key : "uploads/" + key + ".jpg";
const thumb = (key: string) => path(key).replace(/\.jpg$/, ".thumb.jpg");

export async function putPhoto(
  key: string,
  data: ArrayBuffer,
  preview: boolean,
) {
  await BUCKET.put(preview ? thumb(key) : path(key), data, {
    httpMetadata: { contentType: "image/jpeg" },
  });
}
export const hasPhoto = async (key: string) =>
  isUpload(key) && !!(await BUCKET.head(path(key)));

export async function servePhoto(key: string, preview = false) {
  const object =
    (preview && (await BUCKET.get(thumb(key)))) || (await BUCKET.get(path(key)));
  return object
    ? new Response(object.body, {
        headers: {
          "Content-Type": "image/jpeg",
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, max-age=3600",
        },
      })
    : new Response(null, { status: 404 });
}
export async function deletePhotos(keys: string[]) {
  if (keys.length)
    await BUCKET.delete(keys.flatMap((k) => [path(k), thumb(k)])).catch(
      () => {},
    );
}
