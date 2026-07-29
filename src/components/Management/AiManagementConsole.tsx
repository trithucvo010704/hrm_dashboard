'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  ScrollText,
  Send,
  ServerCog,
  TriangleAlert,
  Workflow,
  Wrench,
} from 'lucide-react';
import { AgentCoreService } from '@/lib/services/agent-core.service';
import type {
  AgentBrainRequest, AgentBrainSummary, AgentEnvRequest, AgentEnvSummary, AgentModelRequest,
  AgentModelSummary, AgentOverviewSummary, AgentResponseLogSummary, AgentRuntimeResult,
  AgentSkillRequest, AgentSkillSummary, AgentToolServerRequest, AgentToolServerSummary,
  AssistantAgentRequest, AssistantAgentSummary,
} from '@/lib/types/agent';
import { ManagementSlideOver } from './ManagementSlideOver';

type AiTab = 'overview' | 'providers-models' | 'brains-prompts' | 'agents-skills-tools' | 'diagnostics' | 'logs';
type EntityKind = 'env' | 'model' | 'brain' | 'agent' | 'skill' | 'tool';
type FormValue = string | boolean;
type FormState = Record<string, FormValue>;
type CatalogItem = AgentEnvSummary | AgentModelSummary | AgentBrainSummary | AssistantAgentSummary | AgentSkillSummary | AgentToolServerSummary;

const tabs: Array<{ id: AiTab; label: string; icon: typeof Bot }> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'providers-models', label: 'Providers & Models', icon: KeyRound },
  { id: 'brains-prompts', label: 'Brains & Prompts', icon: BrainCircuit },
  { id: 'agents-skills-tools', label: 'Agents, Skills & Tools', icon: Bot },
  { id: 'diagnostics', label: 'Runtime Diagnostics', icon: Activity },
  { id: 'logs', label: 'Response Logs', icon: ScrollText },
];

const fields: Record<EntityKind, Array<{ key: string; label: string; type?: 'textarea' | 'checkbox' | 'number' | 'password'; required?: boolean }>> = {
  env: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'provider', label: 'Provider', required: true }, { key: 'projectId', label: 'Project ID' },
    { key: 'location', label: 'Location' }, { key: 'apiKey', label: 'API key (chỉ ghi)', type: 'password' },
    { key: 'serviceAccountJson', label: 'Service account JSON (chỉ ghi)', type: 'textarea' },
    { key: 'productionMode', label: 'Production mode', type: 'checkbox' }, { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  model: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'provider', label: 'Provider', required: true }, { key: 'modelName', label: 'Model name', required: true },
    { key: 'maxTokens', label: 'Max tokens', type: 'number' }, { key: 'supportsTools', label: 'Supports tools', type: 'checkbox' },
    { key: 'supportsVision', label: 'Supports vision', type: 'checkbox' }, { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  brain: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'description', label: 'Mô tả', type: 'textarea' }, { key: 'modelCode', label: 'Model code', required: true },
    { key: 'envCode', label: 'Environment code', required: true }, { key: 'systemInstruction', label: 'System instruction', type: 'textarea', required: true },
    { key: 'promptTemplate', label: 'Prompt template', type: 'textarea' }, { key: 'temperature', label: 'Temperature', type: 'number' },
    { key: 'maxTokens', label: 'Max tokens', type: 'number' }, { key: 'thinkingLevel', label: 'Thinking level' },
    { key: 'toolServerCodes', label: 'Tool server codes (phân cách dấu phẩy)' },
    { key: 'googleSearch', label: 'Google Search', type: 'checkbox' }, { key: 'includeThoughts', label: 'Include thoughts', type: 'checkbox' },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  agent: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'description', label: 'Mô tả', type: 'textarea' }, { key: 'category', label: 'Category' },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  skill: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'assistantAgentCode', label: 'Agent code', required: true }, { key: 'brainCode', label: 'Brain code', required: true },
    { key: 'description', label: 'Mô tả', type: 'textarea' }, { key: 'inputSchemaJson', label: 'Input schema JSON', type: 'textarea' },
    { key: 'outputSchemaJson', label: 'Output schema JSON', type: 'textarea' }, { key: 'sortOrder', label: 'Sort order', type: 'number' },
    { key: 'maxAiAttempts', label: 'Max AI attempts', type: 'number' }, { key: 'active', label: 'Active', type: 'checkbox' },
  ],
  tool: [
    { key: 'code', label: 'Code', required: true }, { key: 'name', label: 'Tên', required: true },
    { key: 'url', label: 'Base URL', required: true }, { key: 'endpoint', label: 'Endpoint', required: true },
    { key: 'authHeaderName', label: 'Auth header' }, { key: 'authToken', label: 'Auth token (chỉ ghi)', type: 'password' },
    { key: 'active', label: 'Active', type: 'checkbox' },
  ],
};

