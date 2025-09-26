import React, { useState } from 'react';
import { Plus, Package, Ship, Calendar, MapPin, DollarSign, Clock, User, FileText } from 'lucide-react';
import { useStore, storeActions } from '../store/useStore';

const PipelineOperacional = () => {
  const processos = useStore(state => state.processos);
  const clientes = useStore(state => state.clientes);
  const produtos = useStore(state => state.produtos);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    cliente: '',
    produto: '',
    valor: '',
    incoterm: 'FOB',
    etd: '',
    eta: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.cliente || !formData.valor) {
      storeActions.addNotification({
        type: 'error',
        title: 'Erro ao criar processo',
        message: 'Cliente e valor são obrigatórios'
      });
      return;
    }

    storeActions.addProcesso(formData);
    storeActions.addNotification({
      type: 'success',
      title: 'Processo criado com sucesso!',
      message: `Processo para ${formData.cliente} foi adicionado ao pipeline operacional`
    });

    setFormData({ cliente: '', produto: '', valor: '', incoterm: 'FOB', etd: '', eta: '' });
    setShowModal(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Documentação': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Embarque': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Em Trânsito': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Desembaraço': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Entregue': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getIncotermColor = (incoterm) => {
    switch (incoterm) {
      case 'FOB': return 'bg-green-100 text-green-800';
      case 'CIF': return 'bg-blue-100 text-blue-800';
      case 'EXW': return 'bg-purple-100 text-purple-800';
      case 'DDP': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Estatísticas do pipeline
  const totalProcessos = processos.length;
  const valorTotal = processos.reduce((sum, processo) => sum + parseFloat(processo.valor || 0), 0);
  const processosTransito = processos.filter(p => p.status === 'Em Trânsito').length;
  const processosDesembaraco = processos.filter(p => p.status === 'Desembaraço').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pipeline Operacional</h1>
          <p className="text-gray-600">Acompanhe seus processos de importação</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors duration-200"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Processo</span>
        </button>
      </div>

      {/* Métricas do Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Processos</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{totalProcessos}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Total</p>
              <p className="text-2xl font-bold text-green-600 mt-1">R$ {(valorTotal / 1000).toFixed(0)}K</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Trânsito</p>
              <p className="text-2xl font-bold text-yellow-600 mt-1">{processosTransito}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Ship className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Desembaraço</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">{processosDesembaraco}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-lg">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Processos */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Processos Ativos</h3>
          <p className="text-sm text-gray-600">Acompanhe o status de cada importação</p>
        </div>
        
        <div className="p-6">
          {processos.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum processo encontrado</h3>
              <p className="text-gray-600 mb-4">Comece criando seu primeiro processo operacional</p>
              <button
                onClick={() => setShowModal(true)}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
              >
                Criar Primeiro Processo
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {processos.map((processo) => (
                <div key={processo.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-900 mb-1">{processo.cliente}</h4>
                      <p className="text-sm text-gray-600">{processo.produto}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(processo.status)}`}>
                      {processo.status}
                    </span>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Valor:</span>
                      <span className="text-sm font-semibold text-gray-900">
                        R$ {parseFloat(processo.valor || 0).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Incoterm:</span>
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getIncotermColor(processo.incoterm)}`}>
                        {processo.incoterm}
                      </span>
                    </div>
                    
                    {processo.etd && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          ETD:
                        </span>
                        <span className="text-sm text-gray-900">
                          {new Date(processo.etd).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    )}
                    
                    {processo.eta && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          ETA:
                        </span>
                        <span className="text-sm text-gray-900">
                          {new Date(processo.eta).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Criado há 5 dias</span>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="h-4 w-4 mr-1" />
                      <span>Ana Costa</span>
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

      {/* Modal de Novo Processo */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Criar Novo Processo</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente *
                </label>
                <select
                  value={formData.cliente}
                  onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                >
                  <option value="">Selecione um cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.nome}>
                      {cliente.nome} ({cliente.tipo})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Produto
                </label>
                <select
                  value={formData.produto}
                  onChange={(e) => setFormData({ ...formData, produto: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">Selecione um produto</option>
                  {produtos.map((produto) => (
                    <option key={produto.id} value={produto.nome}>
                      {produto.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor (R$) *
                </label>
                <input
                  type="number"
                  value={formData.valor}
                  onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Ex: 320000"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Incoterm
                </label>
                <select
                  value={formData.incoterm}
                  onChange={(e) => setFormData({ ...formData, incoterm: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="FOB">FOB - Free On Board</option>
                  <option value="CIF">CIF - Cost, Insurance and Freight</option>
                  <option value="EXW">EXW - Ex Works</option>
                  <option value="DDP">DDP - Delivered Duty Paid</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ETD (Estimated Time of Departure)
                </label>
                <input
                  type="date"
                  value={formData.etd}
                  onChange={(e) => setFormData({ ...formData, etd: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ETA (Estimated Time of Arrival)
                </label>
                <input
                  type="date"
                  value={formData.eta}
                  onChange={(e) => setFormData({ ...formData, eta: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  Criar Processo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PipelineOperacional;
