import { useState, type FormEvent } from 'react';
import { apiRequest } from '../lib/api';
import type { ClassGroup, Homework, MaterialItem } from '../types';
import { MathText } from './MathText';

interface Props {
  homework: Homework[];
  materials: MaterialItem[];
  admin?: { classes: ClassGroup[]; token: string; refresh: () => Promise<void> };
  openMaterial?: (item: MaterialItem) => void;
}

export function HomeworkPanel({ homework, materials, admin, openMaterial }: Props) {
  const [classId, setClassId] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!admin || busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setMessage('');
    try {
      await apiRequest('/api/admin/homework', { method: 'POST', token: admin.token, body: Object.fromEntries(new FormData(form)) });
      form.reset();
      setClassId('');
      await admin.refresh();
      setMessage('Homework assigned.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not assign homework.');
    } finally { setBusy(false); }
  }
  const input = 'block w-full rounded-lg border border-border bg-background p-2 text-foreground';
  return <section className="min-w-0 space-y-4">
    <h2 className="text-xl font-semibold">Homework</h2>
    {admin && <form onSubmit={assign} className="grid gap-3 rounded-xl border border-border bg-card p-4">
      <label>Class<select required className={input} name="classId" value={classId} onChange={e => setClassId(e.target.value)}>
        <option value="">Choose a class</option>{admin.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      <label>Title<input required name="title" maxLength={160} className={input} /></label>
      <label>Instructions<textarea required name="instructions" maxLength={5000} rows={3} className={input} placeholder="Use $x^2$ for a formula." /></label>
      <label>Class material (optional)<select key={classId} name="materialId" className={input}>
        <option value="">No attachment</option>{materials.filter(m => m.classId === classId && !m.studentId).map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
      </select></label>
      <button disabled={busy} className="justify-self-start rounded-lg bg-primary px-4 py-2 text-primary-foreground">{busy ? 'Assigning…' : 'Assign homework'}</button>
      <span role="status">{message}</span>
    </form>}
    {!homework.length && <p>No homework assigned yet.</p>}
    {homework.map(h => {
      const material = materials.find(m => m.id === h.materialId);
      return <article key={h.id} className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-4">
        {admin && <small>{admin.classes.find(c => c.id === h.classId)?.name}</small>}
        <h3 className="break-words font-semibold">{h.title}</h3>
        <p><MathText text={h.instructions} /></p>
        {material && (openMaterial ? <button className="text-primary underline" onClick={() => openMaterial(material)}>Open {material.title}</button> : <small>Attached: {material.title}</small>)}
      </article>;
    })}
  </section>;
}
