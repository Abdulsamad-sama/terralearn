"use client";

import { useState, type DragEvent } from "react";
import type { ImportIssue, ParsedImportRow, PrintableCredentialItem } from "@terralearn/lms";
import { MAX_CHUNK_SIZE } from "@terralearn/lms/options";
import { buildPrintableCredentialsAction, commitImportChunkAction, validateImportAction } from "@/lib/actions/import";
import { UploadIcon } from "../icons";
import { ObFrame } from "./ob-frame";
import { CredentialCards } from "./credential-cards";

export type UploadKind = "school" | "org";

const WORDS: Record<UploadKind, { person: string; group: string; groups: string; column: string }> = {
  school: { person: "students", group: "Class", groups: "classes", column: "class" },
  org: { person: "learners", group: "Centre", groups: "learning centres", column: "centre" },
};

const MAX_FILE_BYTES = 500_000;

type Checked = { fileName: string; rows: ParsedImportRow[]; errors: ImportIssue[] };

function downloadText(fileName: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function templateCsv(kind: UploadKind) {
  const w = WORDS[kind];
  return `First name,Last name,${w.group},Password (optional)\r\nAda,Obi,${kind === "school" ? "Primary 3A" : "Kano centre"},\r\n`;
}

/** Spreadsheet (CSV) upload: check the list, add everyone, then print or download their log-ins. */
export function UploadLearners({
  kind,
  step,
  total,
  onFinish,
  finishLabel,
}: {
  kind: UploadKind;
  step: number;
  total: number;
  onFinish: () => void;
  finishLabel?: string;
}) {
  const w = WORDS[kind];
  const [checked, setChecked] = useState<Checked | null>(null);
  const [created, setCreated] = useState<PrintableCredentialItem[] | null>(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [consent, setConsent] = useState(false);

  async function readFile(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!/\.csv$/i.test(file.name)) {
      setError("Please save your spreadsheet as a CSV file first (in Excel or Google Sheets: File, then Save as or Download, then CSV).");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("That file is too big. Split it into smaller files of up to 500 people each.");
      return;
    }
    setBusy(true);
    const result = await validateImportAction({ csv: await file.text() });
    setBusy(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    const headerErrors = result.data.errors.filter((e) => e.rowIndex === 0);
    if (headerErrors.length) {
      setError(headerErrors.map((e) => e.message).join(" "));
      return;
    }
    setChecked({ fileName: file.name, rows: result.data.rows, errors: result.data.errors });
  }

  async function addEveryone(rows: ParsedImportRow[]) {
    setBusy(true);
    setError("");
    const importKey = crypto.randomUUID();
    const done: PrintableCredentialItem[] = [];
    for (let i = 0; i < rows.length; i += MAX_CHUNK_SIZE) {
      setProgress(`Adding ${Math.min(i + MAX_CHUNK_SIZE, rows.length)} of ${rows.length}…`);
      const result = await commitImportChunkAction({ importKey, rows: rows.slice(i, i + MAX_CHUNK_SIZE), createMissingClasses: true, guardianConsent: true });
      if (!result.ok) {
        setError(`${result.message} ${done.length} ${w.person} were added before this stopped.`);
        break;
      }
      for (const r of result.data.results) {
        if (r.status === "created") {
          done.push({ displayName: r.displayName, learnerCode: r.learnerCode, temporaryPassword: r.temporaryPassword, className: r.className });
        }
      }
    }
    setProgress("");
    setBusy(false);
    setCreated(done);
  }

  async function downloadList() {
    if (!created) return;
    const result = await buildPrintableCredentialsAction({ items: created });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    downloadText(`terralearn-${w.person}-log-ins.csv`, result.data.csv);
  }

  if (created) {
    const groups = new Set(created.map((c) => c.className)).size;
    return (
      <ObFrame step={step} total={total} mascot={kind === "school" ? "nini" : "taiwo"} title={`${created.length.toLocaleString()} ${w.person} added!`}
        text="Each one has a learner code and a starting password." error={error} nextLabel={finishLabel} onNext={onFinish}>
        <div className="card">
          <div className="sum">
            <div><b>{created.length.toLocaleString()}</b><span>{w.person} added</span></div>
            <div><b>{groups}</b><span>{w.groups}</span></div>
          </div>
          <p className="para">
            Print log-in cards to hand out, or download the list for your records. This is the only time the starting passwords are shown.
          </p>
          <p className="btnrow noprint">
            <button type="button" className="btn pri" onClick={() => window.print()}>Print log-in cards</button>
            <button type="button" className="btn sec" onClick={downloadList}>Download list</button>
          </p>
        </div>
        <CredentialCards items={created} groupLabel={w.group} />
      </ObFrame>
    );
  }

  if (checked) {
    const badRows = new Set(checked.errors.map((e) => e.rowIndex));
    const good = checked.rows.filter((r) => !badRows.has(r.rowIndex));
    const groups = new Set(good.map((r) => r.className.toLowerCase())).size;
    const fixes = checked.errors.slice(0, 8);
    return (
      <ObFrame step={step} total={total} mascot={kind === "school" ? "nini" : "taiwo"} title="Check your list" text={`From ${checked.fileName}`}
        error={error} canGo={consent && good.length > 0} busy={busy}
        nextLabel={busy ? progress : `Add ${good.length.toLocaleString()} ${w.person}`} onNext={() => addEveryone(good)}>
        <div className="sum">
          <div><b>{checked.rows.length.toLocaleString()}</b><span>{w.person} found</span></div>
          <div><b>{groups}</b><span>{w.groups}</span></div>
          {badRows.size ? <div className="warn"><b>{badRows.size}</b><span>{badRows.size === 1 ? "row needs" : "rows need"} fixing</span></div> : null}
        </div>
        {fixes.length ? (
          <ul className="fix">
            {fixes.map((f) => <li key={`${f.rowIndex}-${f.field}`}><b>Row {f.rowIndex + 1}:</b> {f.message}</li>)}
            {checked.errors.length > fixes.length ? <li>…and {checked.errors.length - fixes.length} more.</li> : null}
          </ul>
        ) : null}
        {badRows.size ? <p className="small">Rows that need fixing are left out. Fix them in your spreadsheet and upload them again later.</p> : null}
        <div className="scroll">
          <table className="tbl">
            <thead><tr><th>First name</th><th>Last name</th><th>{w.group}</th></tr></thead>
            <tbody>
              {checked.rows.slice(0, 5).map((r) => (
                <tr key={r.rowIndex}>
                  {[r.firstName, r.lastName, r.className].map((v, i) => v ? <td key={i}>{v}</td> : <td key={i} className="bad">Missing</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small">Showing the first {Math.min(5, checked.rows.length)} rows.</p>
        <label className="small"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> A parent or guardian of every person on this list has agreed to TerraLearn holding their details. <a href="https://terralearn.org/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a></label>
        <div className="links"><button type="button" onClick={() => { setChecked(null); setConsent(false); }}>Upload a different file</button></div>
      </ObFrame>
    );
  }

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setOver(false);
    void readFile(e.dataTransfer.files[0]);
  };

  return (
    <ObFrame step={step} total={total} mascot={kind === "school" ? "nini" : "taiwo"} title={`Add all your ${w.person} at once`}
      text="No need to type them one by one. Upload a spreadsheet and we’ll create every account." error={error}
      canGo={false} busy={busy} nextLabel={busy ? "Checking…" : "Continue"} onNext={() => undefined}
      skipLabel="Do this later" onSkip={onFinish}>
      <label className={over ? "drop over" : "drop"} htmlFor={`file-${kind}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}>
        <input type="file" id={`file-${kind}`} accept=".csv,text/csv" onChange={(e) => void readFile(e.target.files?.[0])} />
        <UploadIcon />
        <b>Drop your spreadsheet here, or choose a file</b>
        <span>CSV file, saved from Excel or Google Sheets. Up to 500 {w.person} per upload.</span>
      </label>
      <p className="l mt">Your spreadsheet needs these columns</p>
      <div className="cols"><span>First name</span><span>Last name</span><span>{w.group}</span><span>Password (optional)</span></div>
      <div className="links">
        <button type="button" onClick={() => downloadText(`terralearn-${w.person}-template.csv`, templateCsv(kind))}>Download the template</button>
      </div>
    </ObFrame>
  );
}
