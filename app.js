'use strict';
const by=(id)=>document.getElementById(id);
const form=by('calc'),photo=by('photo'),picture=by('car-photo'),status=by('photo-status'),stage=by('image-stage'),mark=by('mark');
const preview=by('preview'), result=by('result'),err=by('form-error');
const fields=['detail','damage','size','paint'];
let url=null, generation=0, ready=false, drag=null;
function hideResult(){result.hidden=true;err.textContent='';}
function clearMark(){mark.hidden=true;by('clear').hidden=true;}
function show(src,message,example=false){
 const version=++generation; ready=false;preview.hidden=true;clearMark();hideResult();
 status.textContent='Открываем фото…';
 const loader=new Image();
 loader.onload=()=>{if(version!==generation)return;picture.src=src;preview.hidden=false;ready=true;status.textContent=message;
  if(example){by('detail').value='wing';by('damage').value='dent';by('size').value='medium';by('paint').value='no';}
 };
 loader.onerror=()=>{if(version===generation)status.textContent='Не удалось прочитать фото. Попробуйте другой JPG, PNG или WebP.';};
 loader.src=src;
}
function resetURL(){if(url){URL.revokeObjectURL(url);url=null;}}
photo.addEventListener('change',()=>{
 const f=photo.files[0];if(!f)return;
 resetURL();generation++;ready=false;preview.hidden=true;clearMark();hideResult();
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12*1024*1024||!f.size){
  status.textContent='Выберите JPG, PNG или WebP размером до 12 МБ.';photo.value='';return;
 }
 url=URL.createObjectURL(f);show(url,'Фото открыто на вашем устройстве.');
});
by('sample').addEventListener('click',()=>{resetURL();photo.value='';show('sample.webp','Демо: крыло с вмятиной и царапинами. Поля заполнены для примера.',true);});
document.querySelectorAll('[data-detail]').forEach(a=>a.addEventListener('click',()=>{by('detail').value=a.dataset.detail;by('damage').value=a.dataset.damage;hideResult();}));
fields.forEach(id=>by(id).addEventListener('change',hideResult));
const clamp=n=>Math.min(1,Math.max(0,n));
function position(e){
 const b=stage.getBoundingClientRect();
 return {x:clamp((e.clientX-b.left)/b.width),y:clamp((e.clientY-b.top)/b.height)};
}
function draw(a,b){
 mark.hidden=false;mark.style.left=Math.min(a.x,b.x)*100+'%';mark.style.top=Math.min(a.y,b.y)*100+'%';
 mark.style.width=Math.abs(a.x-b.x)*100+'%';mark.style.height=Math.abs(a.y-b.y)*100+'%';
}
stage.addEventListener('pointerdown',e=>{if(e.button!==0||drag||!ready)return;drag={id:e.pointerId,start:position(e)};stage.setPointerCapture(e.pointerId);draw(drag.start,drag.start);});
stage.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)draw(drag.start,position(e));});
stage.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const b=position(e),a=drag.start;drag=null;if(Math.abs(a.x-b.x)<.015||Math.abs(a.y-b.y)<.015){clearMark();return;}draw(a,b);by('clear').hidden=false;});
stage.addEventListener('pointercancel',()=>{drag=null;clearMark();});
by('clear').addEventListener('click',clearMark);
const fmt=new Intl.NumberFormat('ru-RU');
form.addEventListener('submit',e=>{
 e.preventDefault();hideResult();
 if(!ready){err.textContent='Сначала выберите своё фото или нажмите «Загрузить пример».';return;}
 const data=Object.fromEntries(fields.map(id=>[id,by(id).value]));
 const estimate=RepairEstimate.estimate(data);
 if(!estimate||estimate.error){err.textContent=estimate?.error||'Проверьте выбранные параметры.';return;}
 by('range').textContent=fmt.format(estimate.low)+'–'+fmt.format(estimate.high)+' ₽';
 by('summary').textContent=fields.slice(0,3).map(id=>by(id).selectedOptions[0].textContent).join(' · ');
 result.hidden=false;result.focus();
});
