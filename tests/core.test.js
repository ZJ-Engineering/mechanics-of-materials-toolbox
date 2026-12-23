'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const api = require('../src/core.js');
const a = {F:20000,A:200,L:1000,E:200};
const t = {T:500,D:40,d:0,L:1000,G:80};
const b = {P:10000,L:2000,E:200,I:8000000,W:160000};
function close(actual,expected,rel=1e-10) { assert.ok(Math.abs(actual-expected)<=Math.max(1e-12,Math.abs(expected)*rel),`${actual} != ${expected}`); }
function reject(fn,object) { assert.throws(()=>fn(object),{name:'InputError'}); }

/* ===== 原 v0.1 全部 22 项核心测试（完整保留） ===== */
test('轴向算例：100 MPa、0.0005、500 με、0.5 mm',()=>{const r=api.axial(a);close(r.stress,100);close(r.strain,0.0005);close(r.microstrain,500);close(r.delta,0.5);});
test('轴向压缩：三个有符号结果与拉伸相反',()=>{const r=api.axial({...a,F:-20000});close(r.stress,-100);close(r.strain,-0.0005);close(r.delta,-0.5);});
test('轴向零载荷全部为零',()=>assert.deepEqual(api.axial({...a,F:0}),{stress:0,strain:0,microstrain:0,delta:0}));
test('轴向比例关系：长度加倍，变形加倍，应力不变',()=>{const r=api.axial({...a,L:2000});close(r.delta,1);close(r.stress,100);});
test('轴向面积、长度、弹性模量须大于零',()=>{for(const k of ['A','L','E']){reject(api.axial,{...a,[k]:0});reject(api.axial,{...a,[k]:-1});}});
test('实心圆轴算例：J=80000π，Wp=4000π，τ=125/π，φ=0.078125/π',()=>{const r=api.torsion(t);close(r.J,80000*Math.PI);close(r.Wp,4000*Math.PI);close(r.tauMax,125/Math.PI);close(r.theta,0.078125/Math.PI);close(r.degrees,0.078125/Math.PI*180/Math.PI);});
test('空心圆轴算例：D=40,d=20，J=75000π，Wp=3750π',()=>{const r=api.torsion({...t,d:20});close(r.J,75000*Math.PI);close(r.Wp,3750*Math.PI);close(r.tauMax,400/3/Math.PI);close(r.theta,1/12/Math.PI);});
test('负扭矩角度与有符号切应力反向，最大切应力为正',()=>{const p=api.torsion(t),n=api.torsion({...t,T:-t.T});close(n.theta,-p.theta);close(n.tau,-p.tau);close(n.tauMax,p.tauMax);});
test('零扭矩保留几何性质，应力角度为零',()=>{const r=api.torsion({...t,T:0});close(r.tauMax,0);close(r.tau,0);close(r.theta,0);close(r.degrees,0);assert.ok(r.J>0&&r.Wp>0);});
test('薄壁且内径略小于外径，仍给出正有限 J',()=>{const r=api.torsion({...t,D:40,d:39.999999});assert.ok(r.J>0&&Number.isFinite(r.J));close(r.J,Math.PI/32*(40-39.999999)*(40+39.999999)*(1600+39.999999**2));});
test('扭转拒绝 d≥D、负内径与非正 D、L、G',()=>{for(const d of [40,41,-1])reject(api.torsion,{...t,d});for(const k of ['D','L','G']){reject(api.torsion,{...t,[k]:0});reject(api.torsion,{...t,[k]:-1});}});
test('简支梁算例：两反力 5000 N、弯矩 5000 N·m、挠度 25/24 mm、应力 31.25 MPa',()=>{const r=api.beam(b);close(r.reactionA,5000);close(r.reactionB,5000);close(r.shearMax,5000);close(r.moment,5000000);close(r.momentNm,5000);close(r.deflection,25/24);close(r.bendingStress,31.25);});
test('简支梁反力满足力与力矩平衡',()=>{const r=api.beam(b);close(r.reactionA+r.reactionB-b.P,0);close(r.reactionB*b.L-b.P*b.L/2,0);});
test('跨长加倍：弯矩乘 2、挠度乘 8',()=>{const r=api.beam(b),s=api.beam({...b,L:4000});close(s.moment,2*r.moment);close(s.deflection,8*r.deflection);});
test('向上载荷反力、弯矩、挠度变号；剪力、应力幅值不变',()=>{const r=api.beam(b),s=api.beam({...b,P:-b.P});close(s.reactionA,-r.reactionA);close(s.moment,-r.moment);close(s.deflection,-r.deflection);close(s.shearMax,r.shearMax);close(s.bendingStress,r.bendingStress);});
test('简支梁零载荷全部为零',()=>{for(const val of Object.values(api.beam({...b,P:0})))assert.equal(val,0);});
test('W 为可选项：缺失或空白不返回应力，其他计算正常',()=>{for(const W of [undefined,null,'','  ']){const r=api.beam({...b,W});assert.equal(r.bendingStress,null);close(r.deflection,25/24);}});
test('简支梁拒绝非正 L、E、I 及非正选填 W',()=>{for(const k of ['L','E','I','W']){reject(api.beam,{...b,[k]:0});reject(api.beam,{...b,[k]:-1});}});
test('输入格式：十进制科学计数法与前后空白可用',()=>{close(api.axial({...a,F:' 2e4 ',A:'200.0',E:'2e2'}).stress,100);});
test('拒绝空值、NaN、Infinity、非数值、布尔值、十六进制与超小数字下溢',()=>{for(const F of ['', ' ',undefined,null,NaN,Infinity,'NaN','1e309','abc',false,'0x10','1e-999'])reject(api.axial,{...a,F});});
test('拒绝极端输入导致的溢出或非零结果下溢',()=>{reject(api.axial,{...a,F:1e308,A:1e-200});reject(api.axial,{...a,F:1e-300,A:1e100});reject(api.torsion,{...t,D:1e155});reject(api.beam,{...b,L:1e150});});
test('单文件发布版包含与源码完全相同的内核，并在浏览器式独立上下文运行',()=>{const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');const code=html.match(/<script id="mechanics-core">\r?\n([\s\S]*?)\r?\n<\/script>/)[1];assert.equal(code.trim(),fs.readFileSync(path.join(__dirname,'../src/core.js'),'utf8').trim());const sandbox={window:{}};vm.runInNewContext(code,sandbox);close(sandbox.window.Mechanics.axial(a).delta,.5);close(sandbox.window.Mechanics.torsion(t).tauMax,125/Math.PI);close(sandbox.window.Mechanics.beam(b).deflection,25/24);});

/* ===== v0.2 新增测试：截面性质、扩展梁内力图、边界与双语计算内核 ===== */
test('v0.2 矩形截面性质：b=60, h=100，且不误输出圆轴扭转常数 J/Wp',()=>{
  const r=api.section({type:'rect',b:60,h:100});
  close(r.A,6000);close(r.Ix,5000000);close(r.Iy,1800000);close(r.Wx,100000);close(r.Wy,60000);
  assert.equal(r.J,null);assert.equal(r.Wp,null);assert.equal(r.isCircular,false);assert.equal(r.transfer.torsion,null);
  close(r.transfer.axial.A,6000);close(r.transfer.beamX.I,5000000);close(r.transfer.beamY.I,1800000);
});

test('v0.2 实心圆截面性质：D=40，J 与 Wp 与圆轴扭转一致',()=>{
  const r=api.section({type:'circle',D:40});
  close(r.A,400*Math.PI);close(r.Ix,40000*Math.PI);close(r.Iy,40000*Math.PI);
  close(r.Wx,2000*Math.PI);close(r.Wy,2000*Math.PI);
  close(r.J,80000*Math.PI);close(r.Wp,4000*Math.PI);
  assert.equal(r.isCircular,true);assert.deepEqual(r.transfer.torsion,{D:40,d:0});
});

test('v0.2 空心圆截面性质、薄壁数值稳定与非法尺寸拒绝',()=>{
  const r=api.section({type:'hollow',D:40,d:20});
  close(r.A,300*Math.PI);close(r.Ix,37500*Math.PI);close(r.Wx,1875*Math.PI);
  close(r.J,75000*Math.PI);close(r.Wp,3750*Math.PI);
  const thin=api.section({type:'hollow',D:40,d:39.999999});
  assert.ok(thin.A>0&&thin.Ix>0&&thin.J>0&&Number.isFinite(thin.J));
  reject(api.section,{type:'hollow',D:40,d:0});
  reject(api.section,{type:'hollow',D:40,d:40});
  reject(api.section,{type:'hollow',D:40,d:45});
  reject(api.section,{type:'rect',b:0,h:100});
  reject(api.section,{type:'rect',b:60,h:-5});
  reject(api.section,{type:'circle',D:0});
  reject(api.section,{type:'triangle',b:10});
});

test('v0.2 简支梁任意位置集中载荷：P=12000, L=3000, a=1000（反力 8000/4000 N，弯矩 8e6 N·mm，精确跳变与三处挠度）',()=>{
  const r=api.beamCase({caseType:'ss_point',P:12000,L:3000,a:1000,E:200,I:8000000,W:160000});
  close(r.reactionA,8000);close(r.reactionB,4000);
  close(r.reactionA+r.reactionB,12000);
  close(r.reactionB*3000-12000*1000,0);
  close(r.shearMax,8000);
  close(r.momentExtreme,8000000);close(r.momentExtremeNm,8000);close(r.momentExtremePos,1000);
  close(r.bendingStress,50);
  close(r.deflectionAtLoad,10/3);
  close(r.deflectionMid,3.59375);
  const expectedXv=3000-Math.sqrt((3000**2-1000**2)/3);
  const expectedVmax=(12000*1000*Math.pow(3000**2-1000**2,1.5))/(9*Math.sqrt(3)*200000*8000000*3000);
  close(r.deflectionMaxX,expectedXv);
  close(r.deflectionMax,expectedVmax);
  assert.ok(r.deflectionMax>r.deflectionMid&&r.deflectionMid>r.deflectionAtLoad);
  // 验证集中力处剪力严格分段跳变，不用斜线插值
  assert.equal(r.shearSegments.length,2);
  assert.deepEqual(r.shearSegments[0],[{x:0,y:8000},{x:1000,y:8000}]);
  assert.deepEqual(r.shearSegments[1],[{x:1000,y:-4000},{x:3000,y:-4000}]);
  const midJump=r.shearJumps.find(j=>j.x===1000);
  assert.ok(midJump);close(midJump.from,8000);close(midJump.to,-4000);close(midJump.delta,-12000);
});

test('v0.2 简支梁任意点载荷退化至跨中（a=L/2）及左右镜像对称性',()=>{
  const deg=api.beamCase({caseType:'ss_point',P:10000,L:2000,a:1000,E:200,I:8000000,W:160000});
  const ctr=api.beamCase({caseType:'ss_center',P:10000,L:2000,E:200,I:8000000,W:160000});
  const old=api.beam(b);
  close(deg.reactionA,old.reactionA);close(deg.reactionB,old.reactionB);
  close(deg.momentExtreme,old.moment);close(deg.deflectionMax,old.deflection);
  close(deg.deflectionAtLoad,old.deflection);close(deg.deflectionMid,old.deflection);
  close(deg.deflectionMaxX,1000);close(ctr.deflection,old.deflection);
  // 镜像对称：a=1000 与 a=2000（L=3000）
  const left=api.beamCase({caseType:'ss_point',P:12000,L:3000,a:1000,E:200,I:8000000});
  const right=api.beamCase({caseType:'ss_point',P:12000,L:3000,a:2000,E:200,I:8000000});
  close(left.reactionA,right.reactionB);close(left.reactionB,right.reactionA);
  close(left.momentExtreme,right.momentExtreme);
  close(left.deflectionAtLoad,right.deflectionAtLoad);
  close(left.deflectionMax,right.deflectionMax);
  close(left.deflectionMaxX+right.deflectionMaxX,3000);
});

test('v0.2 简支梁满跨均布载荷：q=5 N/mm, L=2000, E=200 GPa, I=8e6（R=5000 N, Mmax=2.5e6 N·mm, vmid=125/192 mm）',()=>{
  const r=api.beamCase({caseType:'ss_udl',q:5,L:2000,E:200,I:8000000,W:160000});
  close(r.reactionA,5000);close(r.reactionB,5000);close(r.shearMax,5000);
  close(r.momentExtreme,2500000);close(r.momentExtremeNm,2500);
  close(r.deflection,125/192); // 0.6510416667 mm
  close(r.bendingStress,2500000/160000);
  assert.deepEqual(r.shearZeros,[1000]);
  close(r.momentPoints[0].y,0);
  close(r.momentPoints[Math.floor(r.momentPoints.length/2)].y,2500000);
  close(r.momentPoints[r.momentPoints.length-1].y,0);
});

test('v0.2 悬臂梁自由端集中载荷：P=10000 N, L=2000, E=200 GPa, I=8e6（v(L)=50/3 ≈ 16.6666667 mm）',()=>{
  const r=api.beamCase({caseType:'cant_end',P:10000,L:2000,E:200,I:8000000,W:160000});
  close(r.reactionA,10000);assert.equal(r.reactionB,null);
  close(r.momentA,20000000);close(r.momentANm,20000);
  close(r.momentExtreme,-20000000);close(r.momentExtremeNm,-20000);
  close(r.shearMax,10000);
  close(r.deflection,50/3); // 16.6666667 mm
  close(r.bendingStress,125);
  assert.equal(r.shearSegments.length,1);
  assert.deepEqual(r.shearSegments[0],[{x:0,y:10000},{x:2000,y:10000}]);
});

test('v0.2 悬臂梁满跨均布载荷：q=5 N/mm, L=2000, E=200 GPa, I=8e6（RA=10000 N, M(0)=-1e7 N·mm, v(L)=6.25 mm）',()=>{
  const r=api.beamCase({caseType:'cant_udl',q:5,L:2000,E:200,I:8000000,W:160000});
  close(r.reactionA,10000);close(r.momentA,10000000);close(r.momentExtreme,-10000000);
  close(r.momentExtremeNm,-10000);close(r.shearMax,10000);
  close(r.deflection,6.25);close(r.bendingStress,62.5);
  assert.deepEqual(r.shearZeros,[2000]);
  close(r.momentPoints[0].y,-10000000);
  close(r.momentPoints[r.momentPoints.length-1].y,0);
});

test('v0.2 全部梁工况零载荷、反号对称性、非法参数拒绝与英文报错无中文残留',()=>{
  const cases=[
    {caseType:'ss_center',P:10000,L:2000,E:200,I:8000000,W:160000},
    {caseType:'ss_point',P:12000,L:3000,a:1000,E:200,I:8000000,W:160000},
    {caseType:'ss_udl',q:5,L:2000,E:200,I:8000000,W:160000},
    {caseType:'cant_end',P:10000,L:2000,E:200,I:8000000,W:160000},
    {caseType:'cant_udl',q:5,L:2000,E:200,I:8000000,W:160000}
  ];
  for(const cfg of cases){
    const loadKey='P' in cfg?'P':'q';
    const pos=api.beamCase(cfg);
    const neg=api.beamCase({...cfg,[loadKey]:-cfg[loadKey]});
    const zero=api.beamCase({...cfg,[loadKey]:0});
    const enRes=api.beamCase({...cfg,lang:'en'});
    close(neg.reactionA,-pos.reactionA);
    close(neg.momentExtreme,-pos.momentExtreme);
    close(neg.deflection,-pos.deflection);
    close(neg.shearMax,pos.shearMax);
    close(neg.bendingStress,pos.bendingStress);
    close(zero.reactionA,0);close(zero.momentExtreme,0);close(zero.deflection,0);close(zero.shearMax,0);close(zero.bendingStress,0);
    // 中英文数值严格一致
    close(enRes.reactionA,pos.reactionA);close(enRes.momentExtreme,pos.momentExtreme);close(enRes.deflection,pos.deflection);
    assert.ok(!/[\u4e00-\u9fff]/.test(enRes.shearMaxPos+enRes.momentExtremePosLabel+enRes.deflectionLabel));
  }
  // 非法 a、L 及英文报错检查
  reject(api.beamCase,{caseType:'ss_point',P:1000,L:2000,a:0,E:200,I:8e6});
  reject(api.beamCase,{caseType:'ss_point',P:1000,L:2000,a:2000,E:200,I:8e6});
  reject(api.beamCase,{caseType:'ss_point',P:1000,L:2000,a:2500,E:200,I:8e6});
  reject(api.beamCase,{caseType:'unknown',P:1000,L:2000,E:200,I:8e6});
  assert.throws(
    ()=>api.beamCase({caseType:'ss_point',P:1000,L:2000,a:2000,E:200,I:8e6,lang:'en'}),
    err=>err.name==='InputError'&&!/[\u4e00-\u9fff]/.test(err.message)
  );
  assert.throws(
    ()=>api.section({type:'hollow',D:40,d:40,lang:'en'}),
    err=>err.name==='InputError'&&!/[\u4e00-\u9fff]/.test(err.message)
  );
});

test('v0.2 双语计算书格式化：中英文完整输出且英文无中文残留',()=>{
  const zh=api.formatCalculationText({
    lang:'zh',title:'简支梁满跨均布载荷',inputs:[{label:'q',value:'5',unit:'N/mm'}],
    formulas:[['Mmax = qL²/8','跨中弯矩']],steps:['Mmax = 2500 N·m'],
    results:[{name:'Mmax',displayValue:'2500',unit:'N·m'}],assumptions:['线弹性小变形']
  });
  const en=api.formatCalculationText({
    lang:'en',title:'Simply Supported Beam — Uniform Load',inputs:[{label:'q',value:'5',unit:'N/mm'}],
    formulas:[['Mmax = qL²/8','Midspan bending moment']],steps:['Mmax = 2500 N·m'],
    results:[{name:'Mmax',displayValue:'2500',unit:'N·m'}],assumptions:['Linear-elastic small deflections']
  });
  assert.ok(zh.includes('材料力学计算工具箱')&&zh.includes('2500'));
  assert.ok(en.includes('Mechanics of Materials')&&en.includes('2500'));
  assert.ok(!/[\u4e00-\u9fff]/.test(en),`English calculation sheet leaked Chinese: ${en}`);
});

test('v0.2 均布载荷超大跨长零载荷时弯矩采样点坐标保持有限且端点与零弯矩精确',()=>{
  for(const caseType of ['ss_udl','cant_udl']){
    const r=api.beamCase({caseType,L:1e308,E:200,I:8e6,q:0});
    assert.equal(r.deflection,0);
    assert.equal(r.momentPoints.length,41);
    assert.equal(r.momentPoints[0].x,0);
    assert.equal(r.momentPoints[r.momentPoints.length-1].x,1e308);
    for(const pt of r.momentPoints){
      assert.ok(Number.isFinite(pt.x),`${caseType} moment point x overflowed: ${pt.x}`);
      assert.equal(pt.y,0);
      assert.equal(pt.yNm,0);
    }
  }
});
