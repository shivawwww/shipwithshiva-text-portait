import { put, list } from "@vercel/blob";
import crypto from "crypto";
export const config={api:{bodyParser:{sizeLimit:"2mb"}}};
const ID=/^[A-Za-z0-9_-]{6,16}$/;
export default async function handler(req,res){
 if(req.method==="POST"){
  const image=typeof req.body?.image==="string"?req.body.image:"";
  const m=image.match(/^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/);
  if(!m||m[1].length>1500000) return res.status(400).json({error:"Invalid image"});
  if(!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({error:"Storage not configured"});
  const id=crypto.randomBytes(6).toString("base64url");
  try{ await put(`portraits/${id}.jpg`,Buffer.from(m[1],"base64"),{access:"public",contentType:"image/jpeg",addRandomSuffix:false,cacheControlMaxAge:31536000});
   return res.status(200).json({id,url:`/p/${id}`}); }
  catch(e){console.error(e);return res.status(502).json({error:"Could not save portrait"});}
 }
 if(req.method==="GET"){
  const id=String(req.query.id||"");
  if(!ID.test(id)) return res.status(400).json({error:"Invalid link"});
  try{ const {blobs}=await list({prefix:`portraits/${id}.jpg`,limit:1});
   if(!blobs.length) return res.status(404).json({error:"Portrait not found"});
   if(req.query.proxy){ const r=await fetch(blobs[0].url); if(!r.ok) return res.status(502).json({error:"Could not load portrait"}); const buf=Buffer.from(await r.arrayBuffer()); res.setHeader("Content-Type","image/jpeg"); res.setHeader("Cache-Control","public, max-age=31536000, immutable"); return res.status(200).send(buf); }
   return res.status(200).json({url:blobs[0].url}); }
  catch(e){console.error(e);return res.status(502).json({error:"Could not load portrait"});}
 }
 res.setHeader("Allow","GET, POST"); return res.status(405).json({error:"Method not allowed"});
}
