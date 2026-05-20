// js/order.js — ฟอร์มสั่งงาน

const SPECS={
  cnc:[{k:'ขนาดสูงสุด',v:'300×200×100 mm'},{k:'ความละเอียด',v:'±0.05 mm',tag:true},{k:'วัสดุ',v:'Al 6061/7075, POM, Nylon'},{k:'ไฟล์',v:'.STEP/.STP'},{k:'เวลาผลิต',v:'3–7 วัน'},{k:'พื้นผิว',v:'As-machined/Anodize'}],
  print:[{k:'ขนาดสูงสุด',v:'220×220×250 mm'},{k:'ความละเอียด',v:'0.1–0.3 mm',tag:true},{k:'วัสดุ',v:'PLA+,PETG,ABS,Resin'},{k:'ไฟล์',v:'.STL'},{k:'เวลาผลิต',v:'1–3 วัน'},{k:'พื้นผิว',v:'FDM/SLA Resin'}]
};
let selectedService=null, itemCount=0;

function selectService(type){
  selectedService=type;
  document.getElementById('srv-cnc').classList.toggle('active',type==='cnc');
  document.getElementById('srv-3dp').classList.toggle('active',type==='3dprint');
  const hint=document.getElementById('file-type-hint');
  if(hint){ hint.style.display='block'; hint.innerHTML=type==='cnc'?'📋 กรุณาอัปโหลดไฟล์ <strong>.step</strong> สำหรับงาน CNC':'📋 กรุณาอัปโหลดไฟล์ <strong>.stl</strong> สำหรับงาน 3D Printing'; }
  const key=type==='cnc'?'cnc':'print';
  document.getElementById('spec-grid').innerHTML=SPECS[key].map(s=>'<div class="spec-item"><span class="spec-key">'+s.k+'</span>'+(s.tag?'<span class="spec-tag">'+s.v+'</span>':'<span class="spec-val">'+s.v+'</span>')+'</div>').join('');
  document.getElementById('spec-panel').classList.add('visible');
  updateEmptyState(); updateSteps();
}
function updateEmptyState(){
  const es=document.getElementById('empty-state');
  if(!es) return;
  const hasFiles=document.getElementById('item-list').children.length>0;
  es.classList.toggle('visible',!!selectedService&&!hasFiles);
}
function updateSteps(){
  const hasSvc=!!selectedService;
  const hasFiles=document.getElementById('item-list').children.length>0;
  const n=document.getElementById('cust-name'), c=document.getElementById('cust-contact');
  const hasContact=n&&c&&n.value.trim()&&c.value.trim();
  const steps=['step-1','step-2','step-3','step-4'].map(id=>document.getElementById(id));
  const lines=document.querySelectorAll('.step-line');
  const states=[hasSvc?'done':'active',hasSvc?(hasFiles?'done':'active'):'',hasFiles?(hasContact?'done':'active'):'',hasContact?'active':''];
  steps.forEach((s,i)=>{ if(!s) return; s.classList.remove('done','active'); if(states[i]) s.classList.add(states[i]); if(lines[i]) lines[i].style.background=states[i]==='done'?'var(--accent)':'var(--border)'; });
}
function validateField(id,type,force=false){
  const el=document.getElementById(id);
  const wrap=el?.closest('.field-wrap');
  if(!el||!wrap) return true;
  const val=el.value.trim(); let ok=true;
  const dirty=force||val.length>0;
  if(type==='name') ok=val.length>=2;
  else if(type==='contact') ok=val.length>=6;
  else if(type==='email') ok=!val||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  if(dirty){ wrap.classList.toggle('has-error',!ok); wrap.classList.toggle('is-valid',ok&&val.length>0); }
  updateSteps(); return ok;
}
function handleDrag(e,on){ e.preventDefault(); document.getElementById('upload-zone').classList.toggle('dragover',on); }
function handleDrop(e){
  e.preventDefault(); document.getElementById('upload-zone').classList.remove('dragover');
  if(!selectedService){ showToast('error','เลือกบริการก่อน',''); return; }
  Array.from(e.dataTransfer.files).forEach(f=>{ if(/\.(stl|step|stp)$/i.test(f.name)) processFile(f); });
}
function addItem(e){ const f=e.target.files[0]; if(!f) return; if(!selectedService){ showToast('error','เลือกบริการก่อน',''); e.target.value=''; return; } processFile(f); e.target.value=''; }
function processFile(file){
  itemCount++;
  const id='item-'+itemCount;
  const svc=selectedService==='cnc'?'CNC MILLING':'3D PRINTING';
  const mats=selectedService==='cnc'?'<option>Al 6061</option><option>Al 7075</option><option>Delrin (POM)</option><option>Nylon PA6</option>':'<option>PLA+</option><option>PETG</option><option>ABS</option><option>Resin (SLA)</option>';
  const card=document.createElement('div');
  card.className='order-item-card'; card.id=id;
  card.innerHTML='<div class="card-header"><span class="service-badge">'+svc+'</span><button class="delete-btn" onclick="removeCard(\''+id+'\')">🗑 ลบ</button></div>'
    +'<p class="item-filename">'+file.name+' <span style="font-size:12px;font-weight:400;color:var(--text-muted);">'+(file.size/1048576).toFixed(1)+' MB</span></p>'
    +'<div class="item-fields"><div><label class="field-label">วัสดุ</label><select class="input-box">'+mats+'</select></div>'
    +'<div><label class="field-label">จำนวน</label><input type="number" class="input-box" value="1" min="1"></div></div>'
    +'<div><label class="field-label">หมายเหตุ</label><input type="text" class="input-box" placeholder="ความต้องการพิเศษ..."></div>';
  document.getElementById('item-list').appendChild(card);
  updateEmptyState(); updateSteps();
  showToast('success','เพิ่มไฟล์แล้ว',file.name);
}
function removeCard(id){
  const c=document.getElementById(id);
  if(c){ c.style.cssText='opacity:0;transform:translateY(8px);transition:.25s;'; setTimeout(()=>{ c.remove(); updateEmptyState(); updateSteps(); },260); }
}
function handleSubmit(){
  if(!validateField('cust-name','name',true)||!validateField('cust-contact','contact',true)||!validateField('cust-email','email',true)){ showToast('error','กรุณากรอกข้อมูลให้ครบ',''); return; }
  if(document.getElementById('item-list').children.length===0){ showToast('error','กรุณาอัปโหลดไฟล์อย่างน้อย 1 ไฟล์',''); return; }
  openSummaryModal();
}
function openSummaryModal(){
  const name=document.getElementById('cust-name').value.trim();
  const contact=document.getElementById('cust-contact').value.trim();
  const email=document.getElementById('cust-email').value.trim();
  const files=[...document.querySelectorAll('.item-filename')].map(e=>e.textContent.trim());
  document.getElementById('summary-list').innerHTML=[
    '<div class="summary-row"><span class="s-name">บริการ</span><span class="s-val">'+(selectedService==='cnc'?'CNC Milling':'3D Printing')+'</span></div>',
    '<div class="summary-row"><span class="s-name">ไฟล์ทั้งหมด</span><span class="s-val">'+files.length+' ไฟล์</span></div>',
    '<div class="summary-row"><span class="s-name">ชื่อ</span><span class="s-val">'+name+'</span></div>',
    '<div class="summary-row"><span class="s-name">เบอร์ / Line</span><span class="s-val">'+contact+'</span></div>',
    email?'<div class="summary-row"><span class="s-name">อีเมล</span><span class="s-val">'+email+'</span></div>':''
  ].join('');
  document.getElementById('summary-modal').classList.add('open');
}
function closeModal(){ document.getElementById('summary-modal').classList.remove('open'); }
function confirmSubmit(){
  const btn=document.getElementById('confirm-btn');
  btn.classList.add('loading');
  setTimeout(()=>{
    btn.classList.remove('loading');
    closeModal();
    showToast('success','ส่งข้อมูลสำเร็จ!','ทีมงานจะติดต่อกลับภายใน 24 ชั่วโมง',6000);
    document.getElementById('item-list').innerHTML='';
    ['cust-name','cust-contact','cust-email'].forEach(id=>{ const el=document.getElementById(id); if(el) el.value=''; });
    selectedService=null;
    document.getElementById('srv-cnc').classList.remove('active');
    document.getElementById('srv-3dp').classList.remove('active');
    updateEmptyState(); updateSteps();
  },1200);
}