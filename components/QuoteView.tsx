
import React from 'react';
import { Quote, Client, Equipment } from '../types';

interface QuoteViewProps {
  quote: Quote;
  client: Client;
  equipment: Equipment;
}

const QuoteView: React.FC<QuoteViewProps> = ({ quote, client, equipment }) => {
  const totalServices = quote.services.reduce((acc, s) => acc + s.price, 0);
  const totalMaterials = quote.materials.reduce((acc, m) => acc + (m.quantity * m.unitPrice), 0);
  const finalTotal = (totalServices + totalMaterials + quote.travelFee) - quote.discount;

  const QuoteContent = ({ title }: { title: string }) => (
    <div className="p-8 border-2 border-gray-800 h-[48%] relative mb-12">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">ManutençaPro S.A.</h1>
          <p className="text-sm font-bold text-gray-500">Serviços Técnicos Especializados</p>
        </div>
        <div className="text-right">
          <p className="bg-gray-800 text-white px-3 py-1 font-bold inline-block mb-1">{title}</p>
          <p className="text-xl font-bold">ORÇAMENTO Nº {quote.number.toString().padStart(4, '0')}</p>
          <p className="text-sm text-gray-600">Emissão: {new Date(quote.date).toLocaleDateString()}</p>
          <p className="text-sm text-gray-600 font-bold">Validade: {new Date(quote.expiryDate).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 mb-6 text-sm">
        <div className="border border-gray-300 p-3 rounded">
          <h3 className="font-black border-b border-gray-300 mb-2 uppercase text-xs">Dados do Cliente</h3>
          <p className="font-bold">{client.name}</p>
          <p>CNPJ: {client.cnpj}</p>
          <p>{client.address}</p>
          <p>TEL: {client.phone}</p>
        </div>
        <div className="border border-gray-300 p-3 rounded">
          <h3 className="font-black border-b border-gray-300 mb-2 uppercase text-xs">Dados do Equipamento</h3>
          <p><span className="font-bold">Tipo:</span> {equipment.type}</p>
          <p><span className="font-bold">Marca/Mod:</span> {equipment.brand} {equipment.model}</p>
          <p><span className="font-bold">Série:</span> {equipment.serialNumber}</p>
          <p><span className="font-bold">Local:</span> {equipment.location}</p>
        </div>
      </div>

      <div className="mb-6">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100 border-y-2 border-gray-800">
              <th className="text-left px-2 py-1">Descrição do Serviço / Material</th>
              <th className="text-center px-2 py-1">Qtd</th>
              <th className="text-right px-2 py-1">Unit.</th>
              <th className="text-right px-2 py-1">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {quote.services.map((s, i) => (
              <tr key={i}>
                <td className="px-2 py-1 font-bold">SERVIÇO: {s.description} ({s.type})</td>
                <td className="px-2 py-1 text-center">1</td>
                <td className="px-2 py-1 text-right">R$ {s.price.toFixed(2)}</td>
                <td className="px-2 py-1 text-right">R$ {s.price.toFixed(2)}</td>
              </tr>
            ))}
            {quote.materials.map((m, i) => (
              <tr key={i}>
                <td className="px-2 py-1">MATERIAL: {m.description}</td>
                <td className="px-2 py-1 text-center">{m.quantity}</td>
                <td className="px-2 py-1 text-right">R$ {m.unitPrice.toFixed(2)}</td>
                <td className="px-2 py-1 text-right">R$ {(m.quantity * m.unitPrice).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-start text-sm">
        <div className="w-1/2">
           <p className="font-bold underline mb-1">Condições de Pagamento:</p>
           <p className="mb-4">{quote.paymentTerms}</p>
           <div className="mt-8 border-t border-gray-400 w-48 pt-1 text-center font-bold">Assinatura Responsável</div>
        </div>
        <div className="w-1/3 bg-gray-50 p-4 border-2 border-gray-800">
          <div className="flex justify-between mb-1"><span>Mão de obra:</span> <span>R$ {totalServices.toFixed(2)}</span></div>
          <div className="flex justify-between mb-1"><span>Materiais:</span> <span>R$ {totalMaterials.toFixed(2)}</span></div>
          {quote.travelFee > 0 && <div className="flex justify-between mb-1"><span>Deslocamento:</span> <span>R$ {quote.travelFee.toFixed(2)}</span></div>}
          {quote.discount > 0 && <div className="flex justify-between mb-1 text-red-600"><span>Desconto:</span> <span>- R$ {quote.discount.toFixed(2)}</span></div>}
          <div className="flex justify-between border-t-2 border-gray-800 pt-1 mt-1 font-black text-lg">
            <span>TOTAL:</span>
            <span>R$ {finalTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
      <div className="absolute bottom-2 right-4 text-[10px] text-gray-400 font-mono">
        ManutençaPro v1.0.0 - Documento Gerado em {new Date().toLocaleString()}
      </div>
    </div>
  );

  return (
    <div className="w-full bg-white text-gray-900 h-screen">
      <QuoteContent title="1ª VIA: CLIENTE" />
      <hr className="border-dashed border-gray-300 my-4" />
      <QuoteContent title="2ª VIA: ARQUIVO" />
    </div>
  );
};

export default QuoteView;
