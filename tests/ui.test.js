'use strict';
// 模拟必要 DOM 事件与 Canvas 接口，验证真实发布版 UI 逻辑；不模拟布局或像素渲染。
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
class Element {
  constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.listeners={};this._text='';this.value='';this.id='';this.drawCount=0;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(e=>e.textContent).join('');}
  append(...elements){this.children.push(...elements);}
  replaceChildren(...elements){this._text='';this.children=elements;}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}
  dispatchEvent(e){for(const fn of this.listeners[e.type]??[])fn(e);}
  click(){this.dispatchEvent({type:'click',preventDefault(){}});if(this.submitForm)this.submitForm.dispatchEvent({type:'submit',preventDefault(){}});}
  focus(){}
  getContext(){const self=this;return new Proxy({}, {get(_t,k){return ()=>{if(k==='fillText'||k==='stroke'||k==='fill')self.drawCount++;};},set(){return true;}});}
}
class Document {
  constructor(){this.body=new Element('body');}
  createElement(tag){return new Element(tag);}
  all(root=this.body){return [root,...root.children.flatMap(x=>this.all(x))];}
  getElementById(id){return this.all().find(e=>e.id===id)||null;}
  querySelectorAll(s){if(s==='[data-module]')return this.all().filter(e=>e.dataset.module);if(s==='#fields input')return this.all(this.getElementById('fields')).filter(e=>e.tagName==='input');throw Error('未模拟 selector: '+s);}
  querySelector(s){if(s.startsWith('#')&&!s.includes(' '))return this.getElementById(s.slice(1));if(s==='#fields input')return this.querySelectorAll(s)[0];if(s==='button[type=submit]')return this.all().find(e=>e.submitForm);const m=s.match(/^\[data-module="(\w+)"\]$/);if(m)return this.all().find(e=>e.dataset.module===m[1]);throw Error('未模拟 selector: '+s);}
}
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=id=>html.match(new RegExp(`<script id="${id}">([\\s\\S]*?)<\\/script>`))[1];
test('发布版 UI：14 个交互场景（模拟 DOM，不代表浏览器渲染测试）',()=>{
  const d=new Document();const ids=['module-title','module-subtitle','fields','formulas','assumptions','error','warning','result-status','results','steps','diagram','diagram-note','calculator','example','clear'];
  for(const id of ids){const el=new Element(id==='diagram'?'canvas':id==='calculator'?'form':'div');el.id=id;d.body.append(el);}
  for(const mod of ['axial','torsion','beam']){const el=new Element('button');el.dataset.module=mod;d.body.append(el);}
  const btn=new Element('button');btn.submitForm=d.getElementById('calculator');d.body.append(btn);
  const sandbox={document:d};sandbox.window=sandbox;sandbox.Event=class{constructor(type){this.type=type;}};vm.createContext(sandbox);vm.runInContext(script('mechanics-core'),sandbox);vm.runInContext(script('mechanics-ui'),sandbox);
  // 执行与浏览器验收页完全相同的断言脚本，但 frame/document 由受控模拟对象提供。
  const host=new Document(),report=new Element('pre'),frame=new Element('iframe');report.id='report';frame.id='app';frame.contentDocument=d;frame.contentWindow=sandbox;Object.defineProperty(frame,'src',{set(){frame.dispatchEvent({type:'load'});}});host.body.append(report,frame);
  const browserTest=fs.readFileSync(path.join(root,'tests','browser.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(browserTest,{document:host});
  assert.equal(host.body.dataset.status,'pass',report.textContent);assert.match(report.textContent,/SUMMARY 14 passed \/ 0 failed/);assert.ok(d.getElementById('diagram').drawCount>0);
  console.log('\n'+report.textContent+'（模拟 DOM）');
});
