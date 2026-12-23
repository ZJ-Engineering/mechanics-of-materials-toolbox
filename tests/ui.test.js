'use strict';
// 模拟必要 DOM 事件与 Canvas 接口，验证真实发布版 UI 逻辑；不模拟布局或像素渲染。
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');

class Element {
  constructor(tag='div'){
    this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};
    this._text='';this.value='';this.id='';this.drawCount=0;this.hidden=false;this.disabled=false;
    this.style={};this.drawnTexts=[];this.drawnSegments=[];
  }
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(e=>e.textContent).join('');}
  append(...elements){this.children.push(...elements);}
  replaceChildren(...elements){this._text='';this.children=elements;}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
  dispatchEvent(e){for(const fn of this.listeners[e.type]??[])fn(e);}
  click(){if(this.disabled)return;this.dispatchEvent({type:'click',preventDefault(){}});if(this.submitForm)this.submitForm.dispatchEvent({type:'submit',preventDefault(){}});}
  focus(){}
  select(){}
  remove(){}
  getContext(){
    const self=this;
    let lastMove=null;
    return new Proxy({}, {
      get(_t,k){
        return (...args)=>{
          if(k==='clearRect'){self.drawnTexts=[];self.drawnSegments=[];}
          if(k==='moveTo'){lastMove=[args[0],args[1]];}
          if(k==='lineTo'&&lastMove){self.drawnSegments.push([lastMove[0],lastMove[1],args[0],args[1]]);lastMove=[args[0],args[1]];}
          if(k==='fillText'){self.drawCount++;self.drawnTexts.push(String(args[0]));}
          if(k==='stroke'||k==='fill')self.drawCount++;
        };
      },
      set(){return true;}
    });
  }
}

class Document {
  constructor(){this.body=new Element('body');this.documentElement=new Element('html');this.title='';}
  createElement(tag){return new Element(tag);}
  all(root=this.body){return [root,...root.children.flatMap(x=>this.all(x))];}
  getElementById(id){return this.all().find(e=>e.id===id)||null;}
  querySelectorAll(s){
    if(s==='[data-module]')return this.all().filter(e=>e.dataset.module);
    if(s==='[data-lang]')return this.all().filter(e=>e.dataset.lang);
    if(s==='#fields input')return this.all(this.getElementById('fields')).filter(e=>e.tagName==='input');
    throw Error('未模拟 selector: '+s);
  }
  querySelector(s){
    if(s.startsWith('#')&&!s.includes(' '))return this.getElementById(s.slice(1));
    if(s==='#fields input')return this.querySelectorAll(s)[0];
    if(s==='button[type=submit]')return this.all().find(e=>e.submitForm);
    const m=s.match(/^\[data-module="(\w+)"\]$/);if(m)return this.all().find(e=>e.dataset.module===m[1]);
    const l=s.match(/^\[data-lang="(\w+)"\]$/);if(l)return this.all().find(e=>e.dataset.lang===l[1]);
    const bc=s.match(/^\[data-beam-case="(\w+)"\]$/);if(bc)return this.all().find(e=>e.dataset.beamCase===bc[1]);
    const st=s.match(/^\[data-section-type="(\w+)"\]$/);if(st)return this.all().find(e=>e.dataset.sectionType===st[1]);
    throw Error('未模拟 selector: '+s);
  }
}

const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=id=>html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1];

function mountV02(options={}){
  const d=new Document();
  const ids=[
    'brand-title','brand-subtitle','version-text','side-label','side-note',
    'nav-axial-title','nav-axial-sub','nav-torsion-title','nav-torsion-sub',
    'nav-beam-title','nav-beam-sub','nav-section-title','nav-section-sub',
    'module-title','module-subtitle','transfer-banner','input-card-title','input-card-sub',
    'sub-modes','fields','submit-btn','example','clear','error','result-card-title','result-status',
    'diagram','diagram-note','results','warning','transfer-box','transfer-heading','transfer-bar','transfer-note',
    'beam-panel','beam-panel-title','beam-panel-sub','beam-diagrams','beam-diagram-note',
    'notes-formula-title','copy-steps','copy-status','known-list','formulas','steps','source-note',
    'notes-assumptions-title','assumptions','footer-text','calculator'
  ];
  for(const id of ids){
    const tag=(id==='diagram'||id==='beam-diagrams')?'canvas':id==='calculator'?'form':(id==='copy-steps'||id==='example'||id==='clear'||id==='submit-btn')?'button':'div';
    const el=new Element(tag);el.id=id;d.body.append(el);
  }
  d.getElementById('submit-btn').submitForm=d.getElementById('calculator');
  for(const mod of ['axial','torsion','beam','section']){const el=new Element('button');el.dataset.module=mod;d.body.append(el);}
  for(const lg of ['zh','en']){const el=new Element('button');el.dataset.lang=lg;d.body.append(el);}

  const copied=[];
  const store=new Map(Object.entries(options.initialStorage||{}));
  const localStorageObj=options.brokenStorage
    ? {getItem(){throw new Error('denied');},setItem(){throw new Error('denied');}}
    : {getItem(k){return store.has(k)?store.get(k):null;},setItem(k,v){store.set(k,String(v));}};

  const sandbox={
    document:d,
    navigator:{
      language:options.navLang??'zh-CN',
      clipboard:{writeText(t){copied.push(t);return Promise.resolve();}}
    },
    localStorage:localStorageObj,
    Event:class{constructor(type){this.type=type;}}
  };
  sandbox.window=sandbox;
  vm.createContext(sandbox);
  vm.runInContext(script('mechanics-core'),sandbox);
  vm.runInContext(script('mechanics-ui'),sandbox);
  return {d,sandbox,copied,store};
}

