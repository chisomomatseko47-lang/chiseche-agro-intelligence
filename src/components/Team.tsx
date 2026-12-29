import { useState } from 'react';
import { FarmStore, Employee } from '../lib/types';
import { Plus, Trash2, Pencil, Check, X, Users, MapPin, CalendarClock, Phone } from 'lucide-react';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const CYCLES: Employee['payCycle'][] = ['weekly', 'fortnightly', 'monthly'];

function daysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

export default function Team({
  store,
  updateStore,
}: {
  store: FarmStore;
  updateStore: (u: Partial<FarmStore>) => void;
}) {
  const employees = store.employees || [];
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const blank = { name: '', role: '', location: '', duties: '', phone: '', payAmount: '', payCycle: 'monthly' as Employee['payCycle'], payDate: '', notes: '' };
  const [form, setForm] = useState(blank);

  const startAdd = () => { setForm(blank); setEditId(null); setShowAdd(true); };
  const startEdit = (e: Employee) => {
    setForm({ name: e.name, role: e.role, location: e.location, duties: e.duties, phone: e.phone, payAmount: String(e.payAmount || ''), payCycle: e.payCycle, payDate: e.payDate, notes: e.notes });
    setEditId(e.id); setShowAdd(true);
  };

  const save = () => {
    if (!form.name.trim()) return;
    const emp: Employee = {
      id: editId || uid(),
      name: form.name.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      duties: form.duties.trim(),
      phone: form.phone.trim(),
      payAmount: parseFloat(form.payAmount) || 0,
      payCycle: form.payCycle,
      payDate: form.payDate,
      notes: form.notes.trim(),
    };
    updateStore({ employees: editId ? employees.map(e => e.id === editId ? emp : e) : [...employees, emp] });
    setShowAdd(false); setEditId(null); setForm(blank);
  };

  const remove = (id: string) => { if (confirm('Remove this employee?')) updateStore({ employees: employees.filter(e => e.id !== id) }); };

  const totalMonthly = employees.reduce((s, e) => {
    const mult = e.payCycle === 'weekly' ? 4 : e.payCycle === 'fortnightly' ? 2 : 1;
    return s + (e.payAmount || 0) * mult;
  }, 0);

  const input = 'w-full rounded-lg border border-[#2a2419] bg-[#0f0d09] px-3 py-2 text-sm text-[#f5f0e6] outline-none focus:border-[#4A7C24]';
  const labelCls = 'mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#a39b8b]';

  return (
    <div className="min-h-screen bg-[#0f0d09] px-5 py-6 md:px-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#f5f0e6]">Team</h1>
          <p className="mt-1 text-sm text-[#a39b8b]">Staff, duties, work areas &amp; pay dates.</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wide text-[#a39b8b]">Est. monthly wages</div>
          <div className="text-xl font-bold text-[#f5f0e6]">K{totalMonthly.toLocaleString()}</div>
        </div>
      </div>

      <div className="space-y-3">
        {employees.length === 0 && !showAdd && (
          <div className="rounded-xl border border-dashed border-[#2a2419] p-8 text-center text-sm text-[#a39b8b]">
            No employees yet. Add your team below.
          </div>
        )}

        {employees.map(e => {
          const d = daysUntil(e.payDate);
          const payLabel =
            d === null ? 'No pay date set' :
            d < 0 ? `Pay overdue by ${Math.abs(d)}d` :
            d === 0 ? 'Pay due TODAY' :
            `Pay in ${d}d`;
          const payColor = d === null ? 'text-[#6b6355]' : d <= 0 ? 'text-[#f0a090]' : d <= 3 ? 'text-[#D4831A]' : 'text-[#90c060]';
          return (
            <div key={e.id} className="rounded-xl border border-[#2a2419] bg-[#17140d] p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4A7C24]/20 text-sm font-bold text-[#90c060]">
                    {e.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                  </span>
                  <div>
                    <div className="font-semibold text-[#f5f0e6]">{e.name}</div>
                    {e.role && <div className="text-[11px] text-[#a39b8b]">{e.role}</div>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => startEdit(e)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#D4831A]"><Pencil size={13} /></button>
                  <button onClick={() => remove(e.id)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#f0a090]"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-[#c9c0b0] sm:grid-cols-2">
                {e.location && <div className="flex items-center gap-1.5"><MapPin size={12} className="text-[#6b6355]" /> {e.location}</div>}
                {e.phone && <div className="flex items-center gap-1.5"><Phone size={12} className="text-[#6b6355]" /> {e.phone}</div>}
                <div className={`flex items-center gap-1.5 ${payColor}`}>
                  <CalendarClock size={12} /> {payLabel}{e.payAmount ? ` · K${e.payAmount.toLocaleString()}/${e.payCycle === 'weekly' ? 'wk' : e.payCycle === 'fortnightly' ? '2wk' : 'mo'}` : ''}
                </div>
              </div>
              {e.duties && <div className="mt-2 rounded-lg bg-[#0f0d09] p-2 text-xs text-[#8a8070]"><span className="font-semibold text-[#a39b8b]">Duties: </span>{e.duties}</div>}
            </div>
          );
        })}

        {showAdd ? (
          <div className="rounded-xl border border-[#4A7C24]/40 bg-[#17140d] p-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Name</label><input value={form.name} onChange={ev => setForm({ ...form, name: ev.target.value })} placeholder="Full name" className={input} /></div>
              <div><label className={labelCls}>Role</label><input value={form.role} onChange={ev => setForm({ ...form, role: ev.target.value })} placeholder="e.g. Poultry attendant" className={input} /></div>
              <div><label className={labelCls}>Works where</label><input value={form.location} onChange={ev => setForm({ ...form, location: ev.target.value })} placeholder="e.g. Broiler house + quails" className={input} /></div>
              <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={ev => setForm({ ...form, phone: ev.target.value })} placeholder="+260…" className={input} /></div>
              <div><label className={labelCls}>Pay amount (K)</label><input type="number" value={form.payAmount} onChange={ev => setForm({ ...form, payAmount: ev.target.value })} placeholder="0" className={input} /></div>
              <div><label className={labelCls}>Pay cycle</label><select value={form.payCycle} onChange={ev => setForm({ ...form, payCycle: ev.target.value as Employee['payCycle'] })} className={input + ' capitalize'}>{CYCLES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div><label className={labelCls}>Next pay date</label><input type="date" value={form.payDate} onChange={ev => setForm({ ...form, payDate: ev.target.value })} className={input} /></div>
            </div>
            <div className="mt-3"><label className={labelCls}>Duties</label><input value={form.duties} onChange={ev => setForm({ ...form, duties: ev.target.value })} placeholder="e.g. Feeding, watering, cleaning broiler house; lock up birds at dusk" className={input} /></div>
            <div className="mt-4 flex gap-2">
              <button onClick={save} className="flex items-center gap-1.5 rounded-lg bg-[#4A7C24] px-4 py-2 text-sm font-semibold text-white"><Check size={15} /> Save</button>
              <button onClick={() => { setShowAdd(false); setEditId(null); }} className="flex items-center gap-1.5 rounded-lg bg-[#2a2419] px-4 py-2 text-sm text-[#a39b8b]"><X size={15} /> Cancel</button>
            </div>
          </div>
        ) : (
          <button onClick={startAdd} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#2a2419] py-3 text-sm font-medium text-[#a39b8b] hover:border-[#4A7C24] hover:text-[#f5f0e6]">
            <Plus size={16} /> Add employee
          </button>
        )}
      </div>
    </div>
  );
}
