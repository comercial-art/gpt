import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clipboard,
  Copy,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  Tag,
} from 'lucide-react';

const API_BASE_URL = 'https://publica.cnpj.ws/cnpj';
const DEFAULT_MESSAGE = 'Não informado';

function onlyNumbers(value) {
  return String(value || '').replace(/\D/g, '');
}

function formatCnpj(value) {
  const digits = onlyNumbers(value).slice(0, 14);

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function validateCnpj(value) {
  const cnpj = onlyNumbers(value);

  if (cnpj.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cnpj)) return false;

  const calcDigit = (base) => {
    let factor = base.length - 7;
    let total = 0;

    for (let index = 0; index < base.length; index += 1) {
      total += Number(base[index]) * factor;
      factor -= 1;
      if (factor < 2) factor = 9;
    }

    const rest = total % 11;
    return rest < 2 ? 0 : 11 - rest;
  };

  const digit1 = calcDigit(cnpj.slice(0, 12));
  const digit2 = calcDigit(`${cnpj.slice(0, 12)}${digit1}`);

  return cnpj.endsWith(`${digit1}${digit2}`);
}

function safe(value, fallback = DEFAULT_MESSAGE) {
  if (value === null || value === undefined || value === '') return fallback;
  return value;
}

function getEstabelecimento(data) {
  return data?.estabelecimento || {};
}

function formatCep(value) {
  return String(value || '').replace(/^(\d{5})(\d{3})$/, '$1-$2');
}

function getEndereco(data) {
  const est = getEstabelecimento(data);
  const partes = [
    est.tipo_logradouro,
    est.logradouro,
    est.numero ? `nº ${est.numero}` : '',
    est.complemento,
    est.bairro,
    est.cep ? `CEP ${formatCep(est.cep)}` : '',
  ].filter(Boolean);

  return partes.join(', ') || DEFAULT_MESSAGE;
}

function getMunicipioUf(data) {
  const est = getEstabelecimento(data);
  const cidade = est?.cidade?.nome || est?.cidade_nome || '';
  const uf = est?.estado?.sigla || est?.estado_sigla || '';

  return [cidade, uf].filter(Boolean).join(' / ') || DEFAULT_MESSAGE;
}

function getCnaePrincipal(data) {
  const atividade = getEstabelecimento(data)?.atividade_principal;

  if (!atividade) return DEFAULT_MESSAGE;
  return [atividade.id, atividade.descricao].filter(Boolean).join(' - ') || DEFAULT_MESSAGE;
}

function getTelefone(data) {
  const est = getEstabelecimento(data);
  const ddd1 = est.ddd1 || est.ddd_1 || est.ddd;
  const tel1 = est.telefone1 || est.telefone_1 || est.telefone;
  const ddd2 = est.ddd2 || est.ddd_2;
  const tel2 = est.telefone2 || est.telefone_2;
  const telefones = [];

  if (tel1) telefones.push(ddd1 ? `(${ddd1}) ${tel1}` : tel1);
  if (tel2) telefones.push(ddd2 ? `(${ddd2}) ${tel2}` : tel2);

  return telefones.join(' | ') || DEFAULT_MESSAGE;
}

function getSituacaoStyle(situacao) {
  const normalized = String(situacao || '').toLowerCase();

  if (normalized.includes('ativa')) {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700';
  }

  if (normalized.includes('baixada') || normalized.includes('inapta') || normalized.includes('suspensa')) {
    return 'border-red-200 bg-red-50 text-red-700';
  }

  return 'border-amber-200 bg-amber-50 text-amber-700';
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="min-h-28 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-500">
        {React.createElement(Icon, { className: 'h-4 w-4' })}
        {label}
      </div>
      <p className="break-words text-sm font-extrabold leading-relaxed text-slate-900">{value}</p>
    </div>
  );
}

