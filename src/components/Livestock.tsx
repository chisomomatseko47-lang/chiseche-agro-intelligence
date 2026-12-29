import { useState } from 'react';
import { FarmStore, LivestockGroup, CropPlot, LivestockKind, HealthLog } from '../lib/types';
import { CARE_GUIDES, getCropGuide } from '../lib/careGuide';
import { Plus, Minus, Trash2, Pencil, Check, X, HeartPulse, Lightbulb, Syringe } from 'lucide-react';

const KIND_META: Record<LivestockKind, { label: string; emoji: string }> = {
  'broilers': { label: 'Broilers', emoji: '🐔' },
  'free-range': { label: 'Free-range birds', emoji: '🐓' },
  'layers': { label: 'Layers', emoji: '🥚' },
  'quails': { label: 'Quails', emoji: '🐦' },
  'ducks': { label: 'Ducks', emoji: '🦆' },
  'rabbits': { label: 'Rabbits', emoji: '🐇' },
  'pigs': { label: 'Pigs', emoji: '🐖' },
  'goats': { label: 'Goats', emoji: '🐐' },
  'cattle': { label: 'Cattle', emoji: '🐄' },
  'sheep': { label: 'Sheep', emoji: '🐑' },
  'other': { label: 'Other', emoji: '🐾' },
};

const ALL_KINDS = Object.keys(KIND_META) as LivestockKind[];

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const CROP_STAGES: CropPlot['stage'][] = ['planned', 'planted', 'growing', 'harvesting', 'harvested'];

