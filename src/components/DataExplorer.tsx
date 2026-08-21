import { Download, FileDown, Pencil, Plus, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import type { DataRecord } from '../types';
import { Button, EmptyState, Field, IconButton, Modal } from './ui';

interface DataExplorerProps {
  name: string;
  description: string;
  columns: string[];
  rows: DataRecord[];
  readOnly?: boolean;
  onChange: (rows: DataRecord[]) => void;
}

export const DataExplorer = ({ name, description, columns, rows, readOnly = false, onChange }: DataExplorerProps) => {
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<DataRecord | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const filtered = useMemo(() => rows.filter((item) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase())), [rows, query]);

  const startAdd = () => setEditing({ id: crypto.randomUUID(), ...Object.fromEntries(columns.map((column) => [column, ''])) });
  const saveRecord = (record: DataRecord) => {
    const firstColumn = columns[0];
    if (!String(record[firstColumn] ?? '').trim()) { setErrors([`${firstColumn} is required.`]); return; }
    const exists = rows.some((x) => x.id !== record.id && String(x[firstColumn]).toLowerCase() === String(record[firstColumn]).toLowerCase());
    if (exists) { setErrors([`${firstColumn} must be unique.`]); return; }
    onChange(rows.some((x) => x.id === record.id) ? rows.map((x) => x.id === record.id ? record : x) : [record, ...rows]);
    setErrors([]); setEditing(null);
  };
  const remove = (id: string) => { if (window.confirm('Delete this demo record? References are checked before commit.')) onChange(rows.filter((x) => x.id !== id)); };
  const downloadTemplate = () => {
    const sheet = XLSX.utils.json_to_sheet([Object.fromEntries(columns.map((x) => [x, '']))]);
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, name.slice(0, 28));
    XLSX.writeFile(book, `${name.replaceAll(' ', '_')}_template.xlsx`);
  };
  const exportData = () => {
    const sheet = XLSX.utils.json_to_sheet(rows.map(({ id: _id, ...rest }) => rest));
    const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book, sheet, name.slice(0, 28));
    XLSX.writeFile(book, `${name.replaceAll(' ', '_')}.xlsx`);
  };
  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const data = await file.arrayBuffer();
      const book = XLSX.read(data); const first = book.Sheets[book.SheetNames[0]];
      const imported = XLSX.utils.sheet_to_json<Record<string, string | number | boolean | null>>(first, { defval: '' });
      const missing = columns.filter((column) => !imported.length || !(column in imported[0]));
      if (missing.length) { setErrors([`Missing columns: ${missing.join(', ')}`]); return; }
      const normalized = imported.map((item) => ({ id: crypto.randomUUID(), ...Object.fromEntries(columns.map((column) => [column, item[column] ?? ''])) })) as DataRecord[];
      onChange([...rows, ...normalized]); setErrors([]);
    } catch (error) { setErrors([`Import failed: ${error instanceof Error ? error.message : 'Invalid file'}`]); }
    if (inputRef.current) inputRef.current.value = '';
  };

  return <div className="data-explorer">
    <div className="detail-toolbar">
      <div><h2>{name}</h2><p>{description}</p></div>
      <div className="toolbar-actions">
        <span className="search"><Search size={15} /><input aria-label={`Search ${name}`} placeholder="Search records" value={query} onChange={(e) => setQuery(e.target.value)} /></span>
        <Button onClick={downloadTemplate}><FileDown size={15} />Template</Button>
        <Button onClick={exportData}><Download size={15} />Export</Button>
        {!readOnly && <><input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden onChange={(e) => void importData(e.target.files?.[0])} /><Button onClick={() => inputRef.current?.click()}><Upload size={15} />Import</Button><Button variant="primary" onClick={startAdd}><Plus size={15} />Add record</Button></>}
      </div>
    </div>
    {errors.length > 0 && <div className="alert alert--error">{errors.map((x) => <div key={x}>{x}</div>)}</div>}
    <div className="table-wrap">
      {filtered.length ? <table><thead><tr>{columns.map((column) => <th key={column}><span className="resizable-heading">{column}</span></th>)}{!readOnly && <th>Actions</th>}</tr></thead><tbody>{filtered.map((record) => <tr key={record.id}>{columns.map((column) => <td key={column}>{String(record[column] ?? '')}</td>)}{!readOnly && <td><div className="row-actions"><IconButton label="Edit" onClick={() => setEditing({ ...record })}><Pencil size={15} /></IconButton><IconButton label="Delete" onClick={() => remove(record.id)}><Trash2 size={15} /></IconButton></div></td>}</tr>)}</tbody></table> : <EmptyState title="No matching records" detail="Try a different search or add a new record." />}
    </div>
    {editing && <Modal title={rows.some((x) => x.id === editing.id) ? `Edit ${name}` : `Add ${name}`} onClose={() => { setEditing(null); setErrors([]); }}>
      <form className="form-grid" onSubmit={(e) => { e.preventDefault(); saveRecord(editing); }}>
        {columns.map((column) => <Field key={column} label={column}><input value={String(editing[column] ?? '')} onChange={(e) => setEditing({ ...editing, [column]: e.target.value })} /></Field>)}
        <div className="modal-actions"><Button type="button" onClick={() => setEditing(null)}>Cancel</Button><Button variant="primary" type="submit">Save record</Button></div>
      </form>
    </Modal>}
  </div>;
};
