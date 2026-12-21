import fs from 'node:fs';
fs.mkdirSync('public/bible',{recursive:true});
for(const [lang,prefix,min] of [['greek','G',5500],['hebrew','H',8500]]){
 const path='public/bible/strongs-'+prefix+'.json';
 if(fs.existsSync(path))continue;
 try{
  const res=await fetch('https://raw.githubusercontent.com/openscriptures/strongs/master/'+lang+'/strongs-'+lang+'-dictionary.js',{signal:AbortSignal.timeout(25000)});
  if(!res.ok)throw Error('HTTP '+res.status);
  const src=await res.text(),start=src.indexOf('{',src.indexOf('var strongs')),end=src.lastIndexOf('};');
  const parsed=JSON.parse(src.slice(start,end+1));
  if(Object.keys(parsed).length<min)throw Error('Incomplete dictionary');
  fs.writeFileSync(path,JSON.stringify(parsed));console.log('Strong’s '+lang+': '+Object.keys(parsed).length+' entries');
 }catch(e){console.warn('Strong’s dictionary unavailable at build; online lexicon will be used:',e.message)}
}
