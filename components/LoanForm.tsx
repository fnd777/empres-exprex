import React, { useState, useEffect } from 'react';
import { ClientLoan, PaymentFrequency, Installment } from '../types';
import { Plus, Calculator, User, MapPin, Phone, FileText, Calendar, ListOrdered, Sparkles } from 'lucide-react';

interface LoanFormProps {
  onAddLoan: (loan: ClientLoan) => void;
  onCancel: () => void;
  existingLoans: ClientLoan[]; // Receive existing data for auto-fill
}

const LoanForm: React.FC<LoanFormProps> = ({ onAddLoan, onCancel, existingLoans }) => {
  const [name, setName] = useState('');
  const [rg, setRg] = useState('');
  const [cpf, setCpf] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  
  const [loanDate, setLoanDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState<string>('');
  const [interestRate, setInterestRate] = useState<string>('10');
  const [paymentPlan, setPaymentPlan] = useState<PaymentFrequency>(PaymentFrequency.MONTHLY);
  const [numberOfInstallments, setNumberOfInstallments] = useState<number>(1);
  
  const [calculatedTotal, setCalculatedTotal] = useState(0);
  const [installmentValue, setInstallmentValue] = useState(0);

  // Auto-fill logic when CPF changes
  useEffect(() => {
    // Basic format check to avoid searching on empty/short strings
    if (cpf.length >= 11) {
      const foundClient = existingLoans.find(l => l.cpf.replace(/\D/g, '') === cpf.replace(/\D/g, ''));
      if (foundClient) {
        setName(foundClient.name);
        setRg(foundClient.rg);
        setAddress(foundClient.address);
        setPhone(foundClient.phone);
      }
    }
  }, [cpf, existingLoans]);

  useEffect(() => {
    const val = parseFloat(amount) || 0;
    const rate = parseFloat(interestRate) || 0;
    const total = val + (val * (rate / 100));
    setCalculatedTotal(total);
    setInstallmentValue(numberOfInstallments > 0 ? total / numberOfInstallments : 0);
  }, [amount, interestRate, numberOfInstallments]);

  const generateInstallments = (total: number, count: number, startDateStr: string, frequency: PaymentFrequency): Installment[] => {
    const installments: Installment[] = [];
    const valPerInstallment = total / count;
    const startDate = new Date(startDateStr);

    for (let i = 0; i < count; i++) {
      const dueDate = new Date(startDate);
      
      if (frequency === PaymentFrequency.DAILY) {
        dueDate.setDate(startDate.getDate() + (i + 1));
      } else if (frequency === PaymentFrequency.WEEKLY) {
        dueDate.setDate(startDate.getDate() + ((i + 1) * 7));
      } else if (frequency === PaymentFrequency.MONTHLY) {
        dueDate.setMonth(startDate.getMonth() + (i + 1));
      }

      installments.push({
        number: i + 1,
        amount: valPerInstallment,
        dueDate: dueDate.toISOString().split('T')[0],
        status: 'pending',
        penalty: 0
      });
    }
    return installments;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const total = calculatedTotal;
    
    const newLoan: ClientLoan = {
      id: crypto.randomUUID(),
      name,
      rg,
      cpf,
      address,
      phone,
      loanDate,
      originalAmount: parseFloat(amount),
      interestRate: parseFloat(interestRate),
      totalAmount: total,
      paymentPlan,
      numberOfInstallments,
      installments: generateInstallments(total, numberOfInstallments, loanDate, paymentPlan),
      status: 'active'
    };
    onAddLoan(newLoan);
  };

  return (
    <div className="bg-slate-900 p-6 rounded-xl shadow-2xl max-w-4xl mx-auto border border-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <div className="bg-cyan-500 p-1.5 rounded shadow-lg shadow-cyan-500/20">
             <Plus className="w-5 h-5 text-white" />
          </div>
          Novo Empréstimo
        </h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-white font-medium transition-colors">
          Cancelar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Dados do Cliente */}
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-1">
            <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">Dados do Cliente</h3>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <Sparkles className="w-3 h-3" />
              <span>Preenchimento automático via CPF</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">CPF <span className="text-xs text-slate-600">(Digite para buscar)</span></label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Nome Completo</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="Ex: João Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Telefone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="tel"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="(00) 00000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">RG</label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="00.000.000-0"
                  value={rg}
                  onChange={(e) => setRg(e.target.value)}
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-400 mb-1">Endereço</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="Rua, Número, Bairro, Cidade"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dados Financeiros */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-purple-400 uppercase tracking-wider border-b border-slate-800 pb-1">Detalhes do Empréstimo</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Data do Empréstimo</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  value={loanDate}
                  onChange={(e) => setLoanDate(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Valor (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500 font-semibold">R$</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="0,00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Taxa de Juros (%)</label>
              <div className="relative">
                <span className="absolute right-3 top-3 text-slate-500 font-semibold">%</span>
                <input
                  type="number"
                  step="0.1"
                  required
                  className="w-full pl-3 pr-8 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-medium text-slate-400 mb-3">Frequência de Pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {[PaymentFrequency.DAILY, PaymentFrequency.WEEKLY, PaymentFrequency.MONTHLY].map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setPaymentPlan(plan)}
                      className={`
                        py-2 px-2 text-sm rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-1 border
                        ${paymentPlan === plan 
                          ? 'bg-cyan-600 text-white border-cyan-500 shadow-lg shadow-cyan-500/30' 
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-slate-600'}
                      `}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
             </div>

             <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Número de Parcelas</label>
                <div className="relative">
                  <ListOrdered className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    className="w-full pl-10 pr-3 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                    value={numberOfInstallments}
                    onChange={(e) => setNumberOfInstallments(parseInt(e.target.value) || 1)}
                  />
                </div>
             </div>
          </div>

          {/* Calculadora Automática */}
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col gap-2">
             <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2 text-slate-400">
                  <Calculator className="w-5 h-5" />
                  <span className="font-medium">Valor Total:</span>
                </div>
                <div className="text-xl font-bold text-cyan-400">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculatedTotal)}
                </div>
             </div>
             <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500 text-sm">Valor da Parcela ({numberOfInstallments}x):</span>
                <div className="text-lg font-bold text-white">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(installmentValue)}
                </div>
             </div>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 rounded-lg font-bold text-lg shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:from-cyan-500 hover:to-blue-500 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Confirmar Empréstimo
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoanForm;