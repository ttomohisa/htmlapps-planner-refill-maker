import assert from 'node:assert/strict';
import test from 'node:test';
import {loadPlanner} from './helpers/planner-harness.mjs';

test('manual ring margin limit follows oriented width, and invalid preferences remain visible', async () => {
  const h = loadPlanner(undefined,{savedSettings:{ringMarginMode:'manual',ringMarginManual:30}});
  assert.equal(h.get('ringMarginValue').value,'30');
  assert.equal(h.get('ringMarginValue').max,'30');
  await h.radio('plannerSize','micro5');
  assert.equal(h.get('ringMarginValue').max,'21.7');
  assert.match(h.get('ringMarginLimit').textContent,/21\.7/);
  assert.equal(h.get('ringMarginValue').value,'30');
  assert.equal(h.app.state.ringMarginManual,30);
  assert.ok(h.get('ringMarginError').textContent);
  assert.equal(h.get('ringMarginValue').attributes['aria-invalid'],'true');
  for (const id of ['generatePdfButton','trialPdfButton','saveSettingsButton']) assert.equal(h.get(id).disabled,true);
  assert.equal(h.get('saveSizeTestButton').disabled,false);
  await h.input('ringMarginValue','30','blur');
  assert.equal(h.get('ringMarginValue').value,'30');
  await h.radio('orientation','landscape');
  assert.equal(h.get('ringMarginValue').max,'30');
  assert.equal(h.get('generatePdfButton').disabled,false);
  await h.radio('orientation','portrait');
  assert.equal(h.get('generatePdfButton').disabled,true);
  await h.radio('ringMarginMode','auto');
  assert.equal(h.get('generatePdfButton').disabled,false);
  assert.equal(h.app.state.ringMarginManual,30);
  await h.radio('ringMarginMode','manual');
  assert.equal(h.get('ringMarginValue').value,'30');
  assert.equal(h.get('generatePdfButton').disabled,true);
  await h.input('ringMarginValue','21.7','change');
  assert.equal(h.get('generatePdfButton').disabled,false);
  assert.equal(h.app.state.ringMarginManual,21.7);
  assert.match(h.get('ringMarginSummaryText').textContent,/21\.7 mm/);
  await h.run(()=>h.app.createPdf());assert.ok(h.app.generatedPdf.blob);
  await h.radio('plannerSize','custom');
  await h.input('customWidth','40');await h.input('customHeight','60');
  assert.equal(h.get('ringMarginValue').max,'14');
  assert.equal(h.get('generatePdfButton').disabled,true);
});

test('older saved Micro5 settings remain unmodified and prompt for correction after startup', async () => {
  const h=loadPlanner(undefined,{language:'ja',savedSettings:{sizeKey:'micro5',ringMarginMode:'manual',ringMarginManual:30}});
  assert.equal(h.get('ringMarginValue').value,'30');
  assert.equal(h.app.state.ringMarginManual,30);
  assert.match(h.get('ringMarginLimit').textContent,/21\.7/);
  assert.equal(h.get('generatePdfButton').disabled,true);
  await h.input('ringMarginValue','12','change');
  assert.equal(h.get('generatePdfButton').disabled,false);
});

test('Micro5 five hole guides use physical 19mm pitch; landscape uses a center tick, never scaled holes', async () => {
  const h=loadPlanner();
  await h.radio('refillType','notes');await h.radio('plannerSize','micro5');
  h.app.state.showPunchGuides=true;
  for(const dpi of [120,180])for(const side of ['right','left']){
    const canvas=h.app.renderPageSpecCanvas({kind:'notes-lined',side,pageNo:1},62,105,dpi);
    const holes=canvas.getContext('2d').calls.filter(call=>call[0]==='arc');
    assert.equal(holes.length,5);
    holes.forEach((hole,index)=>{
      assert.ok(Math.abs(hole[1]/canvas.width*62-(side==='right'?6.35:55.65))<1e-7);
      assert.ok(Math.abs(hole[2]/canvas.height*105-(14.5+19*index))<1e-7);
    });
  }
  await h.radio('orientation','landscape');
  const canvas=h.app.renderPageSpecCanvas({kind:'notes-lined',side:'right',pageNo:1},105,62,180);
  const calls=canvas.getContext('2d').calls;
  assert.equal(calls.filter(call=>call[0]==='arc').length,0);
  assert.ok(calls.some(call=>call[0]==='moveTo'&&call[2]===canvas.height/2));
  h.app.state.showPunchGuides=false;
  await h.radio('orientation','portrait');
  const without=h.app.renderPageSpecCanvas({kind:'notes-lined',side:'left',pageNo:1},62,105,180);
  assert.equal(without.getContext('2d').calls.filter(call=>call[0]==='arc').length,0);
});
