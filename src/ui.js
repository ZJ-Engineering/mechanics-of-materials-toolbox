(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const num = v => Number(v);
  const fmt = v => {
    if (v === null) return '未提供 W';
    if (v === 0) return '0';
    const a = Math.abs(v);
    return a >= 1e7 || a < 1e-4 ? v.toExponential(5).replace(/\.?(0+)e/, 'e') : Number(v.toPrecision(6)).toString();
  };
  const metric = (name, value, unit, detail = '', hero = false) => ({ name, value, unit, detail, hero });
  const field = (key, label, unit, example, hint = '', optional = false) => ({ key, label, unit, example, hint, optional });
  const configs = {
    axial: {
      title: '轴向应力与应变', subtitle: '等截面直杆在中心轴力下的拉伸与压缩',
      fields: [field('F','轴力 F','N',20000,'拉伸为正，压缩为负；可为 0。'),field('A','横截面面积 A','mm²',200),field('L','原始长度 L','mm',1000),field('E','弹性模量 E','GPa',200,'1 GPa = 1000 MPa。')],
      formulas: [['σ = F / A','正应力 σ；1 N/mm² = 1 MPa。'],['ε = σ / E','胡克定律；线应变无量纲。'],['ΔL = εL = FL / (EA)','轴向变形；伸长为正，缩短为负。']],
      assumptions: ['均匀、等截面直杆，材料均质、各向同性、线弹性。','轴力沿杆轴通过截面形心；忽略端部应力集中和其他载荷。','变形较小；E 在计算范围内为常量。','拉伸为正，压缩为负（应力、应变、变形均遵循）。','不计算压杆屈曲、塑性或强度许用值；压缩细长杆需另作稳定性校核。'],
      results: r => [metric('正应力 σ',r.stress,'MPa',r.stress>0?'拉应力':r.stress<0?'压应力':'无轴向应力',true),metric('轴向变形 ΔL',r.delta,'mm',r.delta>0?'伸长':r.delta<0?'缩短':'无变形',true),metric('线应变 ε',r.strain,'无量纲'),metric('线应变（微应变）',r.microstrain,'με','1 με = 10⁻⁶')],
      steps: (x,r) => [`E = ${fmt(num(x.E))} × 1000 = ${fmt(num(x.E)*1000)} MPa`,`σ = ${fmt(num(x.F))} / ${fmt(num(x.A))} = ${fmt(r.stress)} MPa`,`ε = ${fmt(r.stress)} / ${fmt(num(x.E)*1000)} = ${fmt(r.strain)}`,`ΔL = ε × ${fmt(num(x.L))} = ${fmt(r.delta)} mm`],
      warnings: r => Math.abs(r.strain)>0.01?'应变量级较大，请检查小变形和线弹性假设。此提示不是材料失效判据。':''
    },
    torsion: {
      title:'圆轴扭转', subtitle:'实心或空心圆截面轴在恒定内扭矩下的纯扭转',
      fields:[field('T','内扭矩 T','N·m',500,'绕所选 +x 轴按右手定则为正。'),field('D','外径 D','mm',40),field('d','内径 d','mm',0,'实心轴填 0；空心轴须满足 0 < d < D。'),field('L','轴段长度 L','mm',1000),field('G','剪切模量 G','GPa',80,'1 GPa = 1000 MPa。')],
      formulas:[['J = π(D⁴ − d⁴) / 32','截面对圆心的极惯性矩（亦称 Ip）。'],['Wp = J / (D/2)','抗扭截面系数。'],['τmax = |T| / Wp','最大切应力的幅值在外缘，有符号值为 T/Wp。'],['φ = TL / (GJ)','有符号扭转角，单位 rad；乘 180/π 换算为度。']],
      assumptions:['等截面实心或同心圆环轴；内扭矩 T 在该段为常量。','材料均质、各向同性、线弹性，满足小应变、圆轴纯扭转假设。','横截面旋转而保持平面；忽略端部效应、应力集中及其他载荷。','取 +x 为参考轴，正扭矩与右手定则一致；φ 保留符号，τmax 始终为非负幅值。','非圆截面、非同心孔、多段变截面轴、塑性扭转不适用。'],
      results:r=>[metric('最大切应力 τmax',r.tauMax,'MPa','外缘应力幅值',true),metric('扭转角 φ',r.theta,'rad',r.theta<0?'负向旋转':r.theta>0?'正向旋转':'无扭转',true),metric('扭转角 φ',r.degrees,'°'),metric('有符号外缘切应力',r.tau,'MPa','按扭矩正负'),metric('极惯性矩 J',r.J,'mm⁴'),metric('抗扭截面系数 Wp',r.Wp,'mm³')],
      steps:(x,r)=>[`T = ${fmt(num(x.T))} × 1000 = ${fmt(num(x.T)*1000)} N·mm；G = ${fmt(num(x.G))} × 1000 MPa`,`J = π(${fmt(num(x.D))}⁴ − ${fmt(num(x.d))}⁴)/32 = ${fmt(r.J)} mm⁴`,`Wp = J / (${fmt(num(x.D))}/2) = ${fmt(r.Wp)} mm³`,`τmax = |T|/Wp = ${fmt(r.tauMax)} MPa`,`φ = TL/(GJ) = ${fmt(r.theta)} rad = ${fmt(r.degrees)}°`],
      warnings:r=>Math.abs(r.theta)>0.2?'总扭转角较大，请结合材料与实际轴段核对模型适用性；这不是刚度允许值。':''
    },
    beam: {
      title:'简支梁中心集中载荷',subtitle:'两端理想简支、全跨等截面、跨中单个集中载荷',
      fields:[field('P','跨中集中载荷 P','N',10000,'向下为正，向上为负；可为 0。'),field('L','支座间跨长 L','mm',2000),field('E','弹性模量 E','GPa',200,'1 GPa = 1000 MPa。'),field('I','抗弯截面惯性矩 I','mm⁴',8000000,'关于弯曲中性轴的截面二次矩。'),field('W','抗弯截面系数 W（选填）','mm³',160000,'W = I/c；用于指定外缘的弯曲应力幅值。',true)],
      formulas:[['RA = RB = P / 2','竖向支座反力，向上为正。'],['|Q|max = |P| / 2','梁段最大剪力幅值。'],['Mmid = PL / 4','跨中弯矩，正值为下缘受拉的正弯矩。'],['vmid = PL³ / (48EI)','跨中挠度，向下为正；最大挠度幅值发生在跨中。'],['|σ| = |Mmid| / W','选填 W 后计算指定外缘的弯曲正应力幅值。']],
      assumptions:['理想铰支与滚支；两端竖向位移为零、转动自由，支座能提供所需方向的竖向反力。','单个集中力严格作用于跨中，忽略梁自重与其他载荷。','EI 沿梁长恒定；均质、线弹性、细长梁、小挠度，采用 Euler–Bernoulli 梁理论，忽略剪切变形。','P 与挠度向下为正；支反力向上为正；正弯矩为下缘受拉。','若实际支座不可抗拔，则向上加载可能使梁脱离支座。W 需与 I、目标外缘一致；不计算剪应力、局部压溃或稳定性。'],
      results:r=>[metric('跨中弯矩 M',r.momentNm,'N·m',r.moment>0?'正弯矩':r.moment<0?'负弯矩':'无弯矩',true),metric('跨中挠度 v',r.deflection,'mm',r.deflection>0?'向下':r.deflection<0?'向上':'无挠度',true),metric('左支座反力 RA',r.reactionA,'N','向上为正'),metric('右支座反力 RB',r.reactionB,'N','向上为正'),metric('最大剪力幅值',r.shearMax,'N'),metric('外缘弯曲正应力幅值',r.bendingStress,r.bendingStress===null?'选填 W 后计算':'MPa')],
      steps:(x,r)=>[`E = ${fmt(num(x.E))} × 1000 MPa`,`RA = RB = ${fmt(num(x.P))}/2 = ${fmt(r.reactionA)} N`,`Mmid = PL/4 = ${fmt(r.moment)} N·mm = ${fmt(r.momentNm)} N·m`,`vmid = PL³/(48EI) = ${fmt(r.deflection)} mm`,r.bendingStress===null?'未提供 W：不计算弯曲正应力。':`|σ| = |Mmid|/W = ${fmt(r.bendingStress)} MPa`],
      warnings:(r,x)=>[num(x.P)<0?'向上加载：若支座不能抗拔，理想简支模型可能不成立。':'',Math.abs(r.deflection)/num(x.L)>0.02?'挠跨比超过 1/50，建议检查小挠度假设；这不是规范限值。':''].filter(Boolean).join(' ')
    }
  };
  const state = Object.fromEntries(Object.entries(configs).map(([k,c])=>[k,Object.fromEntries(c.fields.map(f=>[f.key,String(f.example)]))]));
  let current = 'axial';
  const div = (cls, value) => {const e=document.createElement('div');e.className=cls;if(value!==undefined)e.textContent=value;return e;};
  function showForm(){
    const c=configs[current];$('module-title').textContent=c.title;$('module-subtitle').textContent=c.subtitle;
    document.querySelectorAll('[data-module]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.module===current)));
    $('fields').replaceChildren();
    c.fields.forEach(f=>{
      const container=div('field');const label=document.createElement('label');label.htmlFor='input-'+f.key;label.textContent=f.label;
      if(!f.optional){const req=document.createElement('small');req.textContent='必填';label.append(req);}
      const wrap=div('input-wrap');const input=document.createElement('input');input.type='text';input.inputMode='decimal';input.id='input-'+f.key;input.name=f.key;input.value=state[current][f.key];input.autocomplete='off';input.spellcheck=false;input.required=!f.optional;
      const unit=document.createElement('span');unit.id='unit-'+f.key;unit.textContent=f.unit;input.setAttribute('aria-describedby',unit.id+(f.hint?' hint-'+f.key:''));wrap.append(input,unit);container.append(label,wrap);
      if(f.hint){const p=div('hint',f.hint);p.id='hint-'+f.key;container.append(p);}input.addEventListener('input',()=>{state[current][f.key]=input.value;invalidate('参数已修改，请重新计算');});$('fields').append(container);
    });
    $('formulas').replaceChildren();c.formulas.forEach(([eq,desc])=>{const el=div('formula');const code=document.createElement('code');code.textContent=eq;const p=document.createElement('p');p.textContent=desc;el.append(code,p);$('formulas').append(el);});
    $('assumptions').replaceChildren();c.assumptions.forEach(s=>{const li=document.createElement('li');li.textContent=s;$('assumptions').append(li);});
    calculate();
  }
  function invalidate(note,error=''){
    $('error').textContent=error;$('warning').textContent='';$('result-status').textContent=note;$('results').replaceChildren(div('empty',note));$('steps').replaceChildren(div('muted','填写参数并计算后，显示代入步骤。'));draw(null);
  }
  function calculate(){
    const c=configs[current],x=state[current];
    try{
      const r=Mechanics[current](x);$('error').textContent='';$('result-status').textContent='计算完成';const grid=div('result-grid');
      for(const m of c.results(r)){
        const box=div('metric'+(m.hero?' hero':''));const name=div('name',m.name);const value=div('value',fmt(m.value));const unit=div('unit',m.unit);box.append(name,value,unit);if(m.detail)box.append(div('detail',m.detail));grid.append(box);
      }
      $('results').replaceChildren(grid);$('warning').textContent=c.warnings(r,x);const h=document.createElement('h4');h.textContent='代入步骤（显示值已舍入）';const ol=document.createElement('ol');c.steps(x,r).forEach(s=>{const li=document.createElement('li');li.textContent=s;ol.append(li);});$('steps').replaceChildren(h,ol);draw(r);
    }catch(e){invalidate('输入无效，未生成结果',e instanceof Mechanics.InputError?e.message:'计算异常，请检查输入。');}
  }
  function draw(r){
    const canvas=$('diagram'),ctx=canvas.getContext('2d');if(!ctx)return;const w=720,h=320;ctx.clearRect(0,0,w,h);
    const dark='#164542',accent='#087b70',force='#b34a33',muted='#536e6a',line='#a6c8c2';ctx.lineWidth=2;ctx.lineJoin='round';ctx.lineCap='round';
    const segment=(x1,y1,x2,y2,color=dark,lw=2,dash=[])=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.setLineDash(dash);ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);};
    const text=(t,x,y,c=dark,size=19,align='center')=>{ctx.fillStyle=c;ctx.font=`${size}px system-ui, Microsoft YaHei, sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);};
    const arrow=(x1,y1,x2,y2,c=force)=>{segment(x1,y1,x2,y2,c,3);const a=Math.atan2(y2-y1,x2-x1);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-13*Math.cos(a-.44),y2-13*Math.sin(a-.44));ctx.lineTo(x2-13*Math.cos(a+.44),y2-13*Math.sin(a+.44));ctx.closePath();ctx.fill();};
    const dim=(a,b,y,label)=>{segment(a,y,b,y,muted,1.5);segment(a,y-9,a,y+9,muted,1.5);segment(b,y-9,b,y+9,muted,1.5);text(label,(a+b)/2,y+20,muted,17);};
    const rect=(x,y,W,H)=>{ctx.fillStyle='#d9ece7';ctx.fillRect(x,y,W,H);ctx.strokeStyle=dark;ctx.lineWidth=2.5;ctx.strokeRect(x,y,W,H);};
    const arcArrow=(cx,cy,rad,start,end,reverse=false)=>{const a=reverse?end:start,b=reverse?start:end;ctx.beginPath();ctx.strokeStyle=force;ctx.lineWidth=3;ctx.arc(cx,cy,rad,a,b,reverse);ctx.stroke();const p=[cx+rad*Math.cos(b),cy+rad*Math.sin(b)];const ang=b+(reverse?-Math.PI/2:Math.PI/2);arrow(p[0]-14*Math.cos(ang),p[1]-14*Math.sin(ang),p[0],p[1],force);};
    if(current==='axial'){
      const f=r?num(state.axial.F):1;rect(175,119,370,72);segment(80,155,640,155,line,1.5,[9,7]);text('等截面直杆',360,92);text('A',360,176,muted);if(f!==0){if(f>0){arrow(175,155,77,155);arrow(545,155,643,155);}else{arrow(77,155,175,155);arrow(643,155,545,155);}text('F',108,125,force);text('F',612,125,force);}else{text('F = 0',360,64,force);}
      dim(175,545,232,'原长 L');$('diagram-note').textContent=r?(f>0?'拉伸（正）':f<0?'压缩（负）':'零载荷')+' · 受力示意，非比例绘制':'示意图默认展示拉伸正方向，待计算。';
    }else if(current==='torsion'){
      const t=r?num(state.torsion.T):1;const D=r?num(state.torsion.D):40,d=r?num(state.torsion.d):0;
      rect(125,116,340,69);ctx.fillStyle='#b8dcd3';ctx.beginPath();ctx.ellipse(465,150.5,18,34.5,0,0,2*Math.PI);ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.stroke();segment(82,150,517,150,line,1.4,[7,6]);arrow(250,89,339,89,accent);text('参考 +x',294,67,accent,17);if(t!==0){arcArrow(126,150,59,-1.15,3.4,t>0);arcArrow(465,150,59,-1.15,3.4,t<0);text(t>0?'−T':'+|T|',88,70,force);text(t>0?'+T':'−|T|',476,70,force);}else{text('T = 0',295,48,force);}
      dim(125,465,238,'轴段长度 L');ctx.fillStyle='#d9ece7';ctx.beginPath();ctx.arc(616,150,48,0,Math.PI*2);ctx.fill();ctx.strokeStyle=dark;ctx.lineWidth=2.4;ctx.stroke();if(d>0&&d<D){ctx.beginPath();ctx.arc(616,150,48*d/D,0,Math.PI*2);ctx.fillStyle='#f5f9f8';ctx.fill();ctx.strokeStyle=dark;ctx.stroke();}segment(568,150,664,150,muted,1.5,[5,4]);text(d>0?'空心截面':'实心截面',616,219,dark,17);text('外径 D',616,87,muted,17);if(d>0)text('内径 d',616,150,muted,14);$('diagram-note').textContent='双端扭矩示意 · 正负按 +x 右手定则，非比例绘制';
    }else{
      const p=r?num(state.beam.P):1;const A=125,B=595,Y=154,C=360;rect(A,Y,470,18);
      for(const x of [A,B]){ctx.beginPath();ctx.moveTo(x,Y+18);ctx.lineTo(x-23,Y+47);ctx.lineTo(x+23,Y+47);ctx.closePath();ctx.strokeStyle=dark;ctx.lineWidth=2.4;ctx.stroke();if(x===B){for(const k of [-11,11]){ctx.beginPath();ctx.arc(x+k,Y+53,5,0,2*Math.PI);ctx.stroke();}}const yy=x===B?Y+61:Y+48;segment(x-32,yy,x+32,yy,muted,2);for(let i=-26;i<=26;i+=13)segment(x+i,yy,x+i-7,yy+7,muted,1);}
      text('左支座 A',A,242,muted,16);text('右支座 B',B,242,muted,16);if(p!==0){if(p>0){arrow(C,49,C,Y);arrow(A-49,Y+40,A-49,Y-10,accent);arrow(B+49,Y+40,B+49,Y-10,accent);}else{arrow(C,Y,C,49);arrow(A-49,Y-10,A-49,Y+40,accent);arrow(B+49,Y-10,B+49,Y+40,accent);}text('P',C+28,85,force);text('RA',A-49,Y-27,accent,16);text('RB',B+49,Y-27,accent,16);}else{text('P = 0',C,85,force);}
      if(p!==0){ctx.beginPath();ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.moveTo(A,Y+9);ctx.quadraticCurveTo(C,Y+9+(p>0?82:-82),B,Y+9);ctx.stroke();ctx.setLineDash([]);}dim(A,B,273,'跨长 L');$('diagram-note').textContent='虚线为挠曲趋势示意，不按计算值比例绘制。';
    }
    canvas.setAttribute('aria-label',configs[current].title+'：'+$('diagram-note').textContent);
  }
  document.querySelectorAll('[data-module]').forEach(b=>b.addEventListener('click',()=>{current=b.dataset.module;showForm();}));
  $('calculator').addEventListener('submit',e=>{e.preventDefault();calculate();});
  $('example').addEventListener('click',()=>{state[current]=Object.fromEntries(configs[current].fields.map(f=>[f.key,String(f.example)]));showForm();});
  $('clear').addEventListener('click',()=>{state[current]=Object.fromEntries(configs[current].fields.map(f=>[f.key,'']));showForm();invalidate('请输入参数并计算');document.querySelector('#fields input').focus();});
  showForm();
})();