function message(reason: unknown) {
  return reason instanceof Error ? reason.message : 'Không thể hoàn tất thao tác.';
}

function initialForm(kind: EntityKind, item?: CatalogItem): FormState {
  const source = (item ?? {}) as unknown as Record<string, unknown>;
  const result: FormState = {};
  for (const field of fields[kind]) {
    const value = source[field.key];
    result[field.key] = field.type === 'checkbox' ? (typeof value === 'boolean' ? value : true)
      : field.key === 'toolServerCodes' && Array.isArray(value) ? value.join(', ') : value == null ? '' : String(value);
  }
  if (item && (kind === 'env' || kind === 'tool')) {
    result[kind === 'env' ? 'apiKey' : 'authToken'] = '';
    if (kind === 'env') result.serviceAccountJson = '';
  }
  return result;
}

function payload(kind: EntityKind, form: FormState) {
  const output: Record<string, unknown> = {};
  for (const field of fields[kind]) {
    const value = form[field.key];
    if (typeof value === 'string' && !value.trim()) continue;
    output[field.key] = field.type === 'number' ? Number(value)
      : field.key === 'toolServerCodes' ? String(value).split(',').map((part) => part.trim()).filter(Boolean)
      : value;
  }
  return output;
}

export function AiManagementConsole() {
  const [activeTab, setActiveTab] = useState<AiTab>('overview');
  const [overview, setOverview] = useState<AgentOverviewSummary | null>(null);
  const [envs, setEnvs] = useState<AgentEnvSummary[]>([]);
  const [models, setModels] = useState<AgentModelSummary[]>([]);
  const [brains, setBrains] = useState<AgentBrainSummary[]>([]);
  const [agents, setAgents] = useState<AssistantAgentSummary[]>([]);
  const [skills, setSkills] = useState<AgentSkillSummary[]>([]);
  const [tools, setTools] = useState<AgentToolServerSummary[]>([]);
  const [logs, setLogs] = useState<AgentResponseLogSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState<{ kind: EntityKind; item?: CatalogItem } | null>(null);
  const [form, setForm] = useState<FormState>({});
  const [saving, setSaving] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AgentResponseLogSummary | null>(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const values = await Promise.all([
        AgentCoreService.getOverview(), AgentCoreService.getEnvs(), AgentCoreService.getModels(),
        AgentCoreService.getBrains(), AgentCoreService.getAssistantAgents(), AgentCoreService.getSkills(),
        AgentCoreService.getToolServers(), AgentCoreService.getResponseLogs(50),
      ]);
      setOverview(values[0]); setEnvs(values[1]); setModels(values[2]); setBrains(values[3]);
      setAgents(values[4]); setSkills(values[5]); setTools(values[6]); setLogs(values[7]);
    } catch (reason) { setError(message(reason)); } finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const syncFromHash = () => {
      const requested = window.location.hash.slice(1) as AiTab;
      if (tabs.some((item) => item.id === requested)) setActiveTab(requested);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const openEditor = (kind: EntityKind, item?: CatalogItem) => {
    setForm(initialForm(kind, item)); setEditor({ kind, item }); setError('');
  };

  const save = async () => {
    if (!editor) return;
    const requiredMissing = fields[editor.kind].some((field) => field.required && !String(form[field.key] ?? '').trim());
    if (requiredMissing) { setError('Vui lòng nhập đủ các trường bắt buộc.'); return; }
    const data = payload(editor.kind, form);
    const code = editor.item?.code;
    setSaving(true); setError('');
    try {
      if (editor.kind === 'env') await (code ? AgentCoreService.updateEnv(code, data as AgentEnvRequest) : AgentCoreService.createEnv(data as AgentEnvRequest));
      if (editor.kind === 'model') await (code ? AgentCoreService.updateModel(code, data as AgentModelRequest) : AgentCoreService.createModel(data as AgentModelRequest));
      if (editor.kind === 'brain') await (code ? AgentCoreService.updateBrain(code, data as AgentBrainRequest) : AgentCoreService.createBrain(data as AgentBrainRequest));
      if (editor.kind === 'agent') await (code ? AgentCoreService.updateAssistantAgent(code, data as AssistantAgentRequest) : AgentCoreService.createAssistantAgent(data as AssistantAgentRequest));
      if (editor.kind === 'skill') await (code ? AgentCoreService.updateSkill(code, data as AgentSkillRequest) : AgentCoreService.createSkill(data as AgentSkillRequest));
      if (editor.kind === 'tool') await (code ? AgentCoreService.updateToolServer(code, data as AgentToolServerRequest) : AgentCoreService.createToolServer(data as AgentToolServerRequest));
      setNotice(`Đã ${code ? 'cập nhật' : 'tạo'} ${String(form.name)}.`);
      setEditor(null); await load();
    } catch (reason) { setError(message(reason)); } finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-black uppercase tracking-[.18em] text-orange-600">Platform Management</p><h1 className="mt-1 text-3xl font-black">AI Management</h1><p className="mt-2 text-sm text-slate-600">Cấu hình và theo dõi AI Core toàn hệ thống.</p></div>
        <button type="button" onClick={() => void load()} className="button-secondary"><RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới</button>
      </header>
      <nav className="overflow-x-auto border-b border-slate-200"><div className="flex min-w-max">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => { setActiveTab(id); window.history.replaceState(null, '', `#${id}`); }} className={`flex min-h-12 items-center gap-2 border-b-2 px-4 text-sm font-bold ${activeTab === id ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500'}`}><Icon className="h-4 w-4" />{label}</button>)}</div></nav>
      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">{notice}</div>}
      {error && <div role="alert" className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-800"><TriangleAlert className="h-5 w-5 shrink-0" />{error}</div>}
      {loading ? <div className="grid min-h-72 place-items-center"><Loader2 className="h-8 w-8 animate-spin text-orange-600" /></div> : <>
        {activeTab === 'overview' && (
          <Overview
            overview={overview}
            envs={envs}
            models={models}
            brains={brains}
            agents={agents}
            skills={skills}
            tools={tools}
            logs={logs}
          />
        )}
        {activeTab === 'providers-models' && <div className="grid gap-6 xl:grid-cols-2"><Catalog title="Providers & Environments" kind="env" items={envs} detail={(x) => `${(x as AgentEnvSummary).provider} · ${(x as AgentEnvSummary).apiKeyConfigured ? 'API key configured' : 'No API key'}`} onEdit={openEditor} /><Catalog title="Models" kind="model" items={models} detail={(x) => `${(x as AgentModelSummary).provider} · ${(x as AgentModelSummary).modelName}`} onEdit={openEditor} /></div>}
        {activeTab === 'brains-prompts' && <Catalog title="Brains & Prompts" kind="brain" items={brains} detail={(x) => `${(x as AgentBrainSummary).modelCode} · ${(x as AgentBrainSummary).envCode}`} onEdit={openEditor} />}
        {activeTab === 'agents-skills-tools' && <div className="grid gap-6 xl:grid-cols-3"><Catalog title="Agent Catalog" kind="agent" items={agents} detail={(x) => (x as AssistantAgentSummary).category || 'Uncategorized'} onEdit={openEditor} /><Catalog title="Skills" kind="skill" items={skills} detail={(x) => `${(x as AgentSkillSummary).assistantAgentCode} · ${(x as AgentSkillSummary).brainCode}`} onEdit={openEditor} /><Catalog title="Tool Servers" kind="tool" items={tools} detail={(x) => `${(x as AgentToolServerSummary).url}${(x as AgentToolServerSummary).endpoint}`} onEdit={openEditor} /></div>}
        {activeTab === 'diagnostics' && <Diagnostics brains={brains} skills={skills} />}
        {activeTab === 'logs' && <Logs logs={logs} onSelect={setSelectedLog} />}
      </>}
      <ManagementSlideOver open={Boolean(editor)} onOpenChange={(open) => { if (!open) setEditor(null); }} title={`${editor?.item ? 'Chỉnh sửa' : 'Tạo mới'} ${editor?.kind ?? ''}`} description="Các trường credential là write-only và không được backend trả lại." size="lg" footer={<div className="flex justify-end gap-3"><button className="button-secondary" onClick={() => setEditor(null)}>Hủy</button><button className="button-primary" disabled={saving} onClick={() => void save()}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}Lưu</button></div>}>
        {editor && <EntityForm kind={editor.kind} form={form} editing={Boolean(editor.item)} onChange={setForm} />}
      </ManagementSlideOver>
      <ManagementSlideOver open={Boolean(selectedLog)} onOpenChange={(open) => { if (!open) setSelectedLog(null); }} title="Chi tiết AI response" description="Nội dung đã qua backend redaction." size="xl">
        {selectedLog && <pre className="whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs text-slate-100">{JSON.stringify(selectedLog, null, 2)}</pre>}
      </ManagementSlideOver>
    </div>
  );
}

