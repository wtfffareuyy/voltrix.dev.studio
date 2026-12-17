import { build } from 'esbuild';
import JO from 'javascript-obfuscator';
import { minify } from 'html-minifier-terser';
import fs from 'fs';
const D='dist', A=D+'/assets';
fs.mkdirSync(A,{recursive:true});
await build({entryPoints:['src/vendor.js'],bundle:true,minify:true,format:'iife',outfile:A+'/v.js',legalComments:'none',target:'es2019'});
await build({entryPoints:['src/style.css'],minify:true,outfile:A+'/s.css'});
const app=fs.readFileSync('src/app.js','utf8');
const o=JO.obfuscate(app,{compact:true,controlFlowFlattening:true,controlFlowFlatteningThreshold:.5,deadCodeInjection:true,deadCodeInjectionThreshold:.2,
 stringArray:true,stringArrayEncoding:['base64'],stringArrayThreshold:.85,splitStrings:true,splitStringsChunkLength:8,identifierNamesGenerator:'hexadecimal',
 numbersToExpressions:true,transformObjectKeys:true,selfDefending:true,disableConsoleOutput:true,unicodeEscapeSequence:false,target:'browser'});
fs.writeFileSync(A+'/a.js',o.getObfuscatedCode());
for (const f of ['index.html','privacy.html']) {
  const h=await minify(fs.readFileSync('src/'+f,'utf8'),{collapseWhitespace:true,removeComments:true,minifyCSS:true,removeRedundantAttributes:true,collapseBooleanAttributes:true,removeScriptTypeAttributes:true});
  fs.writeFileSync(D+'/'+f,h);
}
fs.cpSync('src/img',D+'/img',{recursive:true});
console.log('ok');
