
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Users, 
  Wrench, 
  FileText, 
  TrendingUp, 
  Search, 
  Printer, 
  Save, 
  X,
  ChevronRight,
  ClipboardList,
  Calendar
} from 'lucide-react';
import { Client, Equipment, Quote, QuoteStatus, ServiceType, ServiceItem, MaterialItem } from './types';
import QuoteView from './components/QuoteView';

const App: React.FC = () => {
  // Persistence using LocalStorage to simulate a multi-user shared DB (conceptually)
  const [clients, setClients] = useState<Client[]>(() => JSON.parse(localStorage.getItem('m_clients') || '[]'));
  const [equipments, setEquipments] = useState<Equipment[]>(() => JSON.parse(localStorage.getItem('m_equipments') || '[]'));
  const [quotes, setQuotes] = useState<Quote[]>(() => JSON.parse(localStorage.getItem('m_quotes') || '[]'));
  
  const [view, setView] = useState<'dashboard' | 'clients' | 'equipments' | 'quotes' | 'print'>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

  // Filter states for quotes view
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [activeTab, setActiveTab] = useState<'client' | 'equipment' | 'quote'>('quote');

  useEffect(() => {
    localStorage.setItem('m_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('m_equipments', JSON.stringify(equipments));
  }, [equipments]);

  useEffect(() => {
    localStorage.setItem('m_quotes', JSON.stringify(quotes));
  }, [quotes]);

  const stats = useMemo(() => ({
    totalQuotes: quotes.length,
    approved: quotes.filter(q => q.status === QuoteStatus.APPROVED).length,
    pending: quotes.filter(q => q.status === QuoteStatus.PENDING).length,
    totalRevenue: quotes.filter(q => q.status === QuoteStatus.APPROVED).reduce((acc, q) => {
      const services = q.services.reduce((s, item) => s + item.price, 0);
      const materials = q.materials.reduce((m, item) => m + (item.unitPrice * item.quantity), 0);
      return acc + (services + materials + q.travelFee - q.discount);
    }, 0)
  }), [quotes]);

  const filteredQuotes = useMemo(() => {
    return quotes.filter(q => {
      const qDate = new Date(q.date).getTime();
      const start = filterStartDate ? new Date(filterStartDate).getTime() : -Infinity;
      const end = filterEndDate ? new Date(filterEndDate).getTime() + 86399999 : Infinity; // Include full end day
      
      const matchesDate = qDate >= start && qDate <= end;
      const matchesSearch = searchTerm === '' || 
        clients.find(c => c.id === q.clientId)?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.number.toString().includes(searchTerm);

      return matchesDate && matchesSearch;
    });
  }, [quotes, filterStartDate, filterEndDate, searchTerm, clients]);

  const handlePrint = (quote: Quote) => {
    setSelectedQuote(quote);
    setView('print');
    setTimeout(() => window.print(), 500);
  };

  const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        active ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex">
      {/* Sidebar - Hidden on print */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col no-print">
        <div className="flex items-center space-x-2 mb-10">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Wrench className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-gray-800">ManutençaPro</h1>
        </div>
        
        <nav className="space-y-2 flex-1">
          <SidebarItem icon={TrendingUp} label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} />
          <SidebarItem icon={Users} label="Clientes" active={view === 'clients'} onClick={() => setView('clients')} />
          <SidebarItem icon={ClipboardList} label="Equipamentos" active={view === 'equipments'} onClick={() => setView('equipments')} />
          <SidebarItem icon={FileText} label="Orçamentos" active={view === 'quotes'} onClick={() => setView('quotes')} />
        </nav>

        <div className="mt-auto p-4 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-1">Usuário Logado</p>
          <p className="text-sm font-bold text-gray-700">Administrador</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-gray-50 no-print">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-gray-800 capitalize">{view}</h2>
          <div className="flex items-center space-x-4">
             <button 
              onClick={() => {
                setSelectedQuote(null);
                setActiveTab('quote');
                setIsModalOpen(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-all"
             >
               <Plus size={18} />
               <span>Novo Orçamento</span>
             </button>
          </div>
        </header>

        <div className="p-8">
          {view === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Total Orçamentos', value: stats.totalQuotes, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-100' },
                  { label: 'Aprovados', value: stats.approved, icon: ChevronRight, color: 'text-green-600', bg: 'bg-green-100' },
                  { label: 'Pendentes', value: stats.pending, icon: ClipboardList, color: 'text-orange-600', bg: 'bg-orange-100' },
                  { label: 'Receita (Aprovada)', value: `R$ ${stats.totalRevenue.toLocaleString()}`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
                    <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                      <stat.icon size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-gray-800">Orçamentos Recentes</h3>
                  <button onClick={() => setView('quotes')} className="text-blue-600 text-sm font-semibold hover:underline">Ver todos</button>
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead className="border-b border-gray-50">
                       <tr className="text-gray-400 text-xs font-bold uppercase tracking-wider">
                         <th className="px-4 py-3">Número</th>
                         <th className="px-4 py-3">Cliente</th>
                         <th className="px-4 py-3">Data</th>
                         <th className="px-4 py-3">Status</th>
                         <th className="px-4 py-3 text-right">Ações</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                       {quotes.slice(-5).reverse().map((quote) => (
                         <tr key={quote.id} className="hover:bg-gray-50 transition-colors">
                           <td className="px-4 py-4 font-bold text-blue-600">#{quote.number.toString().padStart(4, '0')}</td>
                           <td className="px-4 py-4">{clients.find(c => c.id === quote.clientId)?.tradingName || 'N/A'}</td>
                           <td className="px-4 py-4 text-sm">{new Date(quote.date).toLocaleDateString()}</td>
                           <td className="px-4 py-4">
                             <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                               quote.status === QuoteStatus.APPROVED ? 'bg-green-100 text-green-700' : 
                               quote.status === QuoteStatus.REJECTED ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                             }`}>
                               {quote.status}
                             </span>
                           </td>
                           <td className="px-4 py-4 text-right">
                             <button onClick={() => handlePrint(quote)} className="p-2 text-gray-400 hover:text-blue-600">
                               <Printer size={18} />
                             </button>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </div>
              </div>
            </div>
          )}

          {view === 'quotes' && (
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
               <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b pb-6">
                 <div>
                    <h3 className="text-lg font-bold">Listagem de Orçamentos</h3>
                    <p className="text-sm text-gray-500">{filteredQuotes.length} orçamentos encontrados</p>
                 </div>
                 
                 <div className="flex flex-wrap items-center gap-3">
                   {/* Date Filter */}
                   <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 space-x-2">
                     <Calendar size={16} className="text-gray-400" />
                     <input 
                       type="date" 
                       className="bg-transparent border-none text-sm focus:ring-0 p-0" 
                       value={filterStartDate}
                       onChange={e => setFilterStartDate(e.target.value)}
                     />
                     <span className="text-gray-300 text-xs">até</span>
                     <input 
                       type="date" 
                       className="bg-transparent border-none text-sm focus:ring-0 p-0" 
                       value={filterEndDate}
                       onChange={e => setFilterEndDate(e.target.value)}
                     />
                     {(filterStartDate || filterEndDate) && (
                       <button onClick={() => {setFilterStartDate(''); setFilterEndDate('');}} className="text-gray-400 hover:text-red-500">
                         <X size={14} />
                       </button>
                     )}
                   </div>

                   {/* Search Filter */}
                   <div className="relative">
                     <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                     <input 
                        type="text" 
                        placeholder="Buscar cliente ou nº..." 
                        className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm w-48 md:w-64" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                     />
                   </div>
                 </div>
               </div>

               <div className="grid gap-4">
                  {filteredQuotes.length > 0 ? filteredQuotes.map(q => (
                    <div key={q.id} className="border border-gray-100 rounded-xl p-4 flex items-center justify-between hover:border-blue-200 hover:shadow-md transition-all">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg font-bold">#{q.number}</div>
                        <div>
                          <p className="font-bold text-gray-800">{clients.find(c => c.id === q.clientId)?.name}</p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <span>{new Date(q.date).toLocaleDateString()}</span>
                            <span>•</span>
                            <p>{equipments.find(e => e.id === q.equipmentId)?.model} (SN: {equipments.find(e => e.id === q.equipmentId)?.serialNumber})</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                         <div className="text-right">
                           <p className="text-sm font-bold text-gray-700">R$ {(q.services.reduce((a,b)=>a+b.price, 0) + q.materials.reduce((a,b)=>a+(b.unitPrice*b.quantity),0) + q.travelFee - q.discount).toFixed(2)}</p>
                           <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded ${
                             q.status === QuoteStatus.APPROVED ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                           }`}>{q.status}</span>
                         </div>
                         <div className="flex space-x-2">
                           <button onClick={() => handlePrint(q)} className="bg-gray-100 p-2 rounded-lg text-gray-600 hover:bg-gray-200 transition-colors" title="Imprimir"><Printer size={18} /></button>
                         </div>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <FileText className="mx-auto text-gray-300 mb-4" size={48} />
                      <p className="text-gray-500 font-medium">Nenhum orçamento encontrado para este período ou busca.</p>
                    </div>
                  )}
               </div>
             </div>
          )}

          {view === 'clients' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Gerenciamento de Clientes</h3>
                <button 
                  onClick={() => { setView('clients'); setActiveTab('client'); setIsModalOpen(true); }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <Plus size={18} /> <span>Novo Cliente</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {clients.map(client => (
                  <div key={client.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-blue-100 text-blue-600 p-3 rounded-xl"><Users size={24} /></div>
                      <span className="text-xs font-mono text-gray-400">{client.cnpj}</span>
                    </div>
                    <h4 className="font-bold text-gray-800 text-lg mb-1">{client.tradingName}</h4>
                    <p className="text-sm text-gray-500 mb-4 line-clamp-1">{client.address}</p>
                    <div className="flex items-center text-sm text-gray-600 space-x-4 pt-4 border-t border-gray-50">
                      <span>{client.phone}</span>
                      <span className="truncate">{client.email}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'equipments' && (
             <div className="space-y-4">
               <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Cadastro de Equipamentos</h3>
                <button 
                  onClick={() => { setView('equipments'); setActiveTab('equipment'); setIsModalOpen(true); }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <Plus size={18} /> <span>Novo Equipamento</span>
                </button>
              </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {equipments.map(eq => {
                   const owner = clients.find(c => c.id === eq.clientId);
                   return (
                    <div key={eq.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-6">
                      <div className="bg-orange-100 text-orange-600 p-4 rounded-2xl"><ClipboardList size={32} /></div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-800">{eq.type} - {eq.brand} {eq.model}</h4>
                        <p className="text-sm text-gray-500">S/N: {eq.serialNumber}</p>
                        <p className="text-xs text-blue-600 font-semibold mt-1">Proprietário: {owner?.tradingName}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-1 rounded font-bold ${eq.condition === 'Bom' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{eq.condition}</span>
                      </div>
                    </div>
                   );
                 })}
               </div>
             </div>
          )}
        </div>
      </main>

      {/* Print View Layer - Absolute overlay when printing */}
      <div className="print-only">
        {selectedQuote && (
          <QuoteView 
            quote={selectedQuote} 
            client={clients.find(c => c.id === selectedQuote.clientId)!} 
            equipment={equipments.find(e => e.id === selectedQuote.equipmentId)!} 
          />
        )}
      </div>

      {/* Modal for all Creations */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-20">
              <h3 className="text-xl font-bold text-gray-800">Cadastro do Sistema</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
            </div>
            
            <div className="p-8">
               <div className="flex space-x-4 mb-8">
                 {['client', 'equipment', 'quote'].map((t) => (
                   <button 
                    key={t}
                    onClick={() => setActiveTab(t as any)}
                    className={`px-4 py-2 rounded-lg font-bold capitalize ${activeTab === t ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}
                   >
                     {t === 'client' ? 'Cliente' : t === 'equipment' ? 'Equipamento' : 'Orçamento'}
                   </button>
                 ))}
               </div>

               {activeTab === 'client' && (
                 <ClientForm onSave={(c) => { setClients([...clients, c]); setIsModalOpen(false); }} />
               )}
               {activeTab === 'equipment' && (
                 <EquipmentForm clients={clients} onSave={(e) => { setEquipments([...equipments, e]); setIsModalOpen(false); }} />
               )}
               {activeTab === 'quote' && (
                 <QuoteForm 
                  clients={clients} 
                  equipments={equipments} 
                  onSave={(q) => { setQuotes([...quotes, q]); setIsModalOpen(false); }} 
                 />
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-components for forms
const ClientForm = ({ onSave }: { onSave: (c: Client) => void }) => {
  const [data, setData] = useState<Partial<Client>>({});
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input type="text" placeholder="Razão Social *" required className="p-3 border rounded-lg" onChange={e => setData({...data, name: e.target.value})} />
      <input type="text" placeholder="Nome Fantasia *" required className="p-3 border rounded-lg" onChange={e => setData({...data, tradingName: e.target.value})} />
      <input type="text" placeholder="CNPJ *" required className="p-3 border rounded-lg" onChange={e => setData({...data, cnpj: e.target.value})} />
      <input type="text" placeholder="Inscrição Estadual" className="p-3 border rounded-lg" onChange={e => setData({...data, stateRegistration: e.target.value})} />
      <input type="text" placeholder="Endereço Completo" className="col-span-2 p-3 border rounded-lg" onChange={e => setData({...data, address: e.target.value})} />
      <input type="text" placeholder="Telefone" className="p-3 border rounded-lg" onChange={e => setData({...data, phone: e.target.value})} />
      <input type="email" placeholder="E-mail" className="p-3 border rounded-lg" onChange={e => setData({...data, email: e.target.value})} />
      <button onClick={() => onSave({ ...data as any, id: Date.now().toString() })} className="col-span-2 bg-blue-600 text-white py-3 rounded-lg font-bold mt-4">Salvar Cliente</button>
    </div>
  );
};

const EquipmentForm = ({ clients, onSave }: { clients: Client[], onSave: (e: Equipment) => void }) => {
  const [data, setData] = useState<Partial<Equipment>>({});
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <select className="p-3 border rounded-lg" onChange={e => setData({...data, clientId: e.target.value})}>
        <option value="">Selecione o Cliente *</option>
        {clients.map(c => <option key={c.id} value={c.id}>{c.tradingName}</option>)}
      </select>
      <input type="text" placeholder="Tipo de Equipamento *" className="p-3 border rounded-lg" onChange={e => setData({...data, type: e.target.value})} />
      <input type="text" placeholder="Marca *" className="p-3 border rounded-lg" onChange={e => setData({...data, brand: e.target.value})} />
      <input type="text" placeholder="Modelo *" className="p-3 border rounded-lg" onChange={e => setData({...data, model: e.target.value})} />
      <input type="text" placeholder="Nº de Série *" className="p-3 border rounded-lg" onChange={e => setData({...data, serialNumber: e.target.value})} />
      <input type="text" placeholder="Patrimônio" className="p-3 border rounded-lg" onChange={e => setData({...data, assetNumber: e.target.value})} />
      <input type="text" placeholder="Ano Fabricação" className="p-3 border rounded-lg" onChange={e => setData({...data, manufacturingYear: e.target.value})} />
      <input type="text" placeholder="Local Instalação" className="p-3 border rounded-lg" onChange={e => setData({...data, location: e.target.value})} />
      <select className="p-3 border rounded-lg" onChange={e => setData({...data, condition: e.target.value})}>
        <option value="">Estado do Equipamento</option>
        <option value="Bom">Bom</option>
        <option value="Regular">Regular</option>
        <option value="Ruim">Ruim</option>
      </select>
      <textarea placeholder="Observações Técnicas" className="col-span-2 p-3 border rounded-lg" onChange={e => setData({...data, techNotes: e.target.value})} />
      <button onClick={() => onSave({ ...data as any, id: Date.now().toString() })} className="col-span-2 bg-blue-600 text-white py-3 rounded-lg font-bold mt-4">Salvar Equipamento</button>
    </div>
  );
};

const QuoteForm = ({ clients, equipments, onSave }: { clients: Client[], equipments: Equipment[], onSave: (q: Quote) => void }) => {
  const [clientId, setClientId] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [travelFee, setTravelFee] = useState(0);

  const filteredEquipments = equipments.filter(e => e.clientId === clientId);

  const addService = () => setServices([...services, { id: Date.now().toString(), description: '', type: ServiceType.CORRECTIVE, price: 0, estimatedTime: '' }]);
  const addMaterial = () => setMaterials([...materials, { id: Date.now().toString(), description: '', quantity: 1, unitPrice: 0 }]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <select value={clientId} onChange={e => setClientId(e.target.value)} className="p-3 border rounded-lg">
          <option value="">Selecione Cliente *</option>
          {clients.map(c => <option key={c.id} value={c.id}>{c.tradingName} ({c.cnpj})</option>)}
        </select>
        <select value={equipmentId} onChange={e => setEquipmentId(e.target.value)} className="p-3 border rounded-lg">
          <option value="">Selecione Equipamento *</option>
          {filteredEquipments.map(e => <option key={e.id} value={e.id}>{e.brand} {e.model} ({e.serialNumber})</option>)}
        </select>
      </div>

      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-gray-700">Serviços</h4>
          <button onClick={addService} className="text-blue-600 text-sm font-bold flex items-center"><Plus size={16}/> Add Serviço</button>
        </div>
        {services.map((s, idx) => (
          <div key={s.id} className="grid grid-cols-4 gap-2 mb-2">
            <input placeholder="Descrição" className="p-2 border rounded col-span-2" onChange={e => {
              const news = [...services]; news[idx].description = e.target.value; setServices(news);
            }} />
            <input type="number" placeholder="Valor R$" className="p-2 border rounded" onChange={e => {
              const news = [...services]; news[idx].price = Number(e.target.value); setServices(news);
            }} />
            <select className="p-2 border rounded" onChange={e => {
              const news = [...services]; news[idx].type = e.target.value as any; setServices(news);
            }}>
              {Object.values(ServiceType).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-bold text-gray-700">Materiais / Peças</h4>
          <button onClick={addMaterial} className="text-blue-600 text-sm font-bold flex items-center"><Plus size={16}/> Add Material</button>
        </div>
        {materials.map((m, idx) => (
          <div key={m.id} className="grid grid-cols-4 gap-2 mb-2">
            <input placeholder="Descrição" className="p-2 border rounded col-span-2" onChange={e => {
              const newm = [...materials]; newm[idx].description = e.target.value; setMaterials(newm);
            }} />
            <input type="number" placeholder="Qtd" className="p-2 border rounded" onChange={e => {
              const newm = [...materials]; newm[idx].quantity = Number(e.target.value); setMaterials(newm);
            }} />
            <input type="number" placeholder="Unit. R$" className="p-2 border rounded" onChange={e => {
              const newm = [...materials]; newm[idx].unitPrice = Number(e.target.value); setMaterials(newm);
            }} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 border-t pt-4">
         <input type="number" placeholder="Taxa de Deslocamento R$" className="p-3 border rounded-lg" onChange={e => setTravelFee(Number(e.target.value))} />
         <input type="number" placeholder="Desconto Total R$" className="p-3 border rounded-lg" onChange={e => setDiscount(Number(e.target.value))} />
      </div>

      <button 
        onClick={() => onSave({
          id: Date.now().toString(),
          number: Math.floor(Math.random() * 9000) + 1000,
          date: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 7 * 86400000).toISOString(),
          clientId,
          equipmentId,
          services,
          materials,
          discount,
          travelFee,
          status: QuoteStatus.PENDING,
          paymentTerms: '30 dias',
          notes: ''
        })}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold"
      >
        Gerar Orçamento
      </button>
    </div>
  );
};

export default App;