async function consultarCnpj(cnpj) {
  const response = await fetch(`${API_BASE_URL}/${cnpj}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 404) {
    throw new Error('CNPJ não encontrado na base consultada.');
  }

  if (response.status === 429) {
    throw new Error('Limite de requisições atingido. Aguarde alguns minutos e tente novamente.');
  }

  if (!response.ok) {
    throw new Error('Não foi possível consultar o CNPJ agora. Tente novamente em instantes.');
  }

  return response.json();
}

function ConsultaCnpj() {
  const [cnpjInput, setCnpjInput] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [lastCleanCnpj, setLastCleanCnpj] = useState('');
  const [copyLabel, setCopyLabel] = useState('Copiar resumo');

  const estabelecimento = getEstabelecimento(result);
  const situacao = estabelecimento.situacao_cadastral || 'Situação não informada';
  const inscricoesEstaduais = Array.isArray(estabelecimento.inscricoes_estaduais)
    ? estabelecimento.inscricoes_estaduais
    : [];

  const summary = useMemo(() => {
    if (!result) return '';

    const est = getEstabelecimento(result);

    return [
      `CNPJ: ${formatCnpj(est.cnpj || lastCleanCnpj)}`,
      `Razão social: ${safe(result.razao_social)}`,
      `Nome fantasia: ${safe(est.nome_fantasia)}`,
      `Situação cadastral: ${safe(est.situacao_cadastral)}`,
      `Endereço: ${getEndereco(result)}`,
      `Município/UF: ${getMunicipioUf(result)}`,
      `CNAE principal: ${getCnaePrincipal(result)}`,
      `Telefone: ${getTelefone(result)}`,
      `E-mail: ${safe(est.email)}`,
    ].join('\n');
  }, [lastCleanCnpj, result]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanCnpj = onlyNumbers(cnpjInput);
    setLastCleanCnpj(cleanCnpj);
    setResult(null);

    if (!validateCnpj(cleanCnpj)) {
      setStatus('error');
      setError('CNPJ inválido. Verifique os 14 dígitos e tente novamente.');
      return;
    }

    try {
      setStatus('loading');
      setError('');
      const data = await consultarCnpj(cleanCnpj);
      setResult(data);
      setStatus('success');
    } catch (err) {
      const message = String(err?.message || '');
      const isCorsLikeError = message.toLowerCase().includes('failed to fetch');

      setStatus('error');
      setError(
        isCorsLikeError
          ? 'A consulta foi bloqueada pelo navegador ou houve falha de rede. Em produção, use um backend/proxy para intermediar a API.'
          : message || 'Erro inesperado ao consultar o CNPJ.',
      );
    }
  };

  const handleCopy = async () => {
    if (!summary) return;

    await navigator.clipboard.writeText(summary);
    setCopyLabel('Copiado');
    window.setTimeout(() => setCopyLabel('Copiar resumo'), 1600);
  };

  return (
    <div className="min-h-full rounded-[2rem] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.18),transparent_34%),radial-gradient(circle_at_85%_10%,rgba(79,70,229,0.12),transparent_28%),linear-gradient(135deg,#f8fafc,#eef2ff_70%,#f4f7fb)] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <section className="mb-7 grid items-end gap-7 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-4 py-2 text-sm font-bold text-slate-700 shadow-lg shadow-slate-900/5 backdrop-blur">
              <Building2 className="h-4 w-4" />
              Consulta cadastral interna
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-none tracking-[-0.045em] text-slate-950 sm:text-5xl lg:text-6xl">
              Consulta de CNPJ
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
              Consulte rapidamente razão social, nome fantasia, situação cadastral, endereço, CNAE, contatos e inscrições estaduais usando a API pública CNPJ.ws.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-[1.75rem] border border-white/70 bg-white/90 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur"
          >
            <label htmlFor="cnpjInput" className="mb-2 block text-sm font-extrabold text-slate-700">
              Digite o CNPJ
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-400">#</span>
                <input
                  id="cnpjInput"
                  type="text"
                  inputMode="numeric"
                  maxLength={18}
                  value={cnpjInput}
                  onChange={(event) => setCnpjInput(formatCnpj(event.target.value))}
                  placeholder="00.000.000/0000-00"
                  className="h-14 w-full rounded-2xl border border-slate-200 bg-slate-50 py-0 pl-11 pr-4 text-base font-extrabold text-slate-900 outline-none transition focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-900/10"
                />
              </div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-6 text-sm font-black text-white shadow-lg shadow-slate-900/20 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                {status === 'loading' ? 'Consultando...' : 'Consultar'}
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Aceita CNPJ com ou sem pontuação. A validação dos dígitos é feita antes da consulta.
            </p>
          </form>
        </section>

        {status === 'loading' && (
          <section className="mt-6 rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5">
            <div className="flex items-start gap-4">
              <Loader2 className="mt-1 h-7 w-7 animate-spin text-slate-900" />
              <div>
                <strong className="text-slate-900">Buscando dados cadastrais...</strong>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">Aguarde enquanto a consulta é processada.</p>
              </div>
            </div>
          </section>
        )}

        {status === 'error' && (
          <section className="mt-6 rounded-[1.75rem] border border-red-200 bg-red-50 p-6 text-red-900 shadow-xl shadow-slate-900/5">
            <div className="flex items-start gap-4">
              <AlertTriangle className="mt-1 h-6 w-6" />
              <div>
                <strong>Falha na consulta</strong>
                <p className="mt-2 text-sm leading-relaxed">{error}</p>
              </div>
            </div>
          </section>
        )}

        {status === 'success' && result && (
          <section className="mt-6 overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
            <div className="bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.35),transparent_32%),linear-gradient(135deg,#020617,#0f172a_72%,#1e293b)] p-6 text-white sm:p-8">
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                <div>
                  <div className="mb-4 flex flex-wrap gap-2">
                    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-black ${getSituacaoStyle(situacao)}`}>
                      <CheckCircle2 className="h-4 w-4" />
                      {situacao}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-black text-slate-200">
                      <FileText className="h-4 w-4" />
                      {formatCnpj(estabelecimento.cnpj || lastCleanCnpj)}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black leading-tight tracking-tight sm:text-4xl">
                    {safe(result.razao_social, 'Razão social não informada')}
                  </h2>
                  <p className="mt-3 text-sm text-slate-300">Nome fantasia: {safe(estabelecimento.nome_fantasia)}</p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-4 text-sm font-black text-slate-900 shadow-xl shadow-black/20 transition hover:bg-slate-100"
                >
                  <Copy className="h-4 w-4" />
                  {copyLabel}
                </button>
              </div>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              <InfoCard icon={FileText} label="CNAE principal" value={getCnaePrincipal(result)} />
              <InfoCard icon={MapPin} label="Endereço" value={getEndereco(result)} />
              <InfoCard icon={Building2} label="Município / UF" value={getMunicipioUf(result)} />
              <InfoCard icon={Phone} label="Telefone" value={getTelefone(result)} />
              <InfoCard icon={Mail} label="E-mail" value={safe(estabelecimento.email)} />
              <InfoCard icon={Tag} label="Porte" value={safe(result?.porte?.descricao)} />
            </div>

            <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600">
                <Clipboard className="h-4 w-4" />
                Inscrições estaduais
              </h3>

              {inscricoesEstaduais.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
                  Nenhuma inscrição estadual retornada pela API para este CNPJ.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white">
                  <table className="min-w-[680px] w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">Inscrição</th>
                        <th className="px-4 py-3">UF</th>
                        <th className="px-4 py-3">Ativo</th>
                        <th className="px-4 py-3">Atualizado em</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inscricoesEstaduais.map((item, index) => {
                        const atualizado = item.atualizado_em
                          ? new Date(item.atualizado_em).toLocaleDateString('pt-BR')
                          : DEFAULT_MESSAGE;
                        const ativo = item.ativo === true ? 'Sim' : item.ativo === false ? 'Não' : DEFAULT_MESSAGE;
                        const uf = item.estado?.sigla || item.estado_sigla || DEFAULT_MESSAGE;

                        return (
                          <tr key={`${item.inscricao_estadual || 'ie'}-${uf}-${index}`} className="border-t border-slate-100">
                            <td className="px-4 py-3 font-bold text-slate-900">{safe(item.inscricao_estadual)}</td>
                            <td className="px-4 py-3 text-slate-700">{uf}</td>
                            <td className="px-4 py-3 text-slate-700">{ativo}</td>
                            <td className="px-4 py-3 text-slate-700">{atualizado}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        <div className="mt-6 rounded-3xl border border-white/80 bg-white/70 p-4 text-sm leading-relaxed text-slate-500 backdrop-blur">
          <strong className="text-slate-900">Observação operacional:</strong> se a API bloquear chamadas diretas pelo navegador por CORS ou limite de requisições, use esta página com um backend/proxy simples para intermediar a consulta.
          <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
            <ShieldAlert className="h-4 w-4" />
            Ferramenta preparada para uso interno, com validação local de CNPJ antes de chamar a API.
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConsultaCnpj;
