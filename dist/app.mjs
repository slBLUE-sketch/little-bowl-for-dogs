import {courseReference,generalCoefficient,calculateFeeding,estimateME,calculateMixed,toKcalPerKg} from './calculations.mjs';
const $=id=>document.getElementById(id);
const sizes={small:'小型犬',medium:'中型犬',large:'大型犬',giant:'巨型犬',unknown:'体型不确定'};
const stages={early:'4月龄前 · 已断奶幼犬',late:'4～10月龄 · 已断奶幼犬',older:'超过10月龄 · 尚未成年',adult:'已成年犬',unweaned:'未断奶幼犬',special:'特殊生命阶段或健康状态'};
const format=(n,d=1)=>Number(n).toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
const coeff=n=>format(n,6).replace(/\.?0+$/,'');
const size=()=>document.querySelector('input[name="size"]:checked').value;
const group=age=>age<4?'early':age<=10?'late':'older';
let reference=null, lastResult=null, estimate=null, foodId=0;
let foods=[{id:++foodId,name:'干粮',energy:'4000',percent:'80'},{id:++foodId,name:'湿粮',energy:'1000',percent:'20'}];
function getReference(){
  if($('mode').value!=='course'||!['early','late'].includes($('stage').value))return null;
  try{return courseReference(size(),$('age').value);}catch{return null;}
}
function configureCoefficient(reset=true){
  const mode=$('mode').value,stage=$('stage').value;
  reference=getReference();
  $('adult-status-field').hidden=stage!=='adult';
  $('coefficient-slider').hidden=mode!=='course'||!reference;
  $('coefficient').disabled=mode==='general'||(mode==='course'&&!reference);
  $('coefficient').removeAttribute('max');$('coefficient').min='0';
  if(mode==='general'){
    $('mode-note').textContent='有公开来源的通用初始估算系数（Merck）。仅作喂养起点，不是固定标准。';
    $('reference-badge').textContent='通用参考';
    $('coefficient-help').textContent='根据实际生长阶段匹配；如需调整，请选择完全自定义模式。';
    try{$('coefficient').value=generalCoefficient(stage==='adult'?'adult':'puppy',$('age').value,$('adult-status').value);}catch{$('coefficient').value='';}
  }else if(mode==='course'){
    $('mode-note').textContent='宠物营养课程参考参数 · 用户提供，出处待核实。仅适用于健康、已断奶且符合所列月龄的幼犬。';
    $('reference-badge').textContent=reference?`${coeff(reference.min)}～${coeff(reference.max)}`:'暂无适用区间';
    $('coefficient-help').textContent='中值仅为便于计算的初始值，并非适合所有犬只的唯一食量。滑动或输入可调整区间内系数。';
    if(reference){
      $('coefficient-slider').min=reference.min;$('coefficient-slider').max=reference.max;
      $('coefficient').min=reference.min;$('coefficient').max=reference.max;
      if(reset){$('coefficient').value=reference.midpoint;$('coefficient-slider').value=reference.midpoint;}
    }else{$('coefficient').value='';}
  }else{
    $('mode-note').textContent='用户自定义参数，不受课程参考区间限制。请结合专业意见选择有效的正数。';
    $('reference-badge').textContent='用户自定义';
    $('coefficient-help').textContent='可输入任意有效正数，支持小数；自定义模式没有预设参考区间。';
    if(reset)$('coefficient').value=lastResult?.factor||3;
  }
  update();
}
function ensureAgeStage(){
  const age=Number($('age').value);
  if(['early','late','older'].includes($('stage').value)&&$('age').value!==''&&Number.isFinite(age)&&age>0){
    const next=group(age),changed=next!==$('stage').value;
    $('stage').value=next;return changed;
  }return false;
}
function update(){
  const stage=$('stage').value,mode=$('mode').value;
  $('result-context').textContent=`${sizes[size()]} · ${stages[stage]}`;
  $('main-error').hidden=true;$('result-title').closest('.result-card').classList.remove('invalid-state');
  try{
    if(stage==='unweaned')throw Error('普通喂食计算不适用于未断奶幼犬。请向兽医或专业宠物营养师咨询断奶前的喂养方案。');
    if(stage==='special')throw Error('妊娠、哺乳、患病或特殊饮食管理不适用普通预设系数，请咨询兽医或专业宠物营养师。');
    const age=Number($('age').value);
    if(!$('age').value||!Number.isFinite(age)||age<=0)throw Error('请填写有效的正数月龄。');
    if(mode==='course'&&!reference){
      if(stage==='adult')throw Error('课程参考区间仅适用于幼犬。请使用通用成年犬模式或完全自定义模式。');
      if(age>10)throw Error('超过10月龄仍可能处于生长期，本课程尚无相应参数。请选择通用幼犬模式（2.0）或完全自定义模式，不会自动套用成年犬系数。');
      throw Error('体型不确定时，没有对应的课程参考区间。请选择预计成年体型，或使用通用模式／完全自定义模式。');
    }
    const factor=Number($('coefficient').value);
    if(reference&&(factor<reference.min||factor>reference.max))throw Error(`课程系数须在 ${coeff(reference.min)}～${coeff(reference.max)} 内；如需超出区间，请切换完全自定义模式。`);
    const result=calculateFeeding({weight:$('weight').value,coefficient:$('coefficient').value,foodEnergy:$('food-energy').value,unit:$('energy-unit').value,meals:$('meals').value,range:reference});
    lastResult={...result,factor};
    $('daily-grams').textContent=format(result.dailyGrams);$('per-meal').textContent=format(result.perMeal);
    $('grams-range').textContent=result.gramsRange?`${format(result.gramsRange[0])}～${format(result.gramsRange[1])} g / 天`:'此模式无预设范围';
    $('rer').textContent=`${format(result.rer)} kcal / 天`;
    $('daily-me').textContent=`${format(result.me)} kcal / 天`;
    $('selected-coefficient').textContent=coeff(factor)+(mode==='custom'?' · 自定义':'');
    $('coefficient-range').textContent=reference?`${coeff(reference.min)}～${coeff(reference.max)}`:'无预设参考区间';
    $('me-range').textContent=result.meRange?`${format(result.meRange[0])}～${format(result.meRange[1])} kcal / 天`:'无预设参考范围';
    $('result-note').textContent=reference?'区间是课程参考，中值只是计算起点。请结合生长曲线、体况与日常观察，逐步调整。':'这是一份初始参考，不是固定食量。本模式不提供预设上下限，请结合生长曲线、体况与日常观察调整。';
    $('copy-result').disabled=false;
  }catch(e){
    lastResult=null;$('main-error').hidden=false;$('main-error').textContent=e.message;
    $('result-title').closest('.result-card').classList.add('invalid-state');$('copy-result').disabled=true;
    $('result-note').textContent='请先确认适用范围并填写有效输入；当前不生成喂食量估算。';
  }
  $('action-status').textContent='';$('copy-fallback').hidden=true;updateMixed();
}
$('feeding-form').addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('input[name="size"]').forEach(input=>input.addEventListener('change',()=>configureCoefficient(true)));
$('age').addEventListener('input',()=>{const changed=ensureAgeStage();const eligibilityChanged=Boolean(reference)!==Boolean(getReference());configureCoefficient(changed||eligibilityChanged);});
$('stage').addEventListener('change',()=>{
  const stage=$('stage').value,age=Number($('age').value);
  if(['early','late','older'].includes(stage)&&(!age||group(age)!==stage))$('age').value={early:3,late:6,older:11}[stage];
  configureCoefficient(true);
});
$('adult-status').addEventListener('change',()=>configureCoefficient(true));
$('mode').addEventListener('change',()=>configureCoefficient(true));
$('coefficient-slider').addEventListener('input',()=>{$('coefficient').value=$('coefficient-slider').value;update();});
$('coefficient').addEventListener('input',()=>{if(reference)$('coefficient-slider').value=$('coefficient').value;update();});
['weight','food-energy','meals'].forEach(id=>$(id).addEventListener('input',update));
let previousUnit='kg';
$('energy-unit').addEventListener('change',()=>{
  try{const kg=toKcalPerKg($('food-energy').value,previousUnit);$('food-energy').value=kg/({kg:1,'100g':10,g:1000}[$('energy-unit').value]);}catch{}
  previousUnit=$('energy-unit').value;update();
});
$('unknown-me').addEventListener('click',()=>{$('estimator').open=true;$('estimator').scrollIntoView({behavior:'smooth',block:'start'});$('protein').focus({preventScroll:true});});
$('estimator').addEventListener('toggle',()=>{$('unknown-me').setAttribute('aria-expanded',String($('estimator').open));});
function updateEstimate(){
  try{
    estimate=estimateME(Object.fromEntries(['protein','fat','fiber','moisture','ash'].map(id=>[id,$(id).value])));
    $('estimate-result').textContent=`估算 NFE：${format(estimate.nfe)}% ｜ 食品 ME：${format(estimate.kcalKg)} kcal/kg ｜ 每克：${format(estimate.kcalG,3)} kcal/g`;
    $('estimate-result').classList.remove('invalid');$('apply-me').disabled=false;
  }catch(e){estimate=null;$('estimate-result').textContent=e.message;$('estimate-result').classList.add('invalid');$('apply-me').disabled=true;}
}
['protein','fat','fiber','moisture','ash'].forEach(id=>$(id).addEventListener('input',updateEstimate));
$('apply-me').addEventListener('click',()=>{if(!estimate)return;$('food-energy').value=estimate.kcalKg;$('energy-unit').value='kg';previousUnit='kg';update();$('food-energy').focus();$('food-energy').scrollIntoView({behavior:'smooth',block:'center'});$('action-status').textContent='已应用食品代谢能估算值；厂家可靠数据优先。';});
function renderFoods(){
  $('mixed-foods').replaceChildren();
  for(const food of foods){
    const row=document.createElement('div');row.className='mixed-row';
    for(const [key,title,type] of [['name','食品名称','text'],['energy','代谢能 kcal/kg','number'],['percent','热量占比 %','number']]){
      const label=document.createElement('label');label.className='field';label.textContent=title;
      const input=document.createElement('input');input.type=type;input.value=food[key];input.id=`food-${food.id}-${key}`;
      if(type==='number'){input.min='0';input.step='any';input.inputMode='decimal';if(key==='percent')input.max='100';}else input.maxLength=80;
      input.addEventListener('input',()=>{food[key]=input.value;updateMixed();});label.append(input);row.append(label);
    }
    const remove=document.createElement('button');remove.type='button';remove.className='remove-food';remove.textContent='×';remove.setAttribute('aria-label',`移除${food.name||'这项食品'}`);
    remove.addEventListener('click',()=>{foods=foods.filter(x=>x.id!==food.id);renderFoods();updateMixed();});row.append(remove);$('mixed-foods').append(row);
  }
}
function updateMixed(){
  const total=foods.reduce((sum,f)=>sum+(f.percent.trim()!==''&&Number.isFinite(Number(f.percent))?Number(f.percent):0),0);
  $('mixed-total').textContent=`热量占比合计：${format(total)}%`;
  $('mixed-total').classList.toggle('invalid',Math.abs(total-100)>1e-8);
  $('mixed-result').replaceChildren();
  try{
    if(!lastResult)throw Error('请先完成有效的主计算，再分配每日热量。');
    const mixed=calculateMixed(lastResult.me,foods);
    if(!mixed.isComplete){const warning=document.createElement('p');warning.className='invalid';warning.textContent='占比合计须为100%。以下是当前分配的部分结果，请调整后再使用。';$('mixed-result').append(warning);}
    for(const item of mixed.items){const line=document.createElement('div');line.className='mix-item';const name=document.createElement('span'),amount=document.createElement('span');name.textContent=item.name;amount.textContent=`${format(item.grams)} g / 天 · ${format(item.kcal)} kcal`;line.append(name,amount);$('mixed-result').append(line);}
  }catch(e){$('mixed-result').textContent=e.message;}
}
$('add-food').addEventListener('click',()=>{foods.push({id:++foodId,name:'',energy:'',percent:''});renderFoods();updateMixed();$('mixed-foods').lastElementChild.querySelector('input').focus();});
function resultText(){
  if(!lastResult)return '';
  const r=lastResult;
  return ['小狗饭碗 · 初始喂养参考',`${sizes[size()]}｜${stages[$('stage').value]}｜当前体重 ${$('weight').value} kg`, `计算模式：${$('mode').selectedOptions[0].textContent}`,`当前系数：${coeff(r.factor)}`,`参考系数区间：${reference?`${coeff(reference.min)}～${coeff(reference.max)}`:'无预设参考区间'}`,`RER：${format(r.rer)} kcal/天`,`每日能量需求：${format(r.me)} kcal`,r.meRange?`每日能量参考范围：${format(r.meRange[0])}～${format(r.meRange[1])} kcal`:'每日能量参考范围：无预设范围',`食品代谢能：${$('food-energy').value} kcal/${$('energy-unit').value}`,`每日食品量：${format(r.dailyGrams)} g`,r.gramsRange?`每日食品量参考范围：${format(r.gramsRange[0])}～${format(r.gramsRange[1])} g`:'每日食品量参考范围：无预设范围',`每日 ${$('meals').value} 餐，平均每餐 ${format(r.perMeal)} g`,reference?'课程参考参数，出处待核实；中值仅是初始参考。':'通用／自定义参数仅是初始参考。','仅适用于健康、已断奶犬只；请结合生长曲线、BCS、健康状态及专业意见调整。',location.origin+location.pathname].join('\n');
}
async function copy(text,message){
  try{await navigator.clipboard.writeText(text);$('action-status').textContent=message;}
  catch{$('copy-fallback').hidden=false;$('copy-text').value=text;$('copy-text').focus();$('copy-text').select();$('action-status').textContent='浏览器未允许自动复制，请手动复制下方文字。';}
}
$('copy-result').addEventListener('click',()=>copy(resultText(),'计算结果已复制。'));
$('share').addEventListener('click',async()=>{const url=location.origin+location.pathname;if(navigator.share){try{await navigator.share({title:'小狗饭碗 · Little Doggy Bowl',text:'今天也要好好吃饭呀！犬只喂食量初始估算工具。',url});$('action-status').textContent='已打开系统分享。';return;}catch(e){if(e.name==='AbortError')return;}}await copy(url,'网站链接已复制，不包含你填写的数据。');});
$('reset').addEventListener('click',()=>{
  $('feeding-form').reset();previousUnit='kg';$('estimator').open=false;$('mixed-tool').open=false;
  ['protein','fat','fiber','moisture','ash'].forEach(id=>$(id).value='');estimate=null;$('estimate-result').textContent='填写全部五项营养成分后，显示估算结果。';$('estimate-result').classList.remove('invalid');$('apply-me').disabled=true;
  foods=[{id:++foodId,name:'干粮',energy:'4000',percent:'80'},{id:++foodId,name:'湿粮',energy:'1000',percent:'20'}];renderFoods();configureCoefficient(true);$('action-status').textContent='已恢复初始参考值。';
});
document.querySelector('a[href="#bcs"]').addEventListener('click',()=>{$('bcs').open=true;});
renderFoods();configureCoefficient(true);
