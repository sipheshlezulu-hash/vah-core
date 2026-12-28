import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(readFileSync('beta-worker.js','utf8')).toString('base64'));
const db=new DatabaseSync(':memory:');db.exec("PRAGMA foreign_keys=ON; CREATE TABLE users(id TEXT PRIMARY KEY,key_hash TEXT UNIQUE NOT NULL,created INTEGER NOT NULL);CREATE TABLE invites(code_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL);CREATE TABLE sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,expires INTEGER NOT NULL);CREATE TABLE messages(id INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,role TEXT NOT NULL CHECK(role IN ('user','assistant')),content TEXT NOT NULL,created INTEGER NOT NULL);CREATE TABLE chat_locks(user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,lock_id TEXT NOT NULL,expires INTEGER NOT NULL);CREATE TABLE usage(day TEXT PRIMARY KEY,count INTEGER NOT NULL);CREATE TABLE user_usage(user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(user_id,day));");
db.exec(readFileSync('v03-migration.sql','utf8'));db.exec(readFileSync('v04-migration.sql','utf8'));
const adapt=(sql,args=[])=>({bind:(...a)=>adapt(sql,a),first:async()=>db.prepare(sql).get(...args)||null,all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>({meta:db.prepare(sql).run(...args)})});
const env={DB:{prepare:adapt,batch:async stmts=>{db.exec('BEGIN');try{const r=[];for(const s of stmts)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}},AI:{run:async()=>({output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'## Test heading\n**Safe answer**'}]}]})}};
const key='invite_'+'e'.repeat(64);const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))).toString('hex');db.prepare('INSERT INTO invites VALUES(?,?)').run(hash,Date.now()+999999);
const server=createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const r=await worker.fetch(new Request('http://localhost:'+server.address().port+req.url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){res.writeHead(500);res.end('error')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto('http://localhost:'+server.address().port);
 await page.locator('#key').fill(key);await page.locator('#activate').click();await page.locator('#newkey').waitFor({state:'visible'});await page.locator('#hidekey').click();await page.locator('#importPanel summary').click();
 await page.locator('#leadSource').selectOption('revenue-scout');await page.locator('#leadTitle').fill('Synthetic AI automation contract');await page.locator('#leadBuyer').fill('Fixture organisation');await page.locator('#leadUrl').fill('https://example.org/notice');await page.locator('#leadEvidence').fill('Synthetic reviewed record');await page.locator('#leadConfirm').check();await page.locator('#leadForm button').click();await page.locator('.lead-card').waitFor();
 let card=page.locator('.lead-card');await card.locator('select').selectOption('qualified');await card.locator('input').nth(0).fill('50000');await card.getByText('Save changes').click();await page.waitForFunction(()=>document.querySelector('.lead-card select')?.value==='qualified');await page.locator('.lead-card select').selectOption('approved');await page.locator('.lead-card').getByText('Save changes').click();await page.waitForFunction(()=>document.querySelector('.lead-card select')?.value==='approved');
 await page.reload();await page.locator('.lead-card').waitFor();assert.equal(await page.locator('.lead-card select').inputValue(),'approved');assert.match(await page.locator('#pipelineValue').innerText(),/50/);
 await page.setViewportSize({width:390,height:844});await page.locator('.pipeline').scrollIntoViewIfNeeded();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS Chromium desktop/mobile: activation, manual import, stage changes, approval, persistence, totals, no horizontal overflow or uncaught errors');
}catch(e){console.error(e);process.exitCode=1}finally{await browser?.close();server.close()}
