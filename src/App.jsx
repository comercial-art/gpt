import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  Package, 
  List, 
  Users, 
  BarChart3, 
  Building2,
  Settings, 
  Search,
  Filter,
  Download,
  Plus,
  Bell,
  User,
  Menu,
  X
} from 'lucide-react';

// Importar componentes modularizados
import Dashboard from './components/Dashboard';
import PipelineComercial from './components/PipelineComercial';
import PipelineOperacional from './components/PipelineOperacional';
import ConsultaCnpj from './components/ConsultaCnpj';
import Toast from './components/Toast';
import { useStore, storeActions } from './store/useStore';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Dados do store
  const clientes = useStore(state => state.clientes);
  const leads = useStore(state => state.leads);
  const processos = useStore(state => state.processos);
  const configuracoes = useStore(state => state.configuracoes);
  const notifications = useStore(state => state.notifications);

  // Estados para modais e formulários
  const [showClienteModal, setShowClienteModal] = useState(false);
  const [configTab, setConfigTab] = useState('usuarios');
  const [clienteForm, setClienteForm] = useState({
    nome: '',
    tipo: 'OM COMEX',
    email: '',
    telefone: '',
    cidade: ''
  });

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, description: 'Visão geral dos processos' },
    { id: 'pipeline-comercial', label: 'Pipeline Comercial', icon: TrendingUp, description: 'Funil de vendas e leads', badge: leads.length },
    { id: 'pipeline-operacional', label: 'Pipeline Operacional', icon: Package, description: 'Processos de importação', badge: processos.length },
    { id: 'lista-processos', label: 'Lista de Processos', icon: List, description: 'Todos os processos unificados', badge: leads.length + processos.length },
    { id: 'crm', label: 'CRM', icon: Users, description: 'Gestão de relacionamentos' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, description: 'Relatórios e métricas' },
    { id: 'consulta-cnpj', label: 'Consulta CNPJ', icon: Building2, description: 'Consulta cadastral Receita/CNPJ.ws' },
    { id: 'configuracoes', label: 'Configurações', icon: Settings, description: 'Configurações do sistema' }
  ];

  const handleAddCliente = (e) => {
    e.preventDefault();
    
    if (!clienteForm.nome || !clienteForm.email) {
      storeActions.addNotification({
        type: 'error',
        title: 'Erro ao criar cliente',
        message: 'Nome e email são obrigatórios'
      });
      return;
    }

    storeActions.addCliente(clienteForm);
    storeActions.addNotification({
      type: 'success',
      title: 'Cliente criado com sucesso!',
      message: `${clienteForm.nome} foi adicionado ao CRM`
    });

    setClienteForm({ nome: '', tipo: 'OM COMEX', email: '', telefone: '', cidade: '' });
    setShowClienteModal(false);
  };

  const handleUpdateConfig = (pipeline, campo, propriedade, valor) => {
    const novasConfiguracoes = {
      ...configuracoes,
      [pipeline]: {
        ...configuracoes[pipeline],
        [campo]: {
          ...configuracoes[pipeline][campo],
          [propriedade]: valor
        }
      }
    };
    storeActions.updateConfiguracoes(novasConfiguracoes);
    
    storeActions.addNotification({
      type: 'success',
      title: 'Configuração atualizada',
      message: `Campo ${campo} do ${pipeline} foi atualizado`
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      
      case 'pipeline-comercial':
        return <PipelineComercial />;
      
      case 'pipeline-operacional':
        return <PipelineOperacional />;
      
      case 'lista-processos':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Lista de Processos</h1>
              <p className="text-gray-600">Todos os processos unificados em uma única visualização</p>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Processos Unificados</h3>
                <div className="flex space-x-2">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    {leads.length} Leads
                  </span>
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                    {processos.length} Processos
                  </span>
                </div>
              </div>
              
              <div className="space-y-4">
                {/* Leads */}
                {leads.map((lead) => (
                  <div key={`lead-${lead.id}`} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{lead.cliente}</h4>
                        <p className="text-sm text-gray-600">{lead.produto}</p>
                        <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium mt-1">
                          Lead - {lead.status}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">R$ {parseFloat(lead.valor || 0).toLocaleString('pt-BR')}</p>
                        <p className="text-sm text-gray-600">Prioridade: {lead.prioridade}</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Processos */}
                {processos.map((processo) => (
                  <div key={`processo-${processo.id}`} className="border border-purple-200 rounded-lg p-4 bg-purple-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-gray-900">{processo.cliente}</h4>
                        <p className="text-sm text-gray-600">{processo.produto}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="inline-block bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-medium">
                            Processo - {processo.status}
                          </span>
                          <span className="inline-block bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium">
                            {processo.incoterm}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">R$ {parseFloat(processo.valor || 0).toLocaleString('pt-BR')}</p>
                        {processo.eta && (
                          <p className="text-sm text-gray-600">ETA: {new Date(processo.eta).toLocaleDateString('pt-BR')}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                
                {leads.length === 0 && processos.length === 0 && (
                  <div className="text-center py-12">
                    <List className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum processo encontrado</h3>
                    <p className="text-gray-600">Crie leads e processos para vê-los aqui</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      case 'crm':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">CRM</h1>
                <p className="text-gray-600">Gestão de relacionamentos com clientes</p>
              </div>
              <button
                onClick={() => setShowClienteModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200"
              >
                <Plus className="h-4 w-4" />
                <span>Novo Cliente</span>
              </button>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Clientes</h3>
                  <div className="flex space-x-2">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                      {clientes.filter(c => c.tipo === 'AVX').length} AVX
                    </span>
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                      {clientes.filter(c => c.tipo === 'OM COMEX').length} OM COMEX
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                {clientes.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum cliente encontrado</h3>
                    <p className="text-gray-600 mb-4">Comece adicionando seus primeiros clientes</p>
                    <button
                      onClick={() => setShowClienteModal(true)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                    >
                      Adicionar Cliente
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {clientes.map((cliente) => (
                      <div key={cliente.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-gray-900 mb-1">{cliente.nome}</h4>
                            <p className="text-sm text-gray-600">{cliente.email}</p>
                          </div>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            cliente.tipo === 'AVX' 
                              ? 'bg-blue-100 text-blue-800' 
                              : 'bg-purple-100 text-purple-800'
                          }`}>
                            {cliente.tipo}
                          </span>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Telefone:</span>
                            <span className="text-sm text-gray-900">{cliente.telefone}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Cidade:</span>
                            <span className="text-sm text-gray-900">{cliente.cidade}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Valor Total:</span>
                            <span className="text-sm font-semibold text-gray-900">
                              R$ {cliente.valorTotal.toLocaleString('pt-BR')}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Processos:</span>
                            <span className="text-sm text-gray-900">{cliente.processosAtivos}</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <button className="w-full bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 px-4 rounded-lg text-sm font-medium transition-colors duration-200">
                            Ver Detalhes
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      case 'consulta-cnpj':
        return <ConsultaCnpj />;
      
      case 'analytics':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
              <p className="text-gray-600">Relatórios e métricas detalhadas</p>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="text-center py-12">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Avançado</h3>
                <p className="text-gray-600">Relatórios detalhados em desenvolvimento</p>
              </div>
            </div>
          </div>
        );
      
      case 'configuracoes':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
              <p className="text-gray-600">Gerencie usuários, permissões e configurações do sistema</p>
            </div>
            
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'usuarios', label: 'Usuários' },
                    { id: 'pipeline', label: 'Pipeline' },
                    { id: 'notificacoes', label: 'Notificações' },
                    { id: 'sistema', label: 'Sistema' }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setConfigTab(tab.id)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                        configTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
              
              <div className="p-6">
                {configTab === 'pipeline' && (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuração de Campos</h3>
                      <p className="text-sm text-gray-600 mb-6">Configure quais campos são obrigatórios e visíveis nos pipelines</p>
                      
                      {/* Pipeline Comercial */}
                      <div className="mb-8">
                        <h4 className="text-md font-medium text-gray-900 mb-4">Pipeline Comercial</h4>
                        <div className="space-y-4">
                          {Object.entries(configuracoes.pipelineComercial).map(([campo, config]) => (
                            <div key={campo} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                              <div>
                                <h5 className="font-medium text-gray-900 capitalize">{campo}</h5>
                                <p className="text-sm text-gray-600">Campo {campo} do pipeline comercial</p>
                              </div>
                              <div className="flex items-center space-x-4">
                                <label className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={config.visivel}
                                    onChange={(e) => handleUpdateConfig('pipelineComercial', campo, 'visivel', e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span className="ml-2 text-sm text-gray-700">Visível</span>
                                </label>
                                <label className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={config.obrigatorio}
                                    onChange={(e) => handleUpdateConfig('pipelineComercial', campo, 'obrigatorio', e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                  <span className="ml-2 text-sm text-gray-700">Obrigatório</span>
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Pipeline Operacional */}
                      <div>
                        <h4 className="text-md font-medium text-gray-900 mb-4">Pipeline Operacional</h4>
                        <div className="space-y-4">
                          {Object.entries(configuracoes.pipelineOperacional).map(([campo, config]) => (
                            <div key={campo} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                              <div>
                                <h5 className="font-medium text-gray-900 capitalize">{campo}</h5>
                                <p className="text-sm text-gray-600">Campo {campo} do pipeline operacional</p>
                              </div>
                              <div className="flex items-center space-x-4">
                                <label className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={config.visivel}
                                    onChange={(e) => handleUpdateConfig('pipelineOperacional', campo, 'visivel', e.target.checked)}
                                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                  />
                                  <span className="ml-2 text-sm text-gray-700">Visível</span>
                                </label>
                                <label className="flex items-center">
                                  <input
                                    type="checkbox"
                                    checked={config.obrigatorio}
                                    onChange={(e) => handleUpdateConfig('pipelineOperacional', campo, 'obrigatorio', e.target.checked)}
                                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                                  />
                                  <span className="ml-2 text-sm text-gray-700">Obrigatório</span>
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {configTab === 'usuarios' && (
                  <div className="text-center py-12">
                    <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Gestão de Usuários</h3>
                    <p className="text-gray-600">Funcionalidade em desenvolvimento</p>
                  </div>
                )}
                
                {configTab === 'notificacoes' && (
                  <div className="text-center py-12">
                    <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Configurações de Notificação</h3>
                    <p className="text-gray-600">Funcionalidade em desenvolvimento</p>
                  </div>
                )}
                
                {configTab === 'sistema' && (
                  <div className="text-center py-12">
                    <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Configurações do Sistema</h3>
                    <p className="text-gray-600">Funcionalidade em desenvolvimento</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Package className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">OM COMEX</h1>
              <p className="text-xs text-gray-600">Sistema de Gestão</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <nav className="px-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors duration-200 ${
                activeTab === item.id
                  ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <item.icon className="h-5 w-5 mr-3" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              </div>
            </button>
          ))}
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-gray-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Admin</p>
              <p className="text-xs text-gray-600">admin@omcomex.com</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-500 hover:text-gray-700"
              >
                <Menu className="h-5 w-5" />
              </button>
              
              <div className="hidden md:flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar processos, clientes, documentos..."
                    className="pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline">Filtros</span>
                <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                  10
                </span>
              </button>
              
              <button className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar</span>
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                  12
                </span>
              </button>
              
              <button className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-medium px-1.5 py-0.5 rounded-full">
                    {notifications.length}
                  </span>
                )}
              </button>
              
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Novo Processo</span>
                <span className="bg-blue-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                  14
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* Modal de Novo Cliente */}
      {showClienteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Novo Cliente</h3>
            
            <form onSubmit={handleAddCliente} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome *
                </label>
                <input
                  type="text"
                  value={clienteForm.nome}
                  onChange={(e) => setClienteForm({ ...clienteForm, nome: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Nome da empresa"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo
                </label>
                <select
                  value={clienteForm.tipo}
                  onChange={(e) => setClienteForm({ ...clienteForm, tipo: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="OM COMEX">OM COMEX</option>
                  <option value="AVX">AVX</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={clienteForm.email}
                  onChange={(e) => setClienteForm({ ...clienteForm, email: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="email@empresa.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefone
                </label>
                <input
                  type="tel"
                  value={clienteForm.telefone}
                  onChange={(e) => setClienteForm({ ...clienteForm, telefone: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="+55 11 99999-9999"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  value={clienteForm.cidade}
                  onChange={(e) => setClienteForm({ ...clienteForm, cidade: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="São Paulo, SP"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowClienteModal(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Criar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sistema de Notificações */}
      <Toast />
    </div>
  );
}

export default App;
