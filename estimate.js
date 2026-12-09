(function(root){
const bases={scratch:[4500,8500],dent:[5000,10500],crack:[7000,12500],rust:[8500,16000]};
const part={bumper:1,wing:1,door:1.13,hood:1.28,sill:1.3};
const extent={small:1,medium:1.28,large:1.65};
function estimate({detail,damage,size,paint}) {
 if(!Object.hasOwn(bases,damage)||!Object.hasOwn(part,detail)||!Object.hasOwn(extent,size)||!['yes','no','unknown'].includes(paint)) return null;
 if(damage==='crack'&&detail!=='bumper') return {error:'Трещину пластика в демо считаем только для бампера. Для трещины на другой детали нужен осмотр.'};
 if(damage==='rust'&&detail==='bumper') return {error:'Для пластикового бампера выберите видимое повреждение. Если ржавчина рядом, укажите металлическую деталь.'};
 const add=damage==='dent'&&paint==='no'?[3500,6500]:damage==='dent'&&paint==='unknown'?[0,4500]:[0,0];
 const v=bases[damage].map((x,i)=>(x+add[i])*part[detail]*extent[size]);
 return {low:Math.floor(v[0]/500)*500,high:Math.ceil(v[1]/500)*500};
}
root.RepairEstimate={estimate};
})(globalThis);
