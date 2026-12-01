const fs=require('fs');require('esbuild').buildSync({entryPoints:['app.js'],bundle:true,minify:true,format:'iife',outfile:'bundle.js'});let js=fs.readFileSync('bundle.js','utf8').replace('__GV_LOGO_DATA__','data:image/png;base64,'+fs.readFileSync('gv-screen-logo.png').toString('base64'));let h=fs.readFileSync('index.template.html','utf8').replace('/*APP*/',()=>js.replaceAll('</script','<\\/script'));fs.mkdirSync('movie',{recursive:true});fs.writeFileSync('movie/index.html',h);console.log('Funan cinema HTML built (movie/):',Buffer.byteLength(h),'bytes');
// Study 02: unofficial SIA-style 2027 Business Class cabin, served at /sia/
require('esbuild').buildSync({entryPoints:['sia.js'],bundle:true,minify:true,format:'iife',outfile:'sia-bundle.js'});const sjs=fs.readFileSync('sia-bundle.js','utf8');const sh=fs.readFileSync('sia.template.html','utf8').replace('/*APP*/',()=>sjs.replaceAll('</script','<\\/script'));fs.mkdirSync('sia',{recursive:true});fs.writeFileSync('sia/index.html',sh);console.log('SIA Business HTML built:',Buffer.byteLength(sh),'bytes');

require('esbuild').buildSync({entryPoints:['sis.js'],bundle:true,minify:true,format:'iife',outfile:'sis-bundle.js',loader:{'.json':'json'}});{const sj=fs.readFileSync('sis-bundle.js','utf8');const th=fs.readFileSync('sis.template.html','utf8').replace('/*APP*/',()=>sj.replaceAll('</script','<\\/script'));fs.mkdirSync('sis',{recursive:true});fs.writeFileSync('sis/index.html',th);}

// Study 04: unofficial Starbucks Bugis Junction cafe, served at /starbucks-bugis/
require('esbuild').buildSync({entryPoints:['bugis.js'],bundle:true,minify:true,format:'iife',outfile:'bugis-bundle.js'});{const bj=fs.readFileSync('bugis-bundle.js','utf8');const bh=fs.readFileSync('bugis.template.html','utf8').replace('/*APP*/',()=>bj.replaceAll('</script','<\\/script'));fs.mkdirSync('starbucks-bugis',{recursive:true});fs.writeFileSync('starbucks-bugis/index.html',bh);console.log('Bugis cafe HTML built:',Buffer.byteLength(bh),'bytes');}

// Study 05: unofficial Sands Theatre seat plan, served at /mbs/
require('esbuild').buildSync({entryPoints:['mbs.js'],bundle:true,minify:true,format:'iife',outfile:'mbs-bundle.js',loader:{'.json':'json'}});{const mj=fs.readFileSync('mbs-bundle.js','utf8');const mh=fs.readFileSync('mbs.template.html','utf8').replace('/*APP*/',()=>mj.replaceAll('</script','<\\/script'));fs.mkdirSync('mbs',{recursive:true});fs.writeFileSync('mbs/index.html',mh);console.log('Sands Theatre HTML built:',Buffer.byteLength(mh),'bytes');}


// Study 06: unofficial The Star Theatre seat plan, served at /star/
require('esbuild').buildSync({entryPoints:['star.js'],bundle:true,minify:true,format:'iife',outfile:'star-bundle.js',loader:{'.json':'json'}});{const sj=fs.readFileSync('star-bundle.js','utf8');const sh=fs.readFileSync('star.template.html','utf8').replace('/*APP*/',()=>sj.replaceAll('</script','<\/script'));fs.mkdirSync('star',{recursive:true});fs.writeFileSync('star/index.html',sh);console.log('The Star Theatre HTML built:',Buffer.byteLength(sh),'bytes');}

// Study 07: unofficial APEX @ EXPO (Singapore EXPO) concert hall for LE SSERAFIM PUREFLOW, served at /expo/
require('esbuild').buildSync({entryPoints:['expo.js'],bundle:true,minify:true,format:'iife',outfile:'expo-bundle.js'});{const ej=fs.readFileSync('expo-bundle.js','utf8');const eh=fs.readFileSync('expo.template.html','utf8').replace('/*APP*/',()=>ej.replaceAll('</script','<\\/script'));fs.mkdirSync('expo',{recursive:true});fs.writeFileSync('expo/index.html',eh);console.log('APEX @ EXPO HTML built:',Buffer.byteLength(eh),'bytes');}
// Study 08: Bruno Mars, The Romantic Tour, Singapore National Stadium, served at /bruno-mars/
require('esbuild').buildSync({entryPoints:['sns.js'],bundle:true,minify:true,format:'iife',outfile:'sns-bundle.js'});{const nj=fs.readFileSync('sns-bundle.js','utf8');const nh=fs.readFileSync('sns.template.html','utf8').replace('/*APP*/',()=>nj.replaceAll('</script','<\\/script'));fs.mkdirSync('bruno-mars',{recursive:true});fs.writeFileSync('bruno-mars/index.html',nh);console.log('National Stadium HTML built:',Buffer.byteLength(nh),'bytes');}

// Landing page (root): hero slideshow of POV renders from the viewers (assets/slides, rendered by render-slides.cjs)
{const l=fs.readFileSync('landing.template.html','utf8');fs.writeFileSync('index.html',l);console.log('Landing built:',Buffer.byteLength(l),'bytes');}
