// Keep the summary and the full comparison on the same table. It never fills the inquiry.
const cafeComparison=(()=>{
 const scene=$('#criteria'),report=$('#report'),picker=$('#switch'),tablePicker=$('#compareChoice');
 const maps=$$('.maps img'),cells=$$('.cafe strong'),volumes=$$('.volume');
 const area=report.querySelector('.tablearea'),rows=area.querySelector('tbody').rows;
 const headings=Array.from(rows,r=>r.cells[0]);
 const baseRow=i=>[rows[i].cells[1].textContent,rows[i].cells[2].textContent];
 const profiles=[
  {
   lead:$('#report .lead').textContent, group:'시 전체를',choice:'B',districts:baseRow(1),
   query:headings[2].firstChild.nodeValue, counts:baseRow(2),views:baseRow(3),
   metric:2,summary:'학교 근처에 사는 회원이 많고, ',line:'아이 안경을 묻는 글도 더 자주 올라옵니다.',
   reason:$('#report .answer p').textContent
  },
  {
   lead:'가온역 근처 안경원에서 업무용 누진렌즈를 소개합니다. 역 주변에서 일하는 직장인들의 카페와 인근 아파트 입주민 카페를 비교해 봤습니다.',
   group:'역 주변에서',choice:'A',districts:['역 주변 업무 지구','인근 아파트'],
   query:'모니터용 안경 질문',counts:['11건','1건'],views:['560회','240회'],
   metric:2,summary:'A 카페에는 매장 근처로 출근하는 분들이 모입니다.',
   reason:'A 카페에는 매장 근처로 출근하는 분들이 모입니다. 모니터용 안경을 묻는 글도 많습니다. 월 제휴비와 게시 횟수를 확인하고, 글에는 직장인들이 점심시간에 방문할 수 있는지 안내하겠습니다.'
  },
  {
   lead:'강변 자전거길 입구의 안경원에서 도수 고글을 알리려고 합니다. 전국 자전거 카페와 근처 강변에서 자주 모이는 동호회를 비교해 봤습니다.',
   group:'전국 자전거 카페와',choice:'B',districts:['전국','매장 앞 강변'],
   query:'도수 고글 질문',counts:['16건','5건'],views:['1,280회','370회'],
   metric:1,summary:'헬멧을 쓰고 고글을 고르려면 매장을 직접 방문해야 합니다.',
   reason:'A 카페의 조회 수가 더 높습니다. 다만 헬멧을 쓰고 고글을 고르려면 매장을 직접 방문해야 합니다. 매장 앞에서 정기적으로 모이는 B 카페에 고글을 직접 써 볼 수 있다고 알리겠습니다.'
  }
 ];
 let item=0,metric=2,observer;
 const stops=headings.map((_,i)=>{
  const button=document.createElement('button');
  button.type='button';button.onclick=()=>plot(i);
  $('.stops').appendChild(button);
  return button
 });
 function plot(index,animate=true,choice=false){
  metric=(index+rows.length)%rows.length;
  const head=headings[metric],pair=baseRow(metric);
  $('.datum').innerHTML=head.innerHTML;
  scene.dataset.unit=metric;
  for(const row of rows)row.toggleAttribute('data-focus',row===rows[metric]);
  cells.forEach((node,i)=>{
   volumes[i].textContent=metric===0?'':rows[0].cells[i+1].textContent;
   const match=pair[i].match(/^([\d,]+)(.*)$/);
   if(match){
    const num=document.createElement('b');num.textContent=match[1];
    node.replaceChildren(num,match[2])
   }else node.textContent=pair[i]
  });
  stops.forEach((node,i)=>{
   node.setAttribute('aria-pressed',i===metric);
   node.setAttribute('aria-label',headings[i].firstChild.nodeValue);
   node.title=headings[i].firstChild.nodeValue
  });
  $('#comparisonStatus').textContent=[picker.value,head.textContent,'A 카페 '+pair[0],'B 카페 '+pair[1],$('.choice').textContent].join(', ');
  observer?.(item,choice,animate&&!low&&!report.open);
  if(animate&&!low&&!report.open){
   gsap.fromTo('.cafe strong,.datum',{opacity:.20},{opacity:1,duration:.24,overwrite:true,ease:'sine.out',clearProps:'opacity'})
  }
 }
 function setCopy(node,text,group,style){
  const start=group?text.indexOf(group):-1;
  if(start<0){node.textContent=text;return}
  const span=document.createElement('span');
  span.className=style;
  span.textContent=group;
  node.replaceChildren(text.slice(0,start),span,text.slice(start+group.length))
 }
 function choose(index,animate=true){
  item=index;
  const data=profiles[index];
  picker.selectedIndex=tablePicker.selectedIndex=index;
  $('#scope span').textContent=picker.value;
  area.dataset.pick=scene.dataset.side=data.choice;
  $('#report caption').textContent=picker.value+' 광고를 위한 가상 카페 비교';
  setCopy($('#report .lead'),data.lead,data.group,'keep');
  [data.districts,data.counts,data.views].forEach((pair,n)=>{
   pair.forEach((value,k)=>rows[n+1].cells[k+1].textContent=value)
  });
  headings[2].firstChild.nodeValue=data.query;
  setCopy($('#basis'),data.summary+(data.line||''),data.line,'reason-line');
  $('.choice').textContent=$('#report .answer span').textContent=data.choice+' 카페부터 알아보겠습니다.';
  $('#report .answer p').textContent=data.reason;
  maps.forEach((img,i)=>img.classList.toggle('selected',index===i));
  if(report.open)printMap();
  plot(data.metric,animate,true)
 }
 function printMap(){
  $('.map-print').replaceChildren(maps[item].cloneNode())
 }
 function open(){
  printMap();
  const opener=$('#criteria .read');
  report.addEventListener('close',()=>opener.focus({preventScroll:true}),{once:true});
  sounds.pulse('paper');
  report.showModal();report.scrollTop=0;
  if(!low)report.animate([{opacity:0},{opacity:1}],{duration:220,easing:'ease-out'})
 }
 function step(delta){plot(metric+delta)}
 $$('[data-dir]').forEach(node=>node.onclick=()=>step(Number(node.dataset.dir)));
 picker.onchange=()=>choose(picker.selectedIndex);
 tablePicker.onchange=()=>choose(tablePicker.selectedIndex);
 $('#report .dismiss').onclick=()=>report.close();
 report.onclick=e=>{if(e.target===report)report.close()};
 choose(0,false);
 function watch(fn){observer=fn;fn(item,true,false)}
 return {open,step,choose,plot,watch}
})();