function Overview({
  overview,
  envs,
  models,
  brains,
  agents,
  skills,
  tools,
  logs,
}: {
  overview: AgentOverviewSummary | null;
  envs: AgentEnvSummary[];
  models: AgentModelSummary[];
  brains: AgentBrainSummary[];
  agents: AssistantAgentSummary[];
  skills: AgentSkillSummary[];
  tools: AgentToolServerSummary[];
  logs: AgentResponseLogSummary[];
}) {
  const metrics = overview ? Object.entries(overview) : [];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value]) => (
          <article key={label} className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">{label.replace(/([A-Z])/g, ' $1')}</p>
            <p className="mt-3 text-3xl font-black">{value}</p>
          </article>
        ))}
      </div>
      <ConfigurationFlow envs={envs} models={models} brains={brains} agents={agents} skills={skills} tools={tools} logs={logs} />
    </div>
  );
}

function ConfigurationFlow({
  envs,
  models,
  brains,
  agents,
  skills,
  tools,
  logs,
}: {
  envs: AgentEnvSummary[];
  models: AgentModelSummary[];
  brains: AgentBrainSummary[];
  agents: AssistantAgentSummary[];
  skills: AgentSkillSummary[];
  tools: AgentToolServerSummary[];
  logs: AgentResponseLogSummary[];
}) {
  const [selectedCode, setSelectedCode] = useState(brains[0]?.code ?? '');
  const selectedBrain = brains.find((brain) => brain.code === selectedCode) ?? brains[0];

  useEffect(() => {
    if (!selectedBrain && brains[0]) setSelectedCode(brains[0].code);
  }, [brains, selectedBrain]);

  if (!selectedBrain) {
    return <section className="rounded-2xl border bg-white p-6 text-sm text-slate-500">Chưa có Brain để dựng luồng cấu hình.</section>;
  }

  const env = envs.find((item) => item.code === selectedBrain.envCode);
  const model = models.find((item) => item.code === selectedBrain.modelCode);
  const relatedSkills = skills.filter((skill) => skill.brainCode === selectedBrain.code);
  const relatedAgents = agents.filter((agent) => relatedSkills.some((skill) => skill.assistantAgentCode === agent.code));
  const relatedTools = tools.filter((tool) => selectedBrain.toolServerCodes.includes(tool.code));
  const relatedLogs = logs.filter((log) => log.brainCode === selectedBrain.code);
  const latestLog = relatedLogs[0];

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.16em] text-orange-600">
            <Workflow className="h-4 w-4" /> Configuration Relationship
          </p>
          <h2 className="mt-2 text-xl font-black text-slate-950">Luồng hoạt động AI thực tế</h2>
          <p className="mt-1 text-sm text-slate-500">Chọn một Brain để xem nguồn model/key, prompt, skill, agent và log runtime đang liên kết với nhau.</p>
        </div>
        <label className="text-sm font-bold text-slate-700">
          Brain đang xem
          <select className="input mt-2 min-w-72" value={selectedBrain.code} onChange={(event) => setSelectedCode(event.target.value)}>
            {brains.map((brain) => <option key={brain.code} value={brain.code}>{brain.name}</option>)}
          </select>
        </label>
      </header>

      <div className="grid items-stretch gap-3 p-5 lg:grid-cols-[1fr_auto_1.1fr_auto_1.1fr_auto_1fr]">
        <FlowNode title="1. Provider & Model" icon={ServerCog}>
          <FlowLine label="Provider" value={selectedBrain.provider} />
          <FlowLine label="Environment" value={env?.name ?? selectedBrain.envCode} />
          <FlowLine label="Model" value={model?.name ?? selectedBrain.modelCode} />
          <FlowState ok={Boolean(selectedBrain.envApiKeyConfigured)} text={selectedBrain.envApiKeyConfigured ? 'Credential đã cấu hình' : 'Thiếu credential'} />
        </FlowNode>

        <FlowArrow />

        <FlowNode title="2. Brain & Prompt" icon={BrainCircuit}>
          <FlowLine label="Brain" value={selectedBrain.name} />
          <FlowLine label="System instruction" value={selectedBrain.systemInstruction ? 'Đã cấu hình' : 'Chưa cấu hình'} />
          <FlowLine label="Prompt template" value={selectedBrain.promptTemplate ? 'Đã cấu hình' : 'Không dùng'} />
          <FlowState ok={selectedBrain.active} text={selectedBrain.active ? 'Brain đang hoạt động' : 'Brain đã tắt'} />
        </FlowNode>

        <FlowArrow />

        <FlowNode title="3. Skills & Agents" icon={Bot}>
          <FlowLine label="Skills" value={relatedSkills.length ? relatedSkills.map((skill) => skill.name).join(', ') : 'Chưa liên kết'} />
          <FlowLine label="Agents" value={relatedAgents.length ? relatedAgents.map((agent) => agent.name).join(', ') : 'Chưa liên kết'} />
          <FlowLine label="Max attempts" value={relatedSkills.length ? String(Math.max(...relatedSkills.map((skill) => skill.maxAiAttempts ?? 1))) : '—'} />
          <FlowState ok={relatedSkills.length > 0} text={relatedSkills.length ? `${relatedSkills.length} skill gọi Brain này` : 'Không có skill gọi Brain'} />
        </FlowNode>

        <FlowArrow />

        <FlowNode title="4. Runtime & Logs" icon={ScrollText}>
          <FlowLine label="Responses" value={String(relatedLogs.length)} />
          <FlowLine label="Kết quả gần nhất" value={latestLog ? (latestLog.success ? 'SUCCESS' : 'ERROR') : 'Chưa chạy'} />
          <FlowLine label="Thời gian" value={latestLog?.processingTimeMs != null ? `${latestLog.processingTimeMs} ms` : '—'} />
          <FlowState ok={latestLog?.success !== false} text={latestLog ? (latestLog.success ? 'Runtime gần nhất thành công' : 'Runtime gần nhất bị lỗi') : 'Chưa có dữ liệu runtime'} />
        </FlowNode>
      </div>

      <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
        <div className="flex items-start gap-3">
          <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-slate-500">Tool Servers cấp cho Brain</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {relatedTools.length ? relatedTools.map((tool) => (
                <span key={tool.code} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-bold text-slate-700">
                  {tool.name} · {tool.active ? 'ACTIVE' : 'INACTIVE'}
                </span>
              )) : <span className="text-sm text-slate-500">Brain này không dùng Tool Server.</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FlowNode({ title, icon: Icon, children }: { title: string; icon: typeof Bot; children: React.ReactNode }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <h3 className="flex items-center gap-2 text-sm font-black text-slate-900"><Icon className="h-4 w-4 text-orange-600" />{title}</h3>
      <div className="mt-4 space-y-3">{children}</div>
    </article>
  );
}