export default function Livestock({
  store,
  updateStore,
}: {
  store: FarmStore;
  updateStore: (u: Partial<FarmStore>) => void;
}) {
  const [tab, setTab] = useState<'livestock' | 'crops' | 'health'>('livestock');
  const [expandedGuide, setExpandedGuide] = useState<string | null>(null);

  // Health log form
  const [hlGroup, setHlGroup] = useState('');
  const [hlType, setHlType] = useState<HealthLog['type']>('vaccination');
  const [hlDetail, setHlDetail] = useState('');
  const [hlCost, setHlCost] = useState('');
  const [hlDate, setHlDate] = useState(new Date().toISOString().slice(0, 10));

  // ---- Livestock handlers ----
  const [showAddAnimal, setShowAddAnimal] = useState(false);
  const [newKind, setNewKind] = useState<LivestockKind>('broilers');
  const [newLabel, setNewLabel] = useState('');
  const [newCount, setNewCount] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editCount, setEditCount] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const livestock = store.livestock || [];
  const crops = store.crops || [];

  const addAnimal = () => {
    if (!newCount && newCount !== '0') return;
    const g: LivestockGroup = {
      id: uid(),
      kind: newKind,
      label: newLabel.trim() || KIND_META[newKind].label,
      count: parseInt(newCount) || 0,
      ageDays: newAge ? parseInt(newAge) : undefined,
      startDate: newAge ? new Date(Date.now() - parseInt(newAge) * 86400000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      notes: newNotes.trim(),
      updatedAt: new Date().toISOString(),
    };
    updateStore({ livestock: [...livestock, g] });
    setShowAddAnimal(false);
    setNewLabel(''); setNewCount(''); setNewAge(''); setNewNotes(''); setNewKind('broilers');
  };

  const bump = (id: string, delta: number) => {
    updateStore({
      livestock: livestock.map(g =>
        g.id === id ? { ...g, count: Math.max(0, g.count + delta), updatedAt: new Date().toISOString() } : g
      ),
    });
  };

  const startEdit = (g: LivestockGroup) => {
    setEditId(g.id); setEditCount(String(g.count)); setEditNotes(g.notes);
  };
  const saveEdit = (id: string) => {
    updateStore({
      livestock: livestock.map(g =>
        g.id === id ? { ...g, count: parseInt(editCount) || 0, notes: editNotes, updatedAt: new Date().toISOString() } : g
      ),
    });
    setEditId(null);
  };
  const removeAnimal = (id: string) => {
    if (confirm('Remove this group?')) updateStore({ livestock: livestock.filter(g => g.id !== id) });
  };

  // ---- Crop handlers ----
  const [showAddCrop, setShowAddCrop] = useState(false);
  const [cropName, setCropName] = useState('');
  const [cropHa, setCropHa] = useState('');
  const [cropPlanted, setCropPlanted] = useState('');
  const [cropHarvest, setCropHarvest] = useState('');
  const [cropStage, setCropStage] = useState<CropPlot['stage']>('growing');
  const [editCropId, setEditCropId] = useState<string | null>(null);
  const [editHa, setEditHa] = useState('');
  const [editCropStage, setEditCropStage] = useState<CropPlot['stage']>('growing');

  const addCrop = () => {
    if (!cropName.trim()) return;
    const c: CropPlot = {
      id: uid(),
      crop: cropName.trim(),
      hectares: parseFloat(cropHa) || 0,
      plantedDate: cropPlanted || undefined,
      expectedHarvestDate: cropHarvest || undefined,
      stage: cropStage,
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    updateStore({ crops: [...crops, c] });
    setShowAddCrop(false);
    setCropName(''); setCropHa(''); setCropPlanted(''); setCropHarvest(''); setCropStage('growing');
  };
  const saveCropEdit = (id: string) => {
    updateStore({
      crops: crops.map(c =>
        c.id === id ? { ...c, hectares: parseFloat(editHa) || 0, stage: editCropStage, updatedAt: new Date().toISOString() } : c
      ),
    });
    setEditCropId(null);
  };
  const removeCrop = (id: string) => {
    if (confirm('Remove this crop?')) updateStore({ crops: crops.filter(c => c.id !== id) });
  };

  // ---- Health log handlers ----
  const healthLogs = store.healthLogs || [];
  const addHealthLog = () => {
    if (!hlDetail.trim()) return;
    const group = livestock.find(g => g.id === hlGroup);
    const log: HealthLog = {
      id: uid(),
      date: hlDate,
      groupId: group?.id,
      groupLabel: group ? group.label : 'General',
      type: hlType,
      detail: hlDetail.trim(),
      cost: hlCost ? parseFloat(hlCost) : undefined,
    };
    // Also log the cost into accounting if given
    const updates: Partial<FarmStore> = { healthLogs: [log, ...healthLogs] };
    if (log.cost && log.cost > 0) {
      updates.costs = [
        {
          id: uid(),
          date: hlDate,
          category: log.type === 'vaccination' ? 'vaccine' : 'medication',
          description: `${log.type}: ${log.detail} (${log.groupLabel})`,
          amount: log.cost,
          batch: 'general',
        },
        ...store.costs,
      ];
    }
    updateStore(updates);
    setHlDetail(''); setHlCost('');
  };
  const removeHealthLog = (id: string) => updateStore({ healthLogs: healthLogs.filter(l => l.id !== id) });

  const totalAnimals = livestock.reduce((s, g) => s + g.count, 0);
  const totalHa = crops.reduce((s, c) => s + c.hectares, 0);

  const HL_TYPES: HealthLog['type'][] = ['vaccination', 'deworming', 'treatment', 'health-check', 'breeding', 'death', 'other'];

  const input = 'w-full rounded-lg border border-[#2a2419] bg-[#0f0d09] px-3 py-2 text-sm text-[#f5f0e6] outline-none focus:border-[#4A7C24]';
  const labelCls = 'mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#a39b8b]';

  return (
    <div className="min-h-screen bg-[#0f0d09] px-5 py-6 md:px-8" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#f5f0e6]">Livestock &amp; Crops</h1>
        <p className="mt-1 text-sm text-[#a39b8b]">Your whole farm — update any count any time.</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-2">
        {(['livestock', 'crops', 'health'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              tab === t ? 'bg-[#4A7C24] text-white' : 'bg-[#17140d] text-[#a39b8b] hover:text-[#f5f0e6]'
            }`}
          >
            {t === 'livestock' ? `Livestock · ${totalAnimals}` : t === 'crops' ? `Crops · ${totalHa}ha` : 'Health & Care'}
          </button>
        ))}
      </div>

      {tab === 'livestock' && (
        <div className="space-y-3">
          {livestock.length === 0 && !showAddAnimal && (
            <div className="rounded-xl border border-dashed border-[#2a2419] p-8 text-center text-sm text-[#a39b8b]">
              No livestock yet. Add your first group below.
            </div>
          )}

          {livestock.map(g => (
            <div key={g.id} className="rounded-xl border border-[#2a2419] bg-[#17140d] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{KIND_META[g.kind].emoji}</span>
                  <div>
                    <div className="font-semibold text-[#f5f0e6]">{g.label}</div>
                    <div className="text-[11px] text-[#a39b8b]">
                      {KIND_META[g.kind].label}
                      {typeof g.ageDays === 'number' ? ` · ${g.ageDays} days old` : ''}
                    </div>
                  </div>
                </div>

                {editId === g.id ? (
                  <div className="flex items-center gap-2">
                    <input value={editCount} onChange={e => setEditCount(e.target.value)} className="w-20 rounded-lg border border-[#2a2419] bg-[#0f0d09] px-2 py-1 text-right text-sm text-[#f5f0e6] outline-none focus:border-[#4A7C24]" type="number" />
                    <button onClick={() => saveEdit(g.id)} className="rounded-lg bg-[#4A7C24] p-1.5 text-white"><Check size={15} /></button>
                    <button onClick={() => setEditId(null)} className="rounded-lg bg-[#2a2419] p-1.5 text-[#a39b8b]"><X size={15} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => bump(g.id, -1)} className="rounded-lg bg-[#2a2419] p-1.5 text-[#a39b8b] hover:text-[#f5f0e6]"><Minus size={14} /></button>
                    <span className="min-w-[3rem] text-center text-xl font-bold text-[#f5f0e6]">{g.count}</span>
                    <button onClick={() => bump(g.id, 1)} className="rounded-lg bg-[#2a2419] p-1.5 text-[#a39b8b] hover:text-[#f5f0e6]"><Plus size={14} /></button>
                    <button onClick={() => setExpandedGuide(expandedGuide === g.id ? null : g.id)} className="ml-1 rounded-lg p-1.5 text-[#6b6355] hover:text-[#4A7C24]" title="Care tips"><Lightbulb size={13} /></button>
                    <button onClick={() => startEdit(g)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#D4831A]"><Pencil size={13} /></button>
                    <button onClick={() => removeAnimal(g.id)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#f0a090]"><Trash2 size={13} /></button>
                  </div>
                )}
              </div>
              {editId === g.id ? (
                <input value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="Notes (e.g. 3 pregnant, 2 male)" className="mt-3 w-full rounded-lg border border-[#2a2419] bg-[#0f0d09] px-3 py-1.5 text-xs text-[#f5f0e6] outline-none focus:border-[#4A7C24]" />
              ) : g.notes ? (
                <div className="mt-2 text-xs text-[#8a8070]">{g.notes}</div>
              ) : null}

              {expandedGuide === g.id && (
                <div className="mt-3 space-y-3 rounded-lg border border-[#2a2419] bg-[#0f0d09] p-3">
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#4A7C24]"><Lightbulb size={12} /> Daily care</div>
                    <ul className="space-y-1">
                      {CARE_GUIDES[g.kind].dailyTips.map((t, i) => <li key={i} className="flex gap-2 text-xs text-[#c9c0b0]"><span className="text-[#4A7C24]">•</span>{t}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#D4831A]"><Syringe size={12} /> Health schedule</div>
                    <ul className="space-y-1">
                      {CARE_GUIDES[g.kind].healthSchedule.map((h, i) => <li key={i} className="flex gap-2 text-xs text-[#c9c0b0]"><span className="font-semibold text-[#D4831A] min-w-[5.5rem]">{h.when}</span>{h.task}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#90c060]">💰 Make money</div>
                    <ul className="space-y-1">
                      {CARE_GUIDES[g.kind].revenueIdeas.map((r, i) => <li key={i} className="flex gap-2 text-xs text-[#c9c0b0]"><span className="text-[#90c060]">•</span>{r}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}

          {showAddAnimal ? (
            <div className="rounded-xl border border-[#4A7C24]/40 bg-[#17140d] p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Animal</label>
                  <select value={newKind} onChange={e => setNewKind(e.target.value as LivestockKind)} className={input}>
                    {ALL_KINDS.map(k => <option key={k} value={k}>{KIND_META[k].emoji} {KIND_META[k].label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>How many</label>
                  <input value={newCount} onChange={e => setNewCount(e.target.value)} type="number" placeholder="0" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Label (optional)</label>
                  <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder="e.g. Breeding sows" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Age in days (optional)</label>
                  <input value={newAge} onChange={e => setNewAge(e.target.value)} type="number" placeholder="e.g. 25" className={input} />
                </div>
              </div>
              <div className="mt-3">
                <label className={labelCls}>Notes (optional)</label>
                <input value={newNotes} onChange={e => setNewNotes(e.target.value)} placeholder="e.g. 3 pregnant, 2 male" className={input} />
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={addAnimal} className="rounded-lg bg-[#4A7C24] px-4 py-2 text-sm font-semibold text-white">Save</button>
                <button onClick={() => setShowAddAnimal(false)} className="rounded-lg bg-[#2a2419] px-4 py-2 text-sm text-[#a39b8b]">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowAddAnimal(true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#2a2419] py-3 text-sm font-medium text-[#a39b8b] hover:border-[#4A7C24] hover:text-[#f5f0e6]">
              <Plus size={16} /> Add livestock group
            </button>
          )}
        </div>
      )}

      {tab === 'crops' && (
        <div className="space-y-3">
          {crops.length === 0 && !showAddCrop && (
            <div className="rounded-xl border border-dashed border-[#2a2419] p-8 text-center text-sm text-[#a39b8b]">
              No crops yet. Add your first plot below.
            </div>
          )}

          {crops.map(c => (
            <div key={c.id} className="rounded-xl border border-[#2a2419] bg-[#17140d] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🌾</span>
                  <div>
                    <div className="font-semibold text-[#f5f0e6]">{c.crop}</div>
                    <div className="text-[11px] capitalize text-[#a39b8b]">
                      {c.stage}
                      {c.expectedHarvestDate ? ` · harvest ${c.expectedHarvestDate}` : ''}
                    </div>
                  </div>
                </div>
                {editCropId === c.id ? (
                  <div className="flex items-center gap-2">
                    <input value={editHa} onChange={e => setEditHa(e.target.value)} type="number" step="0.1" className="w-20 rounded-lg border border-[#2a2419] bg-[#0f0d09] px-2 py-1 text-right text-sm text-[#f5f0e6] outline-none focus:border-[#4A7C24]" />
                    <select value={editCropStage} onChange={e => setEditCropStage(e.target.value as CropPlot['stage'])} className="rounded-lg border border-[#2a2419] bg-[#0f0d09] px-2 py-1 text-xs capitalize text-[#f5f0e6] outline-none">
                      {CROP_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => saveCropEdit(c.id)} className="rounded-lg bg-[#4A7C24] p-1.5 text-white"><Check size={15} /></button>
                    <button onClick={() => setEditCropId(null)} className="rounded-lg bg-[#2a2419] p-1.5 text-[#a39b8b]"><X size={15} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-[#f5f0e6]">{c.hectares}<span className="text-xs font-normal text-[#a39b8b]"> ha</span></span>
                    <button onClick={() => setExpandedGuide(expandedGuide === c.id ? null : c.id)} className="ml-1 rounded-lg p-1.5 text-[#6b6355] hover:text-[#4A7C24]" title="Crop tips"><Lightbulb size={13} /></button>
                    <button onClick={() => { setEditCropId(c.id); setEditHa(String(c.hectares)); setEditCropStage(c.stage); }} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#D4831A]"><Pencil size={13} /></button>
                    <button onClick={() => removeCrop(c.id)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#f0a090]"><Trash2 size={13} /></button>
                  </div>
                )}
              </div>
              {expandedGuide === c.id && (
                <div className="mt-3 space-y-3 rounded-lg border border-[#2a2419] bg-[#0f0d09] p-3">
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#4A7C24]"><Lightbulb size={12} /> Growing tips</div>
                    <ul className="space-y-1">
                      {getCropGuide(c.crop).tips.map((t, i) => <li key={i} className="flex gap-2 text-xs text-[#c9c0b0]"><span className="text-[#4A7C24]">•</span>{t}</li>)}
                    </ul>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#90c060]">💰 Make money</div>
                    <ul className="space-y-1">
                      {getCropGuide(c.crop).revenueIdeas.map((r, i) => <li key={i} className="flex gap-2 text-xs text-[#c9c0b0]"><span className="text-[#90c060]">•</span>{r}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}

          {showAddCrop ? (
            <div className="rounded-xl border border-[#4A7C24]/40 bg-[#17140d] p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Crop</label>
                  <input value={cropName} onChange={e => setCropName(e.target.value)} placeholder="e.g. Maize" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Hectares</label>
                  <input value={cropHa} onChange={e => setCropHa(e.target.value)} type="number" step="0.1" placeholder="e.g. 1" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Planted date (optional)</label>
                  <input value={cropPlanted} onChange={e => setCropPlanted(e.target.value)} type="date" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Expected harvest (optional)</label>
                  <input value={cropHarvest} onChange={e => setCropHarvest(e.target.value)} type="date" className={input} />
                </div>
                <div>
                  <label className={labelCls}>Stage</label>
                  <select value={cropStage} onChange={e => setCropStage(e.target.value as CropPlot['stage'])} className={input + ' capitalize'}>
                    {CROP_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={addCrop} className="rounded-lg bg-[#4A7C24] px-4 py-2 text-sm font-semibold text-white">Save</button>
                <button onClick={() => setShowAddCrop(false)} className="rounded-lg bg-[#2a2419] px-4 py-2 text-sm text-[#a39b8b]">Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowAddCrop(true)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#2a2419] py-3 text-sm font-medium text-[#a39b8b] hover:border-[#4A7C24] hover:text-[#f5f0e6]">
              <Plus size={16} /> Add crop plot
            </button>
          )}
        </div>
      )}

      {tab === 'health' && (
        <div className="space-y-4">
          {/* Log a health event */}
          <div className="rounded-xl border border-[#2a2419] bg-[#17140d] p-4">
            <div className="mb-3 flex items-center gap-2 font-semibold text-[#f5f0e6]"><HeartPulse size={16} className="text-[#D4831A]" /> Log a health event</div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Animal group</label>
                <select value={hlGroup} onChange={e => setHlGroup(e.target.value)} className={input}>
                  <option value="">General / all</option>
                  {livestock.map(g => <option key={g.id} value={g.id}>{KIND_META[g.kind].emoji} {g.label}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Type</label>
                <select value={hlType} onChange={e => setHlType(e.target.value as HealthLog['type'])} className={input + ' capitalize'}>
                  {HL_TYPES.map(t => <option key={t} value={t}>{t.replace('-', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Date</label>
                <input type="date" value={hlDate} onChange={e => setHlDate(e.target.value)} className={input} />
              </div>
              <div>
                <label className={labelCls}>Cost (K, optional)</label>
                <input type="number" value={hlCost} onChange={e => setHlCost(e.target.value)} placeholder="0" className={input} />
              </div>
            </div>
            <div className="mt-3">
              <label className={labelCls}>Detail</label>
              <input value={hlDetail} onChange={e => setHlDetail(e.target.value)} placeholder="e.g. Newcastle I-2 vaccine, dewormed with Albendazole" className={input} />
            </div>
            <button onClick={addHealthLog} className="mt-4 rounded-lg bg-[#4A7C24] px-4 py-2 text-sm font-semibold text-white">Log event</button>
            <p className="mt-2 text-[11px] text-[#6b6355]">Costs you enter here are added to your accounting automatically.</p>
          </div>

          {/* History */}
          <div className="space-y-2">
            {healthLogs.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#2a2419] p-8 text-center text-sm text-[#a39b8b]">No health events logged yet.</div>
            )}
            {healthLogs.map(l => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-[#2a2419] bg-[#17140d] p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2a2419] text-[#D4831A]"><Syringe size={15} /></span>
                  <div>
                    <div className="text-sm font-medium text-[#f5f0e6]">{l.detail}</div>
                    <div className="text-[11px] capitalize text-[#a39b8b]">{l.type.replace('-', ' ')} · {l.groupLabel} · {l.date}{l.cost ? ` · K${l.cost}` : ''}</div>
                  </div>
                </div>
                <button onClick={() => removeHealthLog(l.id)} className="rounded-lg p-1.5 text-[#6b6355] hover:text-[#f0a090]"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
