import {writeEvidence} from './evidence-output.mjs'
import {build} from 'esbuild'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {writeFile,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {stage,study} from './stage.mjs'
const started=new Date().toISOString(),staged=await stage(),checks=[]
try{
 const {outputFiles}=await build({entryPoints:[join(staged.tenant,'studies/one-world-play/ssr.mjs')],bundle:true,write:false,format:'iife',globalName:'SSR',platform:'browser',target:'es2022',jsx:'automatic',define:{'process.env.NODE_ENV':'"production"',__PROJECTION_WORKER__:'""'}})
 const {render:rawRender,study:s}=vm.runInThisContext('(function(){'+outputFiles[0].text+';return SSR})()')
 const render=()=>rawRender().replace(/<!--.*?-->/g,'')
 let html=render();assert.ok(html.includes('both P&amp;L and risk receipts by the New York close'));assert.equal((html.match(/id="prediction"/g)||[]).length,1);assert.ok(!html.includes('The close is blocked'));assert.ok(!html.includes('17:32'));assert.ok(!html.includes('class="pane'));assert.ok(!html.includes('Arrangement'));assert.ok(html.includes('Your prediction before revealing the record'));assert.ok(!html.includes('Risk calculated'));assert.ok(!html.includes('Read as'));checks.push('opening rendered without private cause or wider-role controls')
 s.predict('script');s.setRole('a','observer');s.seek('a',1352);const observer=render().replaceAll('run-51/hard@1','trial');s.setTrial('a','withheld');assert.equal(render().replaceAll('run-55/hard@1','trial'),observer);checks.push('observer DOM, text and geometry do not disclose the hidden scenario label');s.setTrial('a','baseline');s.setRole('a','record');s.seek('a',1352);html=render();assert.ok(html.includes('Risk calculated'));assert.ok(html.includes('7 Mar 2026'));assert.ok(html.includes('6 Mar 2026'));assert.ok(html.includes('Supported elapsed time'));checks.push('record rendering contains only supported mechanism and both dates')
 s.act({type:'split',pane:'a',id:'b'});s.act({type:'mode',pane:'a',coordinate:'time',mode:'pinned'});s.act({type:'perspective',pane:'b',perspective:'responsibility'});html=render();assert.ok(html.includes('Visit B'));assert.ok(html.includes('GROUPED BY RESPONSIBILITY'));assert.ok(html.includes('panes dual'));checks.push('dual responsibility rendering')
 s.producer('b');html=render();assert.ok(html.includes('RELATIONSHIP MAP'));assert.ok(html.includes('producer →'));checks.push('systems geometry and actionable producer route')
 s.act({type:'camera',pane:'b',camera:'text'});html=render();assert.ok(html.includes('text-scene'));assert.ok(html.includes('Ordered evidence'));checks.push('text equivalent rendering')
 s.builder('b');html=render();assert.ok(html.includes('The build chain'));assert.ok(html.includes('No clock mapping is claimed'));checks.push('Builder catalogue rendering')
 s.restore(s.save());html=render();assert.ok(html.includes('Reopen local evidence'));assert.ok(!html.includes('class="timeline"'));assert.ok(!html.includes('Risk calculated'));checks.push('saved layout renders no retained evidence')
 const css=await readFile(join(study,'style.css'),'utf8');assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);assert.match(css,/:focus-visible/);assert.match(css,/@media\(max-width:650px\)/);checks.push('declared reduced-motion, focus and narrow-width styles present (not visual verification)')
 function rgb(h){return h.match(/\w\w/g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)}
 function luminance(h){const [r,g,b]=rgb(h);return .2126*r+.7152*g+.0722*b}
 const contrast=[]
 for(const [fg,bg] of [['203c3d','f7f6f0'],['526b68','f7f6f0'],['ffffff','235f5a'],['b34e26','fffef9'],['526b68','f0f3ed'],['4d6962','fafbf7']]){const a=luminance(fg),b=luminance(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);contrast.push({fg,bg,ratio});assert.ok(ratio>=4.5,`${fg} on ${bg}: ${ratio}`)}
 checks.push('six declared text colour pairs exceed 4.5:1')
 await writeEvidence(join(study,'evidence/render.json'),JSON.stringify({started,finished:new Date().toISOString(),checks,contrast,limit:'Server rendering and static colour mathematics. Browser focus, measured layout, assistive technology and visual quality remain unobserved.'},null,2)+'\n');console.log(checks.length,'render/static checks passed')
}finally{await staged.close()}
