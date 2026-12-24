import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { stripTypeScriptTypes } from "node:module";
import sharp from "sharp";

const asModule = source => "data:text/javascript;base64," + Buffer.from(stripTypeScriptTypes(source)).toString("base64");
const trim = await import(asModule(await readFile("src/lib/carousel/trim-src.ts", "utf8")));
const routeSource = stripTypeScriptTypes((await readFile("src/app/api/img-trim/route.ts", "utf8")).replace(/import[^\n]+\n/g, "")).replace(/export /g, "");
const get = new Function("sharp", "NextResponse", "fetch", "readFile", "join", routeSource + "\nreturn GET;")(sharp, Response, async () => { throw new Error("unexpected network"); }, readFile, join);
const req = src => ({ nextUrl: new URL("https://preview.example/api/img-trim?u=" + encodeURIComponent(src) + "&w=720"), headers: new Headers({host:"preview.example"}) });
const uploadSource = stripTypeScriptTypes((await readFile("src/lib/carousel/presentation-upload.ts","utf8")).replace(/import[^\n]+\n/g, "")).replace(/export /g, "");
const validate = new Function("sharp",uploadSource+"\nreturn validatePresentationUpload;")(sharp);
const ab = b => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);

test("only exact TopTik product sources reach the derivative", async () => {
  const original = "https://cdn.shopify.com/s/files/1/0622/8082/7130/products/blue.jpg?v=42&width=640";
  const result = new URL(trim.trimmedProductSrc(original,720),"https://preview.example");
  assert.equal(result.pathname,"/api/img-trim");
  assert.equal(result.searchParams.get("u"),original);
  assert.equal(result.searchParams.get("w"),"640");
  for (const src of ["/images/journal/lifestyle-20261001/family.jpg","/images/journal/premium-20261003/lounge.jpg","/knirps/9532011000-1.jpg"]) assert.equal(trim.trimmedProductSrc(src,720),src);
  assert.equal((await get(req("https://cdn.shopify.com/s/files/1/0000/files/fake.jpg"))).status,403);
  assert.notEqual((await get(req("/images/journal/mandarina-20261012/../secret.txt"))).status,200);
});

for (const file of ["mandarina-duck-revival-2-0-oxm04-1.jpg","mandarina-duck-md20-qmmo1-1.jpg","mandarina-duck-eco-coated-osn02-1.jpg","mandarina-duck-mellow-leather-fzt82-1.png"]) {
  test("exact journal product has real transparent display pixels and remains nonempty: " + file, async () => {
    const src="/images/journal/mandarina-20261012/"+file;
    const before=await readFile("public"+src);
    const result=await get(req(src));
    assert.equal(result.status,200);
    const buffer=Buffer.from(await result.arrayBuffer());
    const {data,info}=await sharp(buffer).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.ok(info.width>32&&info.height>32);
    let alpha=0,solid=0;for(let i=3;i<data.length;i+=4){if(data[i]<16)alpha++; if(data[i]>220)solid++}
    assert.ok(alpha>0, "real transparent pixels");
    assert.ok(solid>info.width*info.height*.025, "nonempty product");
    assert.deepEqual(await readFile("public"+src), before, "never modify original");
  });
}

