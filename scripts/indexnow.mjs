/**
 * Tells IndexNow search engines (Bing, Yandex, Seznam, Naver; Bing's index also feeds ChatGPT and Copilot search) that
 * the site's pages changed, so they recrawl now instead of on their own schedule. Run after a deploy that changes or
 * adds pages:
 *
 *   npm run indexnow                    every address in the live sitemap
 *   npm run indexnow -- /faq /catalog   just these
 *
 * The key is public by design: search engines check it against public/<key>.txt on the live site before they accept
 * a submission, so that file must be deployed first.
 */
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.chimelongshoes.com";
const KEY = "6d59e912974f3b4b2e629385aae8f7c7";
const host = new URL(SITE).host;

const paths = process.argv.slice(2);
let urls;
if (paths.length) {
  urls = paths.map((p) => new URL(p, SITE).toString());
} else {
  const xml = await (await fetch(new URL("/sitemap.xml", SITE))).text();
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replaceAll("&amp;", "&"));
}
if (!urls.length) throw new Error("No addresses to submit.");

const keyCheck = await fetch(new URL(`/${KEY}.txt`, SITE));
if (!keyCheck.ok || (await keyCheck.text()).trim() !== KEY) throw new Error(`${SITE}/${KEY}.txt is not live yet: deploy first.`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: new URL(`/${KEY}.txt`, SITE).toString(), urlList: urls }),
});
// 200 and 202 both mean accepted (202: the key is still being verified)
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urls.length} addresses`);
if (res.status >= 300) process.exitCode = 1;
