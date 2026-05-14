import React from 'react';
import { TrendingUp, Users, Clock, Target, DollarSign } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { useStore } from '../store/useStore';

const Dashboard = () => {
  const dashboardData = useStore(state => state.dashboardData);
  const clientes = useStore(state => state.clientes);

  // Dados para o gráfico de pizza (distribuição por status)
  const statusData = [
    { name: 'Em Negociação', value: 35, color: '#3b82f6' },
    { name: 'Documentação', value: 25, color: '#10b981' },
    { name: 'Em Trânsito', value: 20, color: '#f59e0b' },
    { name: 'Desembaraço', value: 15, color: '#ef4444' },
    { name: 'Concluído', value: 5, color: '#8b5cf6' }
  ];

  // Dados para gráfico de barras (performance por responsável)
  const responsavelData = [
    { nome: 'Lucas Ferreira', processos: 2.1 },
    { nome: 'Pedro Lima', processos: 1.9 },
    { nome: 'Ana Costa', processos: 2.3 },
    { nome: 'Carlos Oliveira', processos: 1.8 },
    { nome: 'Maria Santos', processos: 2.0 },
    { nome: 'João Silva', processos: 2.2 }
  ];

  // Dados para receita por cliente
  const receitaClienteData = clientes.map(cliente => ({
    nome: cliente.nome.split(' ')[0],
    valor: cliente.valorTotal / 1000,
    tipo: cliente.tipo
  }));

  const MetricCard = ({ title, value, subtitle, icon: Icon, trend, color = "blue" }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold text-${color}-600 mt-1`}>{value}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className={`p-3 bg-${color}-100 rounded-lg`}>
          {React.createElement(Icon, { className: `h-6 w-6 text-${color}-600` })}
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center">
          <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
          <span className="text-sm text-green-600 font-medium">{trend}</span>
          <span className="text-sm text-gray-500 ml-1">vs. mês anterior</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Visão geral dos seus processos e métricas</p>
      </div>

      {/* Métricas principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Processos Ativos"
          value={dashboardData.processosAtivos}
          subtitle="processos em andamento"
          icon={Target}
          trend="+12% vs. mês anterior"
          color="blue"
        />
        <MetricCard
          title="Receita Mensal"
          value={`R$ ${(dashboardData.receitaMensal / 1000000).toFixed(1)}M`}
          subtitle="+8.2% vs. mês anterior"
          icon={DollarSign}
          trend="+8.2%"
          color="green"
        />
        <MetricCard
          title="Tempo Médio"
          value={`${dashboardData.tempoMedio} dias`}
          subtitle="-3 dias ciclo completo"
          icon={Clock}
          trend="-10%"
          color="orange"
        />
        <MetricCard
          title="Leads Ativos"
          value={dashboardData.leadsAtivos}
          subtitle="+5 pipeline comercial"
          icon={Users}
          trend="+45%"
          color="purple"
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Mensal */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance Mensal</h3>
            <span className="text-sm text-gray-500">Processos e receita nos últimos 6 meses</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData.performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="receita" 
                stroke="#10b981" 
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Processos por Status */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Processos por Status</h3>
            <span className="text-sm text-gray-500">Distribuição atual dos processos operacionais</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {statusData.map((item, index) => (
              <div key={index} className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: item.color }}
                ></div>
                <span className="text-sm text-gray-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gráficos adicionais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance por Responsável */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance por Responsável</h3>
            <span className="text-sm text-gray-500">Processos por responsável</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={responsavelData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="nome" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Bar dataKey="processos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Valor por Responsável */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Receita por Cliente</h3>
            <span className="text-sm text-gray-500">Receita gerada por responsável</span>
          </div>
          <div className="space-y-4">
            {receitaClienteData.slice(0, 6).map((cliente, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white mr-3 ${
                    cliente.tipo === 'AVX' ? 'bg-blue-500' : 'bg-purple-500'
                  }`}>
                    {cliente.nome.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{cliente.nome}</p>
                    <p className="text-xs text-gray-500">{cliente.tipo}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">R$ {cliente.valor.toFixed(0)}K</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
