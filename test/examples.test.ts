import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RtplTemplate, fieldLength } from '../src/model.ts';
import { examples } from '../src/examples.ts';

// Exempelmallarna på startskärmen ska vara giltiga mallar som Jeeves kan läsa.
for (const ex of examples()) {
  test(`exempel ${ex.id}: giltig mall`, () => {
    const t = RtplTemplate.parse(ex.text);
    assert.equal(t.kind, 'report');
    assert.deepEqual(t.warnings, []);
    assert.equal(t.serialize(), ex.text);
    assert.deepEqual(t.overlays, (ex.overlays ?? []).map((o) => o.name));
    let n = 0;
    for (const c of t.copies) for (const fr of c.frames) {
      assert.equal(fr.get('name').startsWith('Frame_'), true);
      for (const w of fr.windows) {
        assert.equal(w.count, 34, `fönstret ${w.get('name')}`);
        for (const f of w.fields) { n++; assert.equal(f.count, fieldLength(t.version), `fält i ${w.get('name')}`); }
      }
    }
    assert.ok(n > 10);
    for (const o of ex.overlays ?? []) {
      const ov = RtplTemplate.parse(o.text);
      assert.equal(ov.kind, 'overlay');
      assert.deepEqual(ov.warnings, []);
      assert.equal(ov.serialize(), o.text);
      for (const w of ov.overlayFrame!.windows) for (const f of w.fields) assert.equal(f.count, fieldLength(ov.version));
    }
  });
}
