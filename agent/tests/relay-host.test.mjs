import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {encryptJson,generateX25519KeyPair} from '../src/relay-crypto.mjs';
import {connectRelay,disconnectRelay,handleRelayJob,registerOrPair,relayBase,relayOrigin,saveRelayState} from '../src/relay-client.mjs';

const HOME='https://bridge.ganado.cz';
const RETIRED='https://ganado-bridge.vercel.app';
const response=(status,body)=>({ok:status>=200&&status<300,status,async json(){return body;}});
async function temp(t){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'bridge-relay-host-'));
  t.after(()=>fs.rm(dir,{recursive:true,force:true}));
  return dir;
}
function env(t,values){
  const saved={};
  for(const [key,value] of Object.entries(values)){
    saved[key]=process.env[key];
    if(value===undefined)delete process.env[key];else process.env[key]=value;
  }
  t.after(()=>{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
}
async function retiredState(dir){
  const keys=generateX25519KeyPair();
  const state={version:1,relay_url:RETIRED,device_id:'dev-1',device_token:'T'.repeat(64),...keys};
  await saveRelayState(state,dir);
  return {state,keys,before:await fs.readFile(path.join(dir,'relay.json'),'utf8')};
}

test('default relay is bridge.ganado.cz and a new device registers there',async t=>{
  env(t,{BRIDGE_RELAY_URL:undefined});
  assert.equal(relayOrigin(),HOME);
  const dir=await temp(t),calls=[];
  const fetchImpl=async url=>{calls.push(url);return response(201,{device_id:'11111111-1111-4111-8111-111111111111',device_token:'D'.repeat(64),pairing_code:'PAIRTEST1234'});};
  const result=await registerOrPair({fetchImpl,stateDir:dir});
  assert.deepEqual(calls,[HOME+'/api/device-register']);
  assert.equal(result.state.relay_url,HOME);
});

test('BRIDGE_RELAY_URL still overrides the default relay',async t=>{
  env(t,{BRIDGE_RELAY_URL:'https://relay.example'});
  assert.equal(relayOrigin(),'https://relay.example');
  const dir=await temp(t),calls=[];
  const fetchImpl=async url=>{calls.push(url);return response(201,{device_id:'11111111-1111-4111-8111-111111111111',device_token:'D'.repeat(64),pairing_code:'PAIRTEST1234'});};
  await registerOrPair({fetchImpl,stateDir:dir});
  assert.deepEqual(calls,['https://relay.example/api/device-register']);
});

test('a Mac paired on the retired host keeps its identity and pairs, answers and revokes at bridge.ganado.cz',async t=>{
  env(t,{BRIDGE_RELAY_URL:undefined});
  const dir=await temp(t),{state,keys,before}=await retiredState(dir);
  assert.equal(relayBase(state),HOME);
  assert.equal(relayBase({relay_url:'https://relay.example'}),'https://relay.example');
  const calls=[];
  const fetchImpl=async(url,options)=>{calls.push({url,auth:options.headers.Authorization});return response(200,{pairing_code:'NEWPAIR12345',accepted:true,revoked:true});};
  const paired=await registerOrPair({fetchImpl,stateDir:dir});
  assert.equal(paired.new_device,false);
  assert.equal(paired.state.relay_url,RETIRED);
  assert.equal(await fs.readFile(path.join(dir,'relay.json'),'utf8'),before);
  const responseKeys=generateX25519KeyPair();
  await handleRelayJob({
    client:{async callTool(){return {content:[{type:'text',text:'OK'}]};}},
    state,
    job:{job_id:'11111111-1111-4111-8111-111111111111',lease_token:'L'.repeat(64),tool:'system_info',
      request_envelope:encryptJson(keys.public_key,{tool:'system_info',arguments:{}}),response_public_key:responseKeys.public_key},
    fetchImpl,
  });
  const result=await disconnectRelay({fetchImpl,stateDir:dir});
  assert.equal(result.revoked,true);
  assert.deepEqual(calls.map(c=>c.url),[HOME+'/api/device-pair',HOME+'/api/device-result',HOME+'/api/device-revoke']);
  assert.ok(calls.every(c=>c.auth==='Device '+'T'.repeat(64)));
});

test('connect prints the one-click link on bridge.ganado.cz, polls there and logs the code nowhere else',async t=>{
  const dir=await temp(t);
  env(t,{BRIDGE_RELAY_URL:undefined,BRIDGE_AGENT_STATE_DIR:dir,BRIDGE_AGENT_AUDIT:'off',HOME:dir});
  const {before}=await retiredState(dir);
  const code='AB12+CD34';
  const calls=[],written=[],stray=[];
  const fetchImpl=async url=>{
    calls.push(url);
    if(url.endsWith('/api/device-pair'))return response(200,{pairing_code:code});
    return response(401,{error:'revoked'});
  };
  const originals={log:console.log,error:console.error,warn:console.warn,info:console.info,stderr:process.stderr.write};
  for(const name of ['log','error','warn','info'])console[name]=(...args)=>{stray.push(args.join(' '));};
  process.stderr.write=(chunk,...rest)=>{stray.push(String(chunk));return true;};
  try{
    await assert.rejects(connectRelay({fetchImpl,stateDir:dir,write:text=>written.push(text)}),/revoked/);
  }finally{
    Object.assign(console,{log:originals.log,error:originals.error,warn:originals.warn,info:originals.info});
    process.stderr.write=originals.stderr;
  }
  assert.deepEqual(calls,[HOME+'/api/device-pair',HOME+'/api/device-poll']);
  assert.equal(written[0],'Ganado Bridge pairing code: '+code+'\n');
  assert.equal(written[1],'Or open this link on this Mac to continue in ChatGPT without typing the code: '+HOME+'/connect-device#AB12%2BCD34\n');
  const mentions=written.filter(line=>line.includes(code)||line.includes(encodeURIComponent(code)));
  assert.equal(mentions.length,2);
  assert.ok(!stray.some(line=>line.includes(code)||line.includes(encodeURIComponent(code))));
  const stateFile=await fs.readFile(path.join(dir,'relay.json'),'utf8');
  assert.equal(stateFile,before);
  assert.ok(!stateFile.includes('AB12'));
});
