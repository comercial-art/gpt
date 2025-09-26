// Store global usando useState nativo do React para gerenciamento de estado
// Implementação simplificada que simula o Zustand sem dependência externa

import { useState, useEffect } from 'react';

// Estado global da aplicação
let globalState = {
  // Dados do dashboard
  dashboardData: {
    processosAtivos: 5,
    receitaMensal: 2900000,
    tempoMedio: 28,
    leadsAtivos: 6,
    performanceData: [
      { month: 'Ago', receita: 1.8 },
      { month: 'Set', receita: 2.1 },
      { month: 'Out', receita: 2.4 },
      { month: 'Nov', receita: 2.7 },
      { month: 'Dez', receita: 3.2 },
      { month: 'Jan', receita: 3.6 }
    ]
  },
  
  // Dados dos clientes
  clientes: [
    { id: 1, nome: 'Empresa Têxtil ABC', tipo: 'AVX', email: 'joao@textil-abc.com', telefone: '+55 11 99999-9999', cidade: 'São Paulo, SP', valorTotal: 850000, processosAtivos: 3 },
    { id: 2, nome: 'Indústria XYZ Ltda', tipo: 'OM COMEX', email: 'maria@xyz.com.br', telefone: '+55 21 88888-8888', cidade: 'Rio de Janeiro, RJ', valorTotal: 1200000, processosAtivos: 2 },
    { id: 3, nome: 'Confecções Premium', tipo: 'AVX', email: 'carlos@premium.com', telefone: '+55 11 77777-7777', cidade: 'São Paulo, SP', valorTotal: 420000, processosAtivos: 1 },
    { id: 4, nome: 'MHC Têxtil', tipo: 'OM COMEX', email: 'ana@mhc.com.br', telefone: '+55 11 66666-6666', cidade: 'São Paulo, SP', valorTotal: 680000, processosAtivos: 2 },
    { id: 5, nome: 'Grupo Fashion', tipo: 'AVX', email: 'pedro@fashion.com', telefone: '+55 21 55555-5555', cidade: 'Rio de Janeiro, RJ', valorTotal: 290000, processosAtivos: 1 },
    { id: 6, nome: 'Têxtil Moderna', tipo: 'OM COMEX', email: 'lucas@moderna.com.br', telefone: '+55 11 44444-4444', cidade: 'São Paulo, SP', valorTotal: 510000, processosAtivos: 1 }
  ],
  
  // Dados dos produtos
  produtos: [
    { id: 1, nome: 'Fio Viscose 30/1' },
    { id: 2, nome: 'Tecido Algodão Premium' },
    { id: 3, nome: 'Malha PV Especial' },
    { id: 4, nome: 'Fios Sintéticos Mix' },
    { id: 5, nome: 'Tecidos Fast Fashion' },
    { id: 6, nome: 'Fio Poliéster 150D' }
  ],
  
  // Leads e processos
  leads: [
    { id: 1, cliente: 'Empresa Têxtil ABC', produto: 'Fio Viscose 30/1', valor: 250000, status: 'Negociação', prioridade: 'Alta' },
    { id: 2, cliente: 'Indústria XYZ Ltda', produto: 'Tecido Algodão Premium', valor: 180000, status: 'Proposta', prioridade: 'Média' },
    { id: 3, cliente: 'Confecções Premium', produto: 'Malha PV Especial', valor: 95000, status: 'Qualificação', prioridade: 'Baixa' }
  ],
  
  processos: [
    { id: 1, cliente: 'MHC Têxtil', produto: 'Fios Sintéticos Mix', valor: 320000, status: 'Em Trânsito', incoterm: 'FOB', etd: '2025-01-15', eta: '2025-02-10' },
    { id: 2, cliente: 'Grupo Fashion', produto: 'Tecidos Fast Fashion', valor: 150000, status: 'Desembaraço', incoterm: 'CIF', etd: '2025-01-20', eta: '2025-02-15' },
    { id: 3, cliente: 'Têxtil Moderna', produto: 'Fio Poliéster 150D', valor: 280000, status: 'Documentação', incoterm: 'FOB', etd: '2025-02-01', eta: '2025-02-25' }
  ],
  
  // Configurações do sistema
  configuracoes: {
    pipelineComercial: {
      cliente: { visivel: true, obrigatorio: true },
      produto: { visivel: true, obrigatorio: false },
      valor: { visivel: true, obrigatorio: true },
      prioridade: { visivel: true, obrigatorio: false },
      responsavel: { visivel: true, obrigatorio: false }
    },
    pipelineOperacional: {
      cliente: { visivel: true, obrigatorio: true },
      produto: { visivel: true, obrigatorio: false },
      valor: { visivel: true, obrigatorio: true },
      incoterm: { visivel: true, obrigatorio: true },
      etd: { visivel: true, obrigatorio: false },
      eta: { visivel: true, obrigatorio: false }
    }
  },
  
  // Notificações
  notifications: []
};

// Listeners para mudanças de estado
let listeners = [];

// Função para notificar mudanças
const notifyListeners = () => {
  listeners.forEach(listener => listener(globalState));
};

// Hook personalizado para usar o store
export const useStore = (selector) => {
  const [state, setState] = useState(() => selector ? selector(globalState) : globalState);
  
  useEffect(() => {
    const listener = (newState) => {
      const selectedState = selector ? selector(newState) : newState;
      setState(selectedState);
    };
    
    listeners.push(listener);
    
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  }, [selector]);
  
  return state;
};

// Ações do store
export const storeActions = {
  // Adicionar cliente
  addCliente: (cliente) => {
    const novoCliente = {
      ...cliente,
      id: Date.now(),
      valorTotal: 0,
      processosAtivos: 0
    };
    globalState.clientes.push(novoCliente);
    notifyListeners();
  },
  
  // Adicionar lead
  addLead: (lead) => {
    const novoLead = {
      ...lead,
      id: Date.now(),
      status: 'Novo Lead'
    };
    globalState.leads.push(novoLead);
    
    // Atualizar métricas do dashboard
    globalState.dashboardData.leadsAtivos = globalState.leads.length;
    
    notifyListeners();
  },
  
  // Adicionar processo
  addProcesso: (processo) => {
    const novoProcesso = {
      ...processo,
      id: Date.now(),
      status: 'Documentação'
    };
    globalState.processos.push(novoProcesso);
    
    // Atualizar métricas do dashboard
    globalState.dashboardData.processosAtivos = globalState.processos.length;
    
    notifyListeners();
  },
  
  // Adicionar notificação
  addNotification: (notification) => {
    const novaNotificacao = {
      id: Date.now(),
      ...notification,
      timestamp: new Date().toISOString()
    };
    globalState.notifications.unshift(novaNotificacao);
    
    // Manter apenas as últimas 10 notificações
    if (globalState.notifications.length > 10) {
      globalState.notifications = globalState.notifications.slice(0, 10);
    }
    
    notifyListeners();
  },
  
  // Remover notificação
  removeNotification: (id) => {
    globalState.notifications = globalState.notifications.filter(n => n.id !== id);
    notifyListeners();
  },
  
  // Atualizar configurações
  updateConfiguracoes: (novasConfiguracoes) => {
    globalState.configuracoes = { ...globalState.configuracoes, ...novasConfiguracoes };
    notifyListeners();
  }
};