function FlowLine({ label, value }: { label: string; value: string }) {
  return <div><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{label}</p><p className="mt-1 break-words text-xs font-bold leading-5 text-slate-700">{value}</p></div>;
}

function FlowState({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
      {ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <TriangleAlert className="h-4 w-4 shrink-0" />}
      {text}
    </div>
  );
}

function FlowArrow() {
  return <div className="grid place-items-center text-slate-300"><ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" /></div>;
}

function Catalog({ title, kind, items, detail, onEdit }: { title: string; kind: EntityKind; items: CatalogItem[]; detail: (item: CatalogItem) => string; onEdit: (kind: EntityKind, item?: CatalogItem) => void }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><header className="flex items-center justify-between border-b p-5"><div><h2 className="font-black">{title}</h2><p className="text-xs text-slate-500">{items.length} cấu hình</p></div><button className="button-primary" onClick={() => onEdit(kind)}><Plus className="h-4 w-4" />Thêm</button></header><div className="divide-y">{items.length === 0 && <p className="p-6 text-sm text-slate-500">Chưa có dữ liệu.</p>}{items.map((item) => <article key={item.id} className="flex items-start justify-between gap-3 p-4"><div className="min-w-0"><div className="flex items-center gap-2"><h3 className="truncate font-black">{item.name}</h3><span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${item.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{item.active ? 'ACTIVE' : 'INACTIVE'}</span></div><p className="mt-1 font-mono text-xs text-slate-500">{item.code}</p><p className="mt-2 truncate text-xs text-slate-600">{detail(item)}</p></div><button className="button-icon" aria-label={`Chỉnh sửa ${item.name}`} onClick={() => onEdit(kind, item)}><Pencil className="h-4 w-4" /></button></article>)}</div></section>;
}

function EntityForm({ kind, form, editing, onChange }: { kind: EntityKind; form: FormState; editing: boolean; onChange: (form: FormState) => void }) {
  return <div className="grid gap-5 sm:grid-cols-2">{fields[kind].map((field) => field.type === 'checkbox' ? <label key={field.key} className="flex items-center gap-3 rounded-xl border p-4 text-sm font-bold"><input type="checkbox" checked={Boolean(form[field.key])} onChange={(e) => onChange({ ...form, [field.key]: e.target.checked })} />{field.label}</label> : <label key={field.key} className={`text-sm font-bold text-slate-700 ${field.type === 'textarea' ? 'sm:col-span-2' : ''}`}>{field.label}{field.required && <span className="text-rose-600"> *</span>}{field.type === 'textarea' ? <textarea rows={field.key.includes('Instruction') || field.key.includes('Template') ? 8 : 4} value={String(form[field.key] ?? '')} onChange={(e) => onChange({ ...form, [field.key]: e.target.value })} className="input mt-2" /> : <input type={field.type ?? 'text'} disabled={editing && (field.key === 'code' || (field.key === 'provider' && (kind === 'env' || kind === 'model')))} value={String(form[field.key] ?? '')} onChange={(e) => onChange({ ...form, [field.key]: e.target.value })} className="input mt-2 disabled:bg-slate-100" />}</label>)}</div>;
}

function Diagnostics({ brains, skills }: { brains: AgentBrainSummary[]; skills: AgentSkillSummary[] }) {
  const [mode, setMode] = useState<'brain' | 'skill'>('brain');
  const [code, setCode] = useState(brains[0]?.code ?? '');
  const [agentCode, setAgentCode] = useState(skills[0]?.assistantAgentCode ?? '');
  const [skillCode, setSkillCode] = useState(skills[0]?.code ?? '');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<AgentRuntimeResult | null>(null);
  const [running, setRunning] = useState(false);
  const run = async () => { if (!prompt.trim()) return; setRunning(true); try { setResult(mode === 'brain' ? await AgentCoreService.runBrain({ brainCode: code, message: prompt, variables: {} }) : await AgentCoreService.runSkill({ assistantAgentCode: agentCode, skillCode, message: prompt, variables: {} })); } finally { setRunning(false); } };
  return <section className="rounded-2xl border bg-white p-5 shadow-sm"><div className="flex gap-2"><button className={mode === 'brain' ? 'button-primary' : 'button-secondary'} onClick={() => setMode('brain')}>Brain</button><button className={mode === 'skill' ? 'button-primary' : 'button-secondary'} onClick={() => setMode('skill')}>Skill</button></div><div className="mt-5 grid gap-4 sm:grid-cols-2">{mode === 'brain' ? <select className="input" value={code} onChange={(e) => setCode(e.target.value)}>{brains.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select> : <><select className="input" value={agentCode} onChange={(e) => setAgentCode(e.target.value)}>{agentsFrom(skills).map((x) => <option key={x} value={x}>{x}</option>)}</select><select className="input" value={skillCode} onChange={(e) => setSkillCode(e.target.value)}>{skills.filter((x) => x.assistantAgentCode === agentCode).map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}</select></>}<textarea className="input sm:col-span-2" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Nhập nội dung kiểm thử…" /></div><button className="button-primary mt-4" disabled={running || !prompt.trim()} onClick={() => void run()}><Send className="h-4 w-4" />{running ? 'Đang chạy…' : 'Chạy kiểm thử'}</button>{result && <pre className="mt-5 whitespace-pre-wrap rounded-xl bg-slate-950 p-4 text-xs text-white">{JSON.stringify(result, null, 2)}</pre>}</section>;
}

function agentsFrom(skills: AgentSkillSummary[]) { return Array.from(new Set(skills.map((x) => x.assistantAgentCode))); }

function Logs({ logs, onSelect }: { logs: AgentResponseLogSummary[]; onSelect: (log: AgentResponseLogSummary) => void }) {
  return <section className="overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="divide-y">{logs.length === 0 && <p className="p-6 text-sm text-slate-500">Chưa có response log.</p>}{logs.map((log) => <button key={log.id} type="button" onClick={() => onSelect(log)} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50"><div><strong className={log.success ? 'text-emerald-700' : 'text-rose-700'}>{log.success ? 'SUCCESS' : 'ERROR'}</strong><p className="mt-1 text-xs text-slate-500">{log.brainCode || log.skillCode || 'Runtime'} · {new Date(log.createdAt).toLocaleString('vi-VN')}</p></div><span className="text-xs font-bold text-slate-500">{log.processingTimeMs ?? 0} ms</span></button>)}</div></section>;
}