/* ===== 原 v0.1 第 23 项 UI 测试（完整保留） ===== */
test('发布版 UI：14 个交互场景（模拟 DOM，不代表浏览器渲染测试）',()=>{
  const d=new Document();const ids=['module-title','module-subtitle','fields','formulas','assumptions','error','warning','result-status','results','steps','diagram','diagram-note','calculator','example','clear'];
  for(const id of ids){const el=new Element(id==='diagram'?'canvas':id==='calculator'?'form':'div');el.id=id;d.body.append(el);}
  for(const mod of ['axial','torsion','beam']){const el=new Element('button');el.dataset.module=mod;d.body.append(el);}
  const btn=new Element('button');btn.submitForm=d.getElementById('calculator');d.body.append(btn);
  const sandbox={document:d};sandbox.window=sandbox;sandbox.Event=class{constructor(type){this.type=type;}};vm.createContext(sandbox);vm.runInContext(script('mechanics-core'),sandbox);vm.runInContext(script('mechanics-ui'),sandbox);
  const host=new Document(),report=new Element('pre'),frame=new Element('iframe');report.id='report';frame.id='app';frame.contentDocument=d;frame.contentWindow=sandbox;Object.defineProperty(frame,'src',{set(){frame.dispatchEvent({type:'load'});}});host.body.append(report,frame);
  const browserTest=fs.readFileSync(path.join(root,'tests','browser.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(browserTest,{document:host});
  assert.equal(host.body.dataset.status,'pass',report.textContent);assert.match(report.textContent,/SUMMARY 14 passed \/ 0 failed/);assert.ok(d.getElementById('diagram').drawCount>0);
  console.log('\n'+report.textContent+'（模拟 DOM）');
});

/* ===== v0.2 新增 UI 测试：截面性质传递、5 梁工况 Q/M 跳变与纯文本复制 ===== */
test('v0.2 UI：截面性质三截面计算、矩形禁传扭转、空心圆传至扭转与梁模块',()=>{
  const {d,sandbox}=mountV02({navLang:'zh-CN'});
  d.querySelector('[data-module="section"]').click();
  assert.ok(d.getElementById('results').textContent.includes('6000'));
  assert.ok(d.getElementById('results').textContent.includes('5000000'));
  assert.equal(d.getElementById('transfer-torsion').disabled,true,'矩形截面不得启用传至圆轴扭转');
  // 矩形传递 Ix/Wx 至梁模块
  d.getElementById('transfer-beam-x').click();
  assert.equal(d.getElementById('input-I').value,'5000000');
  assert.equal(d.getElementById('input-W').value,'100000');
  assert.ok(d.getElementById('transfer-banner').textContent.includes('5000000'));

  // 切回截面 -> 空心圆 -> 传至圆轴扭转
  d.querySelector('[data-module="section"]').click();
  d.querySelector('[data-section-type="hollow"]').click();
  assert.equal(d.getElementById('transfer-torsion').disabled,false);
  d.getElementById('transfer-torsion').click();
  assert.equal(d.getElementById('input-D').value,'40');
  assert.equal(d.getElementById('input-d').value,'20');
  assert.ok(d.getElementById('results').textContent.includes('42.4413'));
  assert.ok(sandbox.__getCalculationText().includes('42.4413'));
});

test('v0.2 UI：5 种梁工况、剪力竖直跳变线绘制与一键复制纯文本计算书',()=>{
  const {d,sandbox,copied}=mountV02({navLang:'zh-CN'});
  d.querySelector('[data-module="beam"]').click();
  assert.equal(d.getElementById('beam-panel').hidden,false);

  // 任意位置集中载荷（P=12000, L=3000, a=1000）
  d.querySelector('[data-beam-case="ss_point"]').click();
  const resText=d.getElementById('results').textContent;
  assert.ok(resText.includes('8000')&&resText.includes('4000')&&resText.includes('3.62887'));
  // 检查 Canvas 中存在严格竖直跳变线段（x1===x2 且 |y2-y1|>10）
  const segs=d.getElementById('beam-diagrams').drawnSegments;
  const verticalJumps=segs.filter(([x1,y1,x2,y2])=>Math.abs(x1-x2)<1e-6&&Math.abs(y2-y1)>10&&x1>70&&x1<670);
  assert.ok(verticalJumps.length>=1,'集中力处剪力图必须绘制竖直跳变线');

  // 简支均布、悬臂端载、悬臂均布
  d.querySelector('[data-beam-case="ss_udl"]').click();
  assert.ok(d.getElementById('results').textContent.includes('2500')&&d.getElementById('results').textContent.includes('0.651042'));
  d.querySelector('[data-beam-case="cant_end"]').click();
  assert.ok(d.getElementById('results').textContent.includes('-20000')&&d.getElementById('results').textContent.includes('16.6667'));
  d.querySelector('[data-beam-case="cant_udl"]').click();
  assert.ok(d.getElementById('results').textContent.includes('-10000')&&d.getElementById('results').textContent.includes('6.25'));

  // 一键复制计算过程
  d.getElementById('copy-steps').click();
  assert.equal(copied.length,1);
  assert.ok(copied[0].includes('悬臂梁满跨均布载荷')&&copied[0].includes('6.25'));
  assert.equal(copied[0],sandbox.__getCalculationText());
});

test('v0.2 完整中英文切换：语言自动检测、localStorage 降级、切换保留输入且英文模式零中文残留',()=>{
  // 1. 非中文浏览器默认英文 + localStorage 不可用正常降级
  const envEn=mountV02({navLang:'en-US',brokenStorage:true});
  assert.equal(envEn.sandbox.__getLang(),'en');
  assert.equal(envEn.d.documentElement.lang,'en');
  assert.ok(envEn.d.title.includes('Mechanics of Materials'));

  // 2. 中文环境默认中文，修改输入后切换至英文：输入与数值均保留，且持久化至 localStorage
  const {d,sandbox,store}=mountV02({navLang:'zh-CN'});
  assert.equal(sandbox.__getLang(),'zh');
  const fInput=d.getElementById('input-F');
  fInput.value='-15000';
  fInput.dispatchEvent(new sandbox.Event('input'));
  d.querySelector('button[type=submit]').click();
  assert.ok(d.getElementById('results').textContent.includes('-75'));

  d.querySelector('[data-lang="en"]').click();
  assert.equal(sandbox.__getLang(),'en');
  assert.equal(store.get('mechanics-toolbox-lang'),'en');
  assert.equal(d.getElementById('input-F').value,'-15000','切换语言不得重置用户输入');
  assert.ok(d.getElementById('results').textContent.includes('-75'),'切换语言前后计算数值须一致');

  // 3. 在英文模式下遍历所有 4 个模块、所有子工况与错误提示：严格验证零中文字符残留且包含标准术语
  const cjk=/[\u4e00-\u9fff]/;
  const allSeenText=[];
  const collectAndCheck=(label)=>{
    const domTxt=d.body.textContent.replace('中文English','');
    const c1=d.getElementById('diagram').drawnTexts.join(' | ');
    const c2=d.getElementById('beam-diagrams').drawnTexts.join(' | ');
    const sheet=sandbox.__getCalculationText();
    allSeenText.push(domTxt,c1,c2,sheet);
    assert.ok(!cjk.test(domTxt),`${label} DOM leaked Chinese: ${domTxt.match(/[\u4e00-\u9fff]+/g)}`);
    assert.ok(!cjk.test(c1),`${label} #diagram leaked Chinese: ${c1}`);
    if(!d.getElementById('beam-panel').hidden){
      assert.ok(!cjk.test(c2),`${label} #beam-diagrams leaked Chinese: ${c2}`);
    }
    assert.ok(!cjk.test(sheet),`${label} calculation sheet leaked Chinese`);
  };

  collectAndCheck('axial');
  d.querySelector('[data-module="torsion"]').click();
  collectAndCheck('torsion');

  d.querySelector('[data-module="section"]').click();
  for(const st of ['rect','circle','hollow']){
    d.querySelector(`[data-section-type="${st}"]`).click();
    collectAndCheck('section-'+st);
  }
  // 校验英文下参数传递横幅无中文
  d.getElementById('transfer-beam-x').click();
  collectAndCheck('beam-after-transfer');

  for(const bc of ['ss_center','ss_point','ss_udl','cant_end','cant_udl']){
    d.querySelector(`[data-beam-case="${bc}"]`).click();
    collectAndCheck('beam-'+bc);
  }

  // 校验英文下非法输入错误提示无中文
  d.querySelector('[data-beam-case="ss_point"]').click();
  const aIn=d.getElementById('input-a');aIn.value='9999';aIn.dispatchEvent(new sandbox.Event('input'));
  d.querySelector('button[type=submit]').click();
  assert.ok(d.getElementById('error').textContent.length>0);
  assert.ok(!cjk.test(d.getElementById('error').textContent),'English error leaked Chinese: '+d.getElementById('error').textContent);

  // 校验核心规范英文工程术语均已出现
  const corpus=allSeenText.join('\n');
  for(const term of ['Mechanics of Materials','Axial Loading','Torsion','Shear Force Diagram','Bending Moment Diagram','Second Moment of Area']){
    assert.ok(corpus.includes(term),`Missing required English engineering term: ${term}`);
  }
});
