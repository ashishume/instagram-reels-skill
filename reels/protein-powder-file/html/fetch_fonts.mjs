// Fetch the OFL Google Fonts this film uses (Latin subsets only) into fonts/ and write fonts.css.
import fs from 'fs';
const UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const fams=['Alfa+Slab+One','Bagel+Fat+One','JetBrains+Mono:wght@800','Archivo+Black'];
let out='',n=0;fs.mkdirSync('fonts',{recursive:true});
for(const f of fams){
  const r=await fetch(`https://fonts.googleapis.com/css2?family=${f}&display=block`,{headers:{'User-Agent':UA}});
  if(!r.ok) throw new Error(f+' '+r.status);
  let css=await r.text();
  // keep only latin blocks
  const blocks=css.split('/*').filter(b=>/^\s*latin \*\//.test(b)).map(b=>'/*'+b);
  css=blocks.join('');
  for(const u of [...new Set(css.match(/https:\/\/[^)]+\.woff2/g)||[])]){const name=`f${n++}.woff2`;fs.writeFileSync('fonts/'+name,Buffer.from(await (await fetch(u)).arrayBuffer()));css=css.split(u).join('fonts/'+name);}
  out+=css;console.log(f);
}
fs.writeFileSync('fonts.css',out);
