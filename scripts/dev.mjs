import {spawn} from 'node:child_process';
const flags=process.argv.slice(2).filter(a=>a!=='--strictPort').map(a=>a==='--host'?'--hostname':a);
const proc=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--webpack',...flags],{stdio:'inherit'});
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>proc.kill(sig));
proc.on('exit',code=>process.exit(code??0));
