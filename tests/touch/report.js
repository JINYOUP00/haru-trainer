// Prints a short plain-Korean result at the end, and writes the same to test-results/report.md
const fs = require('fs');
const path = require('path');
class Report {
  constructor() { this.rows = new Map(); }
  onTestEnd(test, result) { this.rows.set(test.id, { title: test.title, file: path.basename(test.location.file), ok: test.outcome() === 'expected' || test.outcome() === 'flaky', flaky: test.outcome() === 'flaky', error: (result.error && (result.error.message || '')) || '', shots: result.attachments.filter((a) => a.path && a.contentType === 'image/png').map((a) => a.path) }); }
  onEnd() {
    const all = [...this.rows.values()], bad = all.filter((r) => !r.ok), flaky = all.filter((r) => r.flaky);
    const clean = (s) => s.replace(/\u001b\[[0-9;]*m/g, '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 4).join(' / ');
    const out = [];
    out.push(bad.length ? `하루젤리 손가락 동작 점검: ${all.length}가지 중 ${bad.length}가지가 이상해요. 배포하면 안 돼요.` : `하루젤리 손가락 동작 점검: ${all.length}가지 모두 통과했어요.`);
    for (const r of bad) { out.push(`- ✘ ${r.title}`); out.push(`    ${clean(r.error)}`); for (const s of r.shots) out.push(`    화면: ${s}`); }
    if (flaky.length) { out.push('한 번 실패했다가 다시 하니 통과한 것 (가끔 생기는 문제일 수 있어요):'); for (const r of flaky) out.push(`- ${r.title}`); }
    const text = out.join('\n');
    console.log('\n' + text + '\n');
    try { const dir = path.join(__dirname, 'test-results'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'report.md'), text + '\n'); } catch (_) {}
    if (process.env.GITHUB_STEP_SUMMARY) { try { fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text.replace(/\n/g, '\n\n') + '\n'); } catch (_) {} }
  }
}
module.exports = Report;
