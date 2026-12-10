import { analyze, parseTable } from './assets/giftgate.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from './data/samples.js';
for (const [name, txt] of [['bad',SAMPLE_BAD_KO],['clean',SAMPLE_CLEAN_KO],['badEN',SAMPLE_BAD_EN],['cleanEN',SAMPLE_CLEAN_EN]]) {
  const p = parseTable(txt);
  const r = analyze(p.rows);
  console.log('==',name,'rows',p.rows.length,'score',r.score,r.grade,'blocked',r.blocked,'findings',r.findings.length,r.counts);
  console.log('verdicts', r.stats);
  console.log('axes', r.axes);
  console.log('rows', r.rows.map(x=>[x.no,x.verdict,x.findings.map(f=>f.code).join('+')]));
  console.log('providers', r.providerRows);
}