test("server rejects JPEG, opaque RGBA and empty transparent covers; valid PNG alpha passes", async () => {
  const opaque = await sharp({create:{width:100,height:100,channels:4,background:{r:255,g:255,b:255,alpha:1}}}).png().toBuffer();
  const jpeg = await sharp({create:{width:100,height:100,channels:3,background:"white"}}).jpeg().toBuffer();
  const empty=await sharp({create:{width:100,height:100,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).png().toBuffer();
  const valid=await sharp({create:{width:100,height:100,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
    .composite([{input:{create:{width:64,height:64,channels:4,background:"red"}},top:18,left:18}]).png().toBuffer();
  await assert.rejects(validate(ab(opaque),"image/png",true));
  await assert.rejects(validate(ab(jpeg),"image/jpeg",true));
  await assert.rejects(validate(ab(empty),"image/png",true));
  await validate(ab(valid),"image/png",true);
  await validate(ab(jpeg),"image/jpeg",false); // exact manufacturer source angle
  await assert.rejects(validate(ab(jpeg),"image/png",false));
});

test("light product with unclear silhouette is not made transparent or cropped into a sliver", async () => {
  const photo=await sharp({create:{width:100,height:100,channels:3,background:"white"}})
    .composite([{input:{create:{width:70,height:72,channels:3,background:"#f9f8f5"}},top:14,left:15}]).png().toBuffer();
  const route = new Function("sharp","NextResponse","fetch","readFile","join",routeSource+"\nreturn GET;")(sharp,Response,async()=>new Response(photo),readFile,join);
  const response=await route(req("https://cdn.shopify.com/s/files/1/0622/8082/7130/files/cream.png"));
  assert.equal(response.status,200);
  const meta=await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  assert.equal(meta.width,100); assert.equal(meta.height,100);
});

test("a labeled on-body photo and lifestyle path bypass cropping, even on the exact store CDN", async () => {
  const src = "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/example.jpg?v=1";
  assert.equal(trim.trimmedProductSrc(src,720,"תיק בצבע קרם על הגוף"),src);
  assert.equal(trim.trimmedProductSrc(src,720,"On-body lifestyle photo"),src);
  const named = "https://cdn.shopify.com/s/files/1/0622/8082/7130/files/example-lifestyle.jpg";
  assert.equal(trim.trimmedProductSrc(named,720),named);
  const trimUrl=asModule(await readFile("src/lib/carousel/trim-src.ts","utf8"));
  const owners=await import(asModule((await readFile("src/lib/carousel/product-image.ts","utf8")).replace('"./trim-src"',JSON.stringify(trimUrl))));
  const item={id:"o",coverImagePath:src,coverImageAlt:"תמונת אווירה",angles:[]};
  assert.deepEqual(owners.productImageCandidates(item,src,720),[{src,originalSrc:src}]);
});

test("product cutouts use a subtle curved light frame without color blend", async () => {
  const css=await readFile("src/app/globals.css","utf8");
  assert.match(css,/\.product-photo-stage\s*\{[^}]*border-radius:\s*14px;[^}]*background:\s*#fbfaf8;[^}]*border:\s*1px solid #fff;/);
  assert.match(css,/\.product-photo-stage \.product-photo-stage__image\s*\{[^}]*mix-blend-mode:\s*normal;/);
  assert.match(css,/\.product-modal-image-wrap\s*\{[^}]*border:\s*2px solid #fff;/);
  const liquid=await readFile("shopify/snippets/tt-product-photo-presentation.liquid","utf8");
  assert.match(liquid,/\.tt-photo-stage \{ background: radial-gradient[^}]*border-radius: 12px;[^}]*box-shadow: inset 0 0 0 1px #fff/);
  assert.match(liquid,/img\.tt-photo-display\s*\{[^}]*mix-blend-mode: normal;/);
});

test("bounded fringe cleanup leaves the coloured item and its enclosed white detail", async () => {
  const photo=await sharp({create:{width:100,height:100,channels:3,background:"white"}})
    .composite([
      {input:{create:{width:66,height:66,channels:3,background:"#dddddd"}},top:17,left:17},
      {input:{create:{width:64,height:64,channels:3,background:"#a22c30"}},top:18,left:18},
      {input:{create:{width:8,height:8,channels:3,background:"white"}},top:46,left:46}
    ]).png().toBuffer();
  const route = new Function("sharp","NextResponse","fetch","readFile","join",routeSource+"\nreturn GET;")(sharp,Response,async()=>new Response(photo),readFile,join);
  const response=await route(req("https://cdn.shopify.com/s/files/1/0622/8082/7130/files/red.png"));
  assert.equal(response.status,200);
  const {data,info}=await sharp(Buffer.from(await response.arrayBuffer())).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.equal(info.width,68); assert.equal(info.height,68);
  const p=(x,y)=>Array.from(data.subarray((y*info.width+x)*4,(y*info.width+x)*4+4));
  assert.equal(p(1,30)[3],0); // one-pixel studio halo gone
  assert.ok(p(5,30)[0]>p(5,30)[1]*2 && p(5,30)[3]===255);
  assert.ok(p(34,34).every(v=>v>235)); // enclosed product detail remains white
});
