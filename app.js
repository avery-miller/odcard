(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const form=$('card-form');
  const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const measure=document.createElement('canvas').getContext('2d');
  function fit(text,maxWidth,size,weight=400){measure.font=`${weight} ${size}px Bitter`;return Math.min(size,size*maxWidth/Math.max(1,measure.measureText(text).width));}
  function state(){return {name:$('full-name').value.trim(),title:$('job-title').value.trim(),rewards:$('rewards').value,id:$('employee-id').value,width:3.5,height:2,numbers:$('show-numbers').checked};}
  function validData(s){return s.name&&s.title&&/^[0-9]{1,16}$/.test(s.rewards)&&/^[0-9]{1,16}$/.test(s.id);}
  function barcodeGroup(value,cx,available,H,label,numbers){
    const encoded=CardBarcode.encode(value);
    const unit=Math.min(3.6,available/encoded.modules);
    const left=cx-encoded.modules*unit/2;
    const y=H*.51,height=H*.314;
    return `<g fill="#111"><text x="${cx}" y="${H*.469}" text-anchor="middle" font-size="18" letter-spacing="2" fill="#606066">${label}</text>${encoded.bars.map(b=>`<rect x="${left+b.x*unit}" y="${y}" width="${b.width*unit}" height="${height}"/>`).join('')}${numbers?`<text x="${cx}" y="${H*.858}" text-anchor="middle" font-family="monospace" font-size="22" letter-spacing="1.6">${escape(value)}</text>`:''}</g>`;
  }
  function art(s){
    const W=1008,H=W*s.height/s.width;
    const rewards=/^[0-9]{1,16}$/.test(s.rewards)?s.rewards:'';
    const id=/^[0-9]{1,16}$/.test(s.id)?s.id:'';
    const name=s.name||'Your name',title=s.title||'Job title';
    const logoW=320;
    const textX=344,textWidth=W-textX-28;
    const headingSize=fit('Associate Card',textWidth,62,700);
    const nameSize=fit(name,textWidth,Math.min(48,headingSize*.8),700);
    const jobSize=fit(title,textWidth,36);
    function ink(text,size,weight=400){
      measure.font=`${weight} ${size}px Bitter`;
      const box=measure.measureText(text);
      return {ascent:box.actualBoundingBoxAscent??size*.75,descent:box.actualBoundingBoxDescent??size*.2};
    }
    const headingInk=ink('Associate Card',headingSize,700);
    const nameInk=ink(name,nameSize,700);
    const jobInk=ink(title,jobSize);
    // Stack the actual letter bounds with small, consistent gaps.
    const headingY=12+headingInk.ascent;
    const nameY=headingY+headingInk.descent+12+nameInk.ascent;
    const jobY=nameY+nameInk.descent+8+jobInk.ascent;
    const logoH=jobY+jobInk.descent;
    const logo=`<image href="assets/Office-Depot-Logo.png" x="0" y="0" width="${logoW}" height="${logoH}" preserveAspectRatio="xMidYMid meet"/>`;
    return `<svg class="card-art" xmlns="http://www.w3.org/2000/svg" width="${s.width}in" height="${s.height}in" viewBox="0 0 ${W} ${H}" role="img" aria-label="Associate card for ${escape(name)}"><rect width="${W}" height="${H}" fill="white"/><g font-family="Bitter,Georgia,serif"><rect width="${logoW}" height="${logoH}" fill="#ed1838"/>${logo}<text class="card-heading" x="${textX}" y="${headingY}" fill="#ed1838" font-size="${headingSize}" font-weight="700" text-decoration="underline">Associate Card</text><text class="card-name" x="${textX}" y="${nameY}" fill="#ed1838" font-size="${nameSize}" font-weight="700">${escape(name)}</text><text class="card-job" x="${textX}" y="${jobY}" fill="#4e4a4e" font-size="${jobSize}">${escape(title)}</text>${rewards?barcodeGroup(rewards,260,460,H,'REWARDS #',s.numbers):''}${id?barcodeGroup(id,810,340,H,'EMPLOYEE ID',s.numbers):''}<rect y="${H*.88}" width="${W}" height="${H*.12}" fill="#ed1838"/></g></svg>`;
  }
  function updatePrint(){
    const s=state();
    $('print-output').innerHTML=validData(s)?`<div class="printed-card">${art(s)}</div>`:'';
  }
  function render(){
    $('preview-card').innerHTML=art(state());
    $('form-status').textContent='';
    updatePrint();
  }
  ['rewards','employee-id'].forEach(id=>$(id).addEventListener('input',()=>{$(id).setCustomValidity($(id).value&&!/^[0-9]{1,16}$/.test($(id).value)?'Enter 1 to 16 digits without spaces or dashes.':'');}));
  form.addEventListener('input',render);
  form.addEventListener('change',render);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    if(!validData(state())){$('form-status').textContent='Complete all fields. Names and titles cannot be blank.';return;}
    try {
      if(document.fonts){await document.fonts.load('400 16px Bitter');await document.fonts.load('700 16px Bitter');await document.fonts.ready;}
      const logo=$('brand-logo');
      if(!logo.complete||!logo.naturalWidth)await logo.decode();
      render();window.print();
    }catch{$('form-status').textContent='The logo or font could not load. Check your connection and make sure assets/Office-Depot-Logo.png is included.';}
  });
  window.addEventListener('beforeprint',updatePrint);
  render();
  if(document.fonts)document.fonts.ready.then(render);
})();
