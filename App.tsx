import React, { useState } from 'react';
import { ClientLoan, UserRole, PaymentMethod, PaymentFrequency, Installment } from './types';
import LoanForm from './components/LoanForm';
import AIModal from './components/AIModal';
import { generateLoanContract, analyzeCreditRisk } from './services/geminiService';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  FileText, 
  ShieldAlert, 
  Trash2,
  Sparkles,
  Lock,
  ChevronDown, 
  CheckCircle,
  Banknote,
  QrCode,
  Mail,
  ArrowRight,
  AlertCircle,
  XCircle,
  RotateCcw,
  Briefcase,
  ListOrdered,
  RefreshCw,
  LayoutList,
  Siren,
  Gavel,
  Clock,
  Search,
  Database,
  Menu,
  X,
  Settings
} from 'lucide-react';

// Logo Component reflecting the C&T Brand with Circuits and Arrow
const Logo = ({ className = "w-full h-full" }: { className?: string }) => (
  <svg viewBox="0 0 300 120" className={className} xmlns="http://www.w3.org/2000/svg" fill="currentColor">
    {/* Tech Circuits Left */}
    <path d="M20 60 L50 60 L60 40" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="20" cy="60" r="3" fill="currentColor" />
    <path d="M30 80 L60 80 L70 90" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="30" cy="80" r="2.5" fill="currentColor" />
    
    {/* Tech Circuits Right/Top */}
    <path d="M240 40 L260 40 L270 20" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
    <circle cx="270" cy="20" r="2.5" fill="currentColor" />

    {/* Arrow Up-Right symbolizing Growth */}
    <path d="M220 80 L250 50 L280 50" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M280 50 L260 50 L260 70 Z" fill="currentColor" /> {/* Arrow Head hint */}
    <path d="M280 50 L265 40" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M280 50 L265 60" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />

    {/* Main Text C&T */}
    <text x="80" y="85" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="70" letterSpacing="-2">C&amp;T</text>
    
    {/* Subtitle LTDA */}
    <text x="160" y="105" fontFamily="Inter, sans-serif" fontWeight="bold" fontSize="14" letterSpacing="4">LTDA</text>
  </svg>
);

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loans, setLoans] = useState<ClientLoan[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [expandedLoanId, setExpandedLoanId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState(''); 
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Admin Client DB State
  const [clientDbOpen, setClientDbOpen] = useState(false);

  // Payment Confirmation Modal State
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    type: 'pay' | 'late' | null;
    loanId: string;
    installmentNumber: number;
  }>({ isOpen: false, type: null, loanId: '', installmentNumber: 0 });

  // Refinance Modal State
  const [refinanceModal, setRefinanceModal] = useState<{
    isOpen: boolean;
    loanId: string;
  }>({ isOpen: false, loanId: '' });
  const [refinanceAmount, setRefinanceAmount] = useState('');
  const [refinanceInstallmentsCount, setRefinanceInstallmentsCount] = useState(1);

  // Global Late Fee Modal State
  const [fineModalOpen, setFineModalOpen] = useState(false);
  const [dailyFineRate, setDailyFineRate] = useState<string>('2.00');

  // Manual Penalty Modal State
  const [manualPenaltyModal, setManualPenaltyModal] = useState<{
    isOpen: boolean;
    loanId: string;
    installmentNumber: number;
    value: string;
  }>({ isOpen: false, loanId: '', installmentNumber: 0, value: '' });

  // AI Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTitle, setAiTitle] = useState('');
  const [aiContent, setAiContent] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Mock Authentication Logic
    if (email === 'admin@empresa.com' && password === '123456') {
      setUserRole('admin');
    } else if (email === 'func@empresa.com' && password === '123456') {
      setUserRole('employee');
    } else {
      setLoginError('Email ou senha incorretos. Tente novamente.');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setEmail('');
    setPassword('');
    setLoginError('');
    setShowForm(false);
    setSearchTerm('');
    setClientDbOpen(false);
    setSidebarOpen(false);
  };

  const addLoan = (loan: ClientLoan) => {
    setLoans([loan, ...loans]);
    setShowForm(false);
  };

  const deleteLoan = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este empréstimo?')) {
      setLoans(loans.filter(l => l.id !== id));
    }
  };

  const handleGenerateContract = async (loan: ClientLoan) => {
    setAiTitle('Contrato Gerado (Gemini)');
    setAiContent('');
    setAiLoading(true);
    setAiModalOpen(true);
    
    const contract = await generateLoanContract(loan);
    
    setAiContent(contract);
    setAiLoading(false);
  };

  const handleRiskAnalysis = async (loan: ClientLoan) => {
    setAiTitle('Análise de Risco de Crédito (Gemini)');
    setAiContent('');
    setAiLoading(true);
    setAiModalOpen(true);
    
    const analysis = await analyzeCreditRisk(loan);
    
    setAiContent(analysis);
    setAiLoading(false);
  };

  const requestPayment = (loanId: string, installmentNumber: number) => {
    setConfirmationModal({ isOpen: true, type: 'pay', loanId, installmentNumber });
  };

  const requestLate = (loanId: string, installmentNumber: number) => {
    setConfirmationModal({ isOpen: true, type: 'late', loanId, installmentNumber });
  };

  // Open Modal for Manual Penalty
  const openManualPenalty = (loanId: string, installmentNumber: number, currentPenalty?: number) => {
    setManualPenaltyModal({
      isOpen: true,
      loanId,
      installmentNumber,
      value: currentPenalty ? currentPenalty.toString() : ''
    });
  };

  const processAction = (method?: PaymentMethod) => {
    const { loanId, installmentNumber, type } = confirmationModal;

    setLoans(loans.map(loan => {
      if (loan.id === loanId) {
        const updatedInstallments = loan.installments.map(inst => {
          if (inst.number === installmentNumber) {
            if (type === 'pay' && method) {
              return { ...inst, status: 'paid', paymentMethod: method, paidAt: new Date().toISOString() } as const;
            } else if (type === 'late') {
              return { ...inst, status: 'late' } as const;
            }
          }
          return inst;
        });
        
        const allPaid = updatedInstallments.every(i => i.status === 'paid');
        const anyLate = updatedInstallments.some(i => i.status === 'late');
        
        let newStatus: 'active' | 'paid' | 'late' = 'active';
        if (allPaid) newStatus = 'paid';
        else if (anyLate) newStatus = 'late';

        return { 
          ...loan, 
          installments: updatedInstallments,
          status: newStatus 
        };
      }
      return loan;
    }));

    setConfirmationModal({ isOpen: false, type: null, loanId: '', installmentNumber: 0 });
  };

  const revertStatus = (loanId: string, installmentNumber: number) => {
    if (!confirm('Deseja reverter o status desta parcela para Pendente?')) return;

    setLoans(loans.map(loan => {
      if (loan.id === loanId) {
        const updatedInstallments = loan.installments.map(inst => {
          if (inst.number === installmentNumber) {
            return { 
              ...inst, 
              status: 'pending', 
              paymentMethod: undefined, 
              paidAt: undefined,
              penalty: 0 
            } as const;
          }
          return inst;
        });
        
        const anyLate = updatedInstallments.some(i => i.status === 'late');
        const allPaid = updatedInstallments.every(i => i.status === 'paid');
        
        const newTotalAmount = updatedInstallments.reduce((acc, i) => acc + i.amount + (i.penalty || 0), 0);

        return { 
          ...loan, 
          installments: updatedInstallments,
          totalAmount: newTotalAmount,
          status: allPaid ? 'paid' : (anyLate ? 'late' : 'active')
        };
      }
      return loan;
    }));
  };

  // Refinancing Logic
  const openRefinanceModal = (loanId: string) => {
    setRefinanceModal({ isOpen: true, loanId });
    setRefinanceAmount('');
    setRefinanceInstallmentsCount(1);
  };

  const processRefinance = () => {
    const amount = parseFloat(refinanceAmount);
    if (!amount || amount <= 0) return;

    setLoans(loans.map(loan => {
      if (loan.id === refinanceModal.loanId) {
        const newInstallments: Installment[] = [...loan.installments];
        const lastInstallmentDate = new Date(loan.installments[loan.installments.length - 1].dueDate);
        const lastNumber = loan.installments[loan.installments.length - 1].number;
        const valPerInstallment = amount / refinanceInstallmentsCount;

        for (let i = 0; i < refinanceInstallmentsCount; i++) {
          const dueDate = new Date(lastInstallmentDate);
          
          if (loan.paymentPlan === PaymentFrequency.DAILY) {
            dueDate.setDate(lastInstallmentDate.getDate() + (i + 1));
          } else if (loan.paymentPlan === PaymentFrequency.WEEKLY) {
            dueDate.setDate(lastInstallmentDate.getDate() + ((i + 1) * 7));
          } else if (loan.paymentPlan === PaymentFrequency.MONTHLY) {
            dueDate.setMonth(lastInstallmentDate.getMonth() + (i + 1));
          }

          newInstallments.push({
            number: lastNumber + (i + 1),
            amount: valPerInstallment,
            dueDate: dueDate.toISOString().split('T')[0],
            status: 'pending',
            penalty: 0
          });
        }

        const currentTotalWithPenalties = loan.installments.reduce((acc, i) => acc + i.amount + (i.penalty || 0), 0);

        return {
          ...loan,
          originalAmount: loan.originalAmount + amount,
          totalAmount: currentTotalWithPenalties + amount,
          numberOfInstallments: loan.numberOfInstallments + refinanceInstallmentsCount,
          installments: newInstallments,
          status: 'active'
        };
      }
      return loan;
    }));

    setRefinanceModal({ isOpen: false, loanId: '' });
  };

  // Apply Manual Penalty
  const applyManualPenalty = () => {
    const amount = parseFloat(manualPenaltyModal.value);
    if (isNaN(amount) || amount < 0) return;

    setLoans(loans.map(loan => {
      if (loan.id === manualPenaltyModal.loanId) {
        const updatedInstallments = loan.installments.map(inst => {
          if (inst.number === manualPenaltyModal.installmentNumber) {
            const newStatus = amount > 0 ? 'late' : inst.status;
            return { ...inst, penalty: amount, status: newStatus as any };
          }
          return inst;
        });
        
        const newTotalAmount = updatedInstallments.reduce((acc, i) => acc + i.amount + (i.penalty || 0), 0);
        const anyLate = updatedInstallments.some(i => i.status === 'late');
        
        return { 
            ...loan, 
            installments: updatedInstallments, 
            totalAmount: newTotalAmount,
            status: anyLate ? 'late' : loan.status 
        };
      }
      return loan;
    }));

    setManualPenaltyModal({ isOpen: false, loanId: '', installmentNumber: 0, value: '' });
  };

  // Late Fee Calculation Logic (Global)
  const applyLateFees = () => {
    const rate = parseFloat(dailyFineRate);
    if (isNaN(rate) || rate < 0) return;

    const today = new Date();
    today.setHours(0,0,0,0);

    setLoans(loans.map(loan => {
      if (loan.status === 'paid') return loan;

      const updatedInstallments = loan.installments.map(inst => {
        if (inst.status === 'paid') return inst;

        const dueDate = new Date(inst.dueDate);
        dueDate.setHours(0,0,0,0); 

        if (dueDate < today) {
           const diffTime = Math.abs(today.getTime() - dueDate.getTime());
           const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
           const penalty = diffDays * rate;
           return { ...inst, penalty: penalty, status: 'late' as const }; 
        }
        return inst;
      });

      const newTotalAmount = updatedInstallments.reduce((acc, i) => acc + i.amount + (i.penalty || 0), 0);
      const anyLate = updatedInstallments.some(i => i.status === 'late');

      return {
        ...loan,
        installments: updatedInstallments,
        totalAmount: newTotalAmount,
        status: anyLate ? 'late' : loan.status
      };
    }));

    setFineModalOpen(false);
    alert('Multas atualizadas com sucesso!');
  };

  const totalLent = loans.reduce((acc, curr) => acc + curr.originalAmount, 0);
  const totalReceivable = loans.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const interestProfit = totalReceivable - totalLent;

  const formatMoney = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const toggleExpand = (id: string) => {
    setExpandedLoanId(expandedLoanId === id ? null : id);
  };

  // FILTER LOANS LOGIC
  const getFilteredLoans = () => {
    const today = new Date();
    today.setHours(0,0,0,0);

    // First filter by search term
    let filtered = loans;
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(l => 
        l.name.toLowerCase().includes(lowerTerm) || 
        l.cpf.includes(lowerTerm)
      );
    }

    // Then filter by tab
    if (activeTab === 'Todos') return filtered;
    
    if (activeTab === 'Em Atraso') {
      return filtered.filter(loan => {
        // Check if explicitly late
        if (loan.status === 'late') return true;
        
        // Check for any overdue installment that isn't paid
        return loan.installments.some(inst => {
          const dueDate = new Date(inst.dueDate);
          dueDate.setHours(0,0,0,0);
          return inst.status !== 'paid' && dueDate < today;
        });
      });
    }
    
    return filtered.filter(l => l.paymentPlan === activeTab);
  };

  const filteredLoans = getFilteredLoans();

  // Get Unique Clients Logic
  const getUniqueClients = () => {
    const uniqueClientsMap = new Map();
    loans.forEach(loan => {
      if (!uniqueClientsMap.has(loan.cpf)) {
        uniqueClientsMap.set(loan.cpf, loan);
      }
    });
    return Array.from(uniqueClientsMap.values());
  };

  // LOGIN SCREEN
  if (!userRole) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-slate-900 rounded-2xl p-8 w-full max-w-md shadow-2xl border border-slate-800 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-purple-500"></div>
           
          <div className="text-center mb-10">
            <div className="flex justify-center mb-6">
               <div className="w-48 h-24 flex items-center justify-center">
                  <Logo className="w-full h-full text-white" />
               </div>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Acesso ao Sistema</h1>
            <p className="text-slate-400 mt-2 text-sm">Entre com suas credenciais</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wide mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input 
                  type="email" 
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-cyan-400 uppercase tracking-wide mb-1.5">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                <input 
                  type="password" 
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all text-white placeholder-slate-600"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {loginError && (
              <div className="flex items-center gap-2 text-red-300 text-sm bg-red-950/50 p-3 rounded-lg border border-red-900 animate-in slide-in-from-top-2 font-medium">
                <AlertCircle className="w-4 h-4" />
                {loginError}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3.5 rounded-lg shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm mt-4"
            >
              Entrar
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-500 mb-2">Credenciais de Teste:</p>
            <div className="text-xs text-slate-400 space-y-1 font-mono">
              <p>Dono: admin@empresa.com / 123456</p>
              <p>Func: func@empresa.com / 123456</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* SIDEBAR DRAWER */}
      {sidebarOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity" 
            onClick={() => setSidebarOpen(false)}
          />
          
          <div className="fixed top-0 left-0 bottom-0 w-72 bg-slate-900 border-r border-slate-800 z-50 shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Menu className="w-5 h-5" />
                Menu Principal
              </h2>
              <button 
                onClick={() => setSidebarOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
               {/* Common Section */}
               <div>
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Minha Conta</h3>
                 <div className="bg-slate-800/50 rounded-lg p-3 flex items-center gap-3">
                    <div className="bg-cyan-600 p-2 rounded-full text-white font-bold">
                       {userRole === 'admin' ? 'A' : 'F'}
                    </div>
                    <div>
                       <p className="text-sm font-bold text-white">{userRole === 'admin' ? 'Administrador' : 'Funcionário'}</p>
                       <p className="text-xs text-slate-400">{email}</p>
                    </div>
                 </div>
               </div>

               {/* Admin Section */}
               {userRole === 'admin' && (
                 <div>
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Configurações Administrativas</h3>
                   <div className="space-y-2">
                      <button
                        onClick={() => { setClientDbOpen(true); setSidebarOpen(false); }}
                        className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <Database className="w-5 h-5 text-purple-400" />
                        <span className="text-sm font-medium">Base de Clientes</span>
                      </button>
                      <button
                        onClick={() => { setFineModalOpen(true); setSidebarOpen(false); }}
                        className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <Siren className="w-5 h-5 text-red-400" />
                        <span className="text-sm font-medium">Calcular Multas (Global)</span>
                      </button>
                      <button
                        className="w-full flex items-center gap-3 p-3 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors opacity-50 cursor-not-allowed"
                      >
                        <Settings className="w-5 h-5 text-slate-500" />
                        <span className="text-sm font-medium">Ajustes do Sistema</span>
                      </button>
                   </div>
                 </div>
               )}
            </div>

            <div className="p-4 border-t border-slate-800">
               <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 p-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-red-900/20 hover:text-red-400 hover:border hover:border-red-900 transition-all"
               >
                 <Lock className="w-4 h-4" />
                 <span className="text-sm font-bold">Sair do Sistema</span>
               </button>
            </div>
          </div>
        </>
      )}

      <header className="bg-black text-white shadow-md sticky top-0 z-30 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 hover:bg-slate-900 rounded-lg text-slate-300 hover:text-white transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="w-24 h-10">
              <Logo className="w-full h-full text-white" />
            </div>
            <div className="hidden sm:flex flex-col border-l border-gray-700 pl-4">
               <h1 className="text-sm font-bold tracking-tight leading-none">SISTEMA DE GESTÃO</h1>
               <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                 {userRole === 'admin' ? 'Administrador' : 'Funcionário'}
               </span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-white uppercase tracking-wider font-bold flex items-center gap-1 border border-gray-700 px-3 py-1.5 rounded hover:border-white transition-all"
          >
            <Lock className="w-3 h-3" />
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-slate-200">
        {!showForm && userRole === 'admin' && (
          <div className="mb-8 animate-in slide-in-from-top-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-slate-900/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Emprestado</p>
                  <h3 className="text-3xl font-black text-cyan-400 mt-1 drop-shadow-lg">{formatMoney(totalLent)}</h3>
                </div>
                <div className="bg-cyan-950 p-3 rounded-full border border-cyan-900">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
              </div>
              <div className="bg-slate-900/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">A Receber</p>
                  <h3 className="text-3xl font-black text-purple-400 mt-1 drop-shadow-lg">{formatMoney(totalReceivable)}</h3>
                </div>
                <div className="bg-purple-950 p-3 rounded-full border border-purple-900">
                  <TrendingUp className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div className="bg-slate-900/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-slate-800 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lucro Estimado</p>
                  <h3 className="text-3xl font-black text-emerald-400 mt-1 drop-shadow-lg">+{formatMoney(interestProfit)}</h3>
                </div>
                <div className="bg-emerald-950 p-3 rounded-full border border-emerald-900">
                  <Sparkles className="w-6 h-6 text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        )}

        {showForm ? (
          <LoanForm 
            onAddLoan={addLoan} 
            onCancel={() => setShowForm(false)} 
            existingLoans={loans} 
          />
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-black text-white tracking-tight">Carteira de Clientes</h2>
              <button
                onClick={() => setShowForm(true)}
                className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 uppercase tracking-wide w-full md:w-auto justify-center"
              >
                <Users className="w-4 h-4" />
                Novo Cliente
              </button>
            </div>

            <div className="flex flex-col gap-4">
               {/* Search Bar */}
               <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-slate-500" />
                  <input 
                     type="text" 
                     placeholder="Buscar cliente por Nome ou CPF..." 
                     className="w-full pl-10 pr-4 py-3 bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent outline-none transition-all shadow-md"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                  />
               </div>

               <div className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-sm p-1 rounded-lg overflow-x-auto border border-slate-800">
                 {['Todos', 'Em Atraso', PaymentFrequency.DAILY, PaymentFrequency.WEEKLY, PaymentFrequency.MONTHLY].map((tab) => (
                   <button
                     key={tab}
                     onClick={() => setActiveTab(tab)}
                     className={`flex-1 px-4 py-2 text-sm font-bold rounded-md transition-all uppercase tracking-wide whitespace-nowrap flex items-center justify-center gap-2
                       ${activeTab === tab 
                         ? (tab === 'Em Atraso' ? 'bg-red-600 text-white shadow-red-500/20' : 'bg-cyan-600 text-white shadow-cyan-500/25')
                         : (tab === 'Em Atraso' ? 'text-red-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800 hover:text-white')
                       }`}
                   >
                     {tab === 'Em Atraso' && <Clock className="w-4 h-4" />}
                     {tab}
                   </button>
                 ))}
               </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {filteredLoans.length === 0 ? (
                <div className="text-center py-16 bg-slate-900/50 backdrop-blur-sm rounded-xl border-2 border-dashed border-slate-800">
                  <div className="bg-slate-800 p-4 rounded-full inline-flex mb-4 shadow-sm">
                    <Briefcase className="w-8 h-8 text-slate-500" />
                  </div>
                  <h3 className="text-lg font-bold text-white">Nenhum cliente encontrado</h3>
                  <p className="text-slate-500 text-sm mt-1">
                    {searchTerm 
                      ? `Sem resultados para "${searchTerm}".` 
                      : (activeTab === 'Todos' ? 'Adicione um novo cliente para começar.' : `Não há clientes na categoria ${activeTab}.`)}
                  </p>
                </div>
              ) : (
                filteredLoans.map((loan) => (
                  <div key={loan.id} className={`bg-slate-900/80 backdrop-blur-sm rounded-xl shadow-lg border border-slate-800 overflow-hidden transition-all relative ${loan.status === 'paid' ? 'opacity-60 grayscale bg-slate-950' : 'hover:shadow-cyan-500/10'}`}>
                    <div className="p-6"> 
                      <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className={`text-xl font-black ${loan.status === 'paid' ? 'text-slate-500 line-through decoration-2' : 'text-white'}`}>{loan.name}</h3>
                            <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded border ${
                              loan.status === 'paid' ? 'bg-slate-800 text-slate-400 border-slate-700' : 
                              (loan.status === 'late' ? 'bg-red-950 text-red-400 border-red-900' : 'bg-cyan-950 text-cyan-400 border-cyan-900')
                            }`}>
                              {loan.status === 'paid' ? 'Quitado' : (loan.status === 'late' ? 'Inadimplente' : 'Ativo')}
                            </span>
                            <span className="px-2 py-1 bg-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-widest rounded border border-slate-700">
                              {loan.paymentPlan}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-8 text-sm text-slate-400 mt-3 font-mono">
                             <div className="flex items-center gap-2">
                               <span className="font-bold text-slate-500">CPF:</span> {loan.cpf}
                             </div>
                             <div className="flex items-center gap-2">
                               <span className="font-bold text-slate-500">Tel:</span> {loan.phone}
                             </div>
                             <div className="flex items-center gap-2">
                               <span className="font-bold text-slate-500">Parcelas:</span> {loan.installments.filter(i => i.status === 'paid').length}/{loan.numberOfInstallments}
                             </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-start min-w-[140px]">
                           <div className="flex flex-col items-end p-2">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Original</span>
                              <span className="text-lg font-bold text-slate-300">{formatMoney(loan.originalAmount)}</span>
                           </div>
                           <div className="flex flex-col items-end bg-slate-950 p-2 rounded-lg border border-slate-800">
                              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Com Juros + Multas</span>
                              <span className="text-xl font-black text-white">{formatMoney(loan.totalAmount)}</span>
                           </div>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex gap-2">
                          {userRole === 'admin' && (
                            <>
                              <button 
                                onClick={() => handleGenerateContract(loan)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 rounded text-xs font-bold uppercase hover:bg-slate-700 hover:text-white transition-colors"
                              >
                                <FileText className="w-3 h-3" />
                                Contrato AI
                              </button>
                              <button 
                                onClick={() => handleRiskAnalysis(loan)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-300 rounded text-xs font-bold uppercase hover:bg-slate-700 hover:text-white transition-colors"
                              >
                                <ShieldAlert className="w-3 h-3" />
                                Análise Risco
                              </button>
                            </>
                          )}
                        </div>
                        
                        {userRole === 'admin' && (
                          <button 
                             onClick={() => deleteLoan(loan.id)}
                             className="text-slate-600 hover:text-red-500 transition-colors p-1"
                             title="Remover Empréstimo"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleExpand(loan.id)}
                      className="w-full py-3 bg-slate-950/50 hover:bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-cyan-400 uppercase tracking-widest transition-all"
                    >
                      {expandedLoanId === loan.id ? 'Ocultar Parcelas' : 'Ver Parcelas'}
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${expandedLoanId === loan.id ? 'rotate-180' : ''}`} />
                    </button>

                    {expandedLoanId === loan.id && (
                      <div className="bg-slate-950 border-t border-slate-800 animate-in slide-in-from-top-4">
                         <div className="p-4 flex justify-between items-center border-b border-slate-800 bg-slate-900/50">
                           <h4 className="font-bold text-slate-400 text-xs uppercase tracking-widest flex items-center gap-2">
                             <ListOrdered className="w-4 h-4" />
                             Gerenciar Parcelas
                           </h4>
                           
                           {(loan.status === 'late' || loan.installments.some(i => i.status === 'late')) && (
                             <button 
                               onClick={() => openRefinanceModal(loan.id)}
                               className="bg-purple-600 text-white px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wide flex items-center gap-1 hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/20"
                             >
                               <RefreshCw className="w-3 h-3" />
                               Refinanciar
                             </button>
                           )}
                         </div>

                         <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-slate-300">
                               <thead className="text-xs text-slate-500 uppercase bg-slate-900 border-b border-slate-800">
                                  <tr>
                                     <th scope="col" className="px-4 py-3">#</th>
                                     <th scope="col" className="px-4 py-3">Vencimento</th>
                                     <th scope="col" className="px-4 py-3">Valor</th>
                                     <th scope="col" className="px-4 py-3 text-center">Status</th>
                                     <th scope="col" className="px-4 py-3 text-right">Ações</th>
                                  </tr>
                               </thead>
                               <tbody>
                                  {loan.installments.map((inst) => {
                                     const isLate = inst.status === 'late';
                                     const isPaid = inst.status === 'paid';
                                     
                                     // Calculate strict overdue for Admin permission
                                     const today = new Date();
                                     today.setHours(0,0,0,0);
                                     const dueDate = new Date(inst.dueDate);
                                     dueDate.setHours(0,0,0,0);
                                     const isOverdue = dueDate < today;

                                     return (
                                        <tr key={inst.number} className={`border-b border-slate-800 ${isLate ? 'bg-red-950/30' : (isPaid ? 'bg-slate-900/50' : 'bg-slate-950/30 hover:bg-slate-900/50')}`}>
                                           <td className="px-4 py-3 font-bold text-white">{inst.number}</td>
                                           <td className={`px-4 py-3 font-mono ${isOverdue && !isPaid ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
                                              {new Date(inst.dueDate).toLocaleDateString('pt-BR')}
                                           </td>
                                           <td className="px-4 py-3 font-bold text-white">
                                              {formatMoney(inst.amount)}
                                              {inst.penalty ? (
                                                <span className="block text-xs text-red-400 font-normal">
                                                  + {formatMoney(inst.penalty)} (multa)
                                                </span>
                                              ) : null}
                                           </td>
                                           <td className="px-4 py-3 text-center">
                                              {isPaid ? (
                                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-900">
                                                    <CheckCircle className="w-3 h-3" />
                                                    {inst.paymentMethod === 'money' ? 'Dinheiro' : 'Pix'}
                                                 </span>
                                              ) : isLate ? (
                                                 <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold uppercase bg-red-950 text-red-400 border border-red-900">
                                                    <XCircle className="w-3 h-3" />
                                                    Não Pago
                                                 </span>
                                              ) : (
                                                 <span className="text-xs text-slate-500 font-medium">Pendente</span>
                                              )}
                                           </td>
                                           <td className="px-4 py-3">
                                              <div className="flex items-center justify-end gap-2">
                                                 {!isPaid && !isLate && (
                                                    <>
                                                       <button
                                                          onClick={() => requestPayment(loan.id, inst.number)}
                                                          title="Marcar como Pago"
                                                          className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white rounded-md hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-500/20 text-[10px] font-bold uppercase tracking-wider"
                                                       >
                                                          <CheckCircle className="w-3 h-3" />
                                                          Pago
                                                       </button>
                                                       <button
                                                          onClick={() => requestLate(loan.id, inst.number)}
                                                          title="Marcar como Não Pago"
                                                          className="flex items-center gap-1 px-3 py-1.5 bg-red-900/30 border border-red-800 text-red-400 rounded-md hover:bg-red-900 hover:text-white hover:border-red-600 transition-colors text-[10px] font-bold uppercase tracking-wider"
                                                       >
                                                          <XCircle className="w-3 h-3" />
                                                          Não Pago
                                                       </button>
                                                    </>
                                                 )}

                                                 {userRole === 'admin' && (
                                                   <>
                                                     {(isPaid || isLate) && (
                                                        <button
                                                           onClick={() => revertStatus(loan.id, inst.number)}
                                                           title="Reverter Status"
                                                           className="flex items-center gap-1 px-2 py-1.5 bg-slate-800 border border-slate-700 text-slate-400 rounded hover:bg-slate-700 hover:text-white transition-all text-xs font-bold uppercase"
                                                        >
                                                           <RotateCcw className="w-3 h-3" />
                                                           Reverter
                                                        </button>
                                                     )}
                                                     
                                                     {/* MANUAL PENALTY BUTTON - Only if Overdue */}
                                                     {!isPaid && (isOverdue || isLate) && (
                                                       <button
                                                          onClick={() => openManualPenalty(loan.id, inst.number, inst.penalty)}
                                                          title="Aplicar Multa (Apenas em Atraso)"
                                                          className="flex items-center gap-1 px-2 py-1.5 bg-amber-900/20 border border-amber-800 text-amber-500 rounded hover:bg-amber-900/40 transition-all text-xs font-bold uppercase"
                                                       >
                                                          <Gavel className="w-3 h-3" />
                                                          Multa
                                                       </button>
                                                     )}
                                                   </>
                                                 )}
                                              </div>
                                           </td>
                                        </tr>
                                     );
                                  })}
                               </tbody>
                            </table>
                         </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Admin Client Database Modal */}
      {clientDbOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col border border-slate-800 animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-950 rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="bg-slate-800 p-2 rounded-full border border-slate-700">
                  <Database className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-white">Base de Dados de Clientes</h3>
              </div>
              <button 
                onClick={() => setClientDbOpen(false)}
                className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-0 overflow-auto flex-1">
              <table className="w-full text-sm text-left text-slate-300">
                 <thead className="text-xs text-slate-500 uppercase bg-slate-950 border-b border-slate-800 sticky top-0">
                    <tr>
                       <th className="px-6 py-4">Nome</th>
                       <th className="px-6 py-4">CPF</th>
                       <th className="px-6 py-4">RG</th>
                       <th className="px-6 py-4">Telefone</th>
                       <th className="px-6 py-4">Endereço</th>
                       <th className="px-6 py-4 text-center">Contratos</th>
                    </tr>
                 </thead>
                 <tbody>
                    {getUniqueClients().length > 0 ? getUniqueClients().map((client, idx) => {
                       // Count loans for this client
                       const contractCount = loans.filter(l => l.cpf === client.cpf).length;
                       return (
                         <tr key={idx} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-white">{client.name}</td>
                            <td className="px-6 py-4 font-mono text-slate-400">{client.cpf}</td>
                            <td className="px-6 py-4 text-slate-400">{client.rg}</td>
                            <td className="px-6 py-4 text-slate-400">{client.phone}</td>
                            <td className="px-6 py-4 text-slate-400 max-w-xs truncate" title={client.address}>{client.address}</td>
                            <td className="px-6 py-4 text-center">
                               <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs font-bold">{contractCount}</span>
                            </td>
                         </tr>
                       );
                    }) : (
                       <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-slate-500">Nenhum cliente cadastrado.</td>
                       </tr>
                    )}
                 </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Manual Penalty Modal */}
      {manualPenaltyModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in duration-200 border border-slate-800">
            <div className="flex justify-center mb-4">
              <div className="bg-amber-600 p-3 rounded-full shadow-lg shadow-amber-500/30">
                <Gavel className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-black text-center text-white mb-2">Aplicar Multa Manual</h3>
            <p className="text-slate-400 text-center mb-6 text-sm">
              Defina o valor exato da multa para esta parcela atrasada.
            </p>

            <div className="space-y-4 mb-6">
               <div>
                  <label className="block text-xs font-bold text-amber-400 uppercase tracking-wide mb-1.5">Valor da Multa (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none text-white placeholder-slate-600"
                    value={manualPenaltyModal.value}
                    onChange={(e) => setManualPenaltyModal({...manualPenaltyModal, value: e.target.value})}
                    placeholder="Ex: 10.00"
                  />
               </div>
            </div>

            <button 
              onClick={applyManualPenalty}
              className="w-full py-3 bg-amber-600 text-white rounded-lg font-bold hover:bg-amber-500 transition-colors uppercase tracking-wide text-sm mb-3 shadow-lg shadow-amber-500/20"
            >
              Salvar Multa
            </button>
            <button 
              onClick={() => setManualPenaltyModal({ isOpen: false, loanId: '', installmentNumber: 0, value: '' })}
              className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors uppercase tracking-wide"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Global Late Fee Modal */}
      {fineModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in duration-200 border border-slate-800">
            <div className="flex justify-center mb-4">
              <div className="bg-red-600 p-3 rounded-full shadow-lg shadow-red-500/30">
                <Siren className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-black text-center text-white mb-2">Calcular Multas</h3>
            <p className="text-slate-400 text-center mb-6 text-sm">
              Insira o valor da multa por dia de atraso. O sistema aplicará automaticamente para todas as parcelas vencidas.
            </p>

            <div className="space-y-4 mb-6">
               <div>
                  <label className="block text-xs font-bold text-red-400 uppercase tracking-wide mb-1.5">Valor por Dia (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-red-500 outline-none text-white placeholder-slate-600"
                    value={dailyFineRate}
                    onChange={(e) => setDailyFineRate(e.target.value)}
                    placeholder="Ex: 2.00"
                  />
               </div>
            </div>

            <button 
              onClick={applyLateFees}
              className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-500 transition-colors uppercase tracking-wide text-sm mb-3 shadow-lg shadow-red-500/20"
            >
              Aplicar Multas
            </button>
            <button 
              onClick={() => setFineModalOpen(false)}
              className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors uppercase tracking-wide"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Refinance Modal */}
      {refinanceModal.isOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in duration-200 border border-slate-800">
            <div className="flex justify-center mb-4">
              <div className="bg-purple-600 p-3 rounded-full shadow-lg shadow-purple-500/30">
                <RefreshCw className="w-6 h-6 text-white" />
              </div>
            </div>
            <h3 className="text-xl font-black text-center text-white mb-2">Refinanciamento</h3>
            <p className="text-slate-400 text-center mb-6 text-sm">
              Gere novas parcelas para este cliente.
            </p>

            <div className="space-y-4 mb-6">
               <div>
                  <label className="block text-xs font-bold text-purple-400 uppercase tracking-wide mb-1.5">Valor a Adicionar (R$)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white placeholder-slate-600"
                    value={refinanceAmount}
                    onChange={(e) => setRefinanceAmount(e.target.value)}
                    placeholder="Ex: 100.00"
                  />
               </div>
               <div>
                  <label className="block text-xs font-bold text-purple-400 uppercase tracking-wide mb-1.5">Qtd. Novas Parcelas</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-white placeholder-slate-600"
                    value={refinanceInstallmentsCount}
                    onChange={(e) => setRefinanceInstallmentsCount(parseInt(e.target.value))}
                  />
               </div>
            </div>

            <button 
              onClick={processRefinance}
              className="w-full py-3 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-500 transition-colors uppercase tracking-wide text-sm mb-3 shadow-lg shadow-purple-500/20"
            >
              Confirmar Refinanciamento
            </button>
            <button 
              onClick={() => setRefinanceModal({ isOpen: false, loanId: '' })}
              className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors uppercase tracking-wide"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Actions */}
      {confirmationModal.isOpen && (
         <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-xl shadow-2xl max-w-sm w-full p-6 animate-in zoom-in duration-200 border border-slate-800">
               <div className="flex justify-center mb-4">
                 <div className={`p-3 rounded-full shadow-lg ${confirmationModal.type === 'pay' ? 'bg-emerald-600 shadow-emerald-500/30' : 'bg-red-600 shadow-red-500/30'}`}>
                    {confirmationModal.type === 'pay' ? <DollarSign className="w-6 h-6 text-white" /> : <AlertCircle className="w-6 h-6 text-white" />}
                 </div>
               </div>
               
               <h3 className="text-xl font-black text-center text-white mb-2">
                 {confirmationModal.type === 'pay' ? 'Confirmar Pagamento' : 'Confirmar Inadimplência'}
               </h3>
               
               <p className="text-slate-400 text-center mb-6 text-sm">
                 {confirmationModal.type === 'pay' 
                   ? 'Selecione o método de pagamento utilizado. Esta ação não poderá ser desfeita pelo funcionário.' 
                   : 'Tem certeza que deseja marcar esta parcela como NÃO PAGA? Esta ação não poderá ser desfeita pelo funcionário.'}
               </p>
               
               {confirmationModal.type === 'pay' ? (
                 <div className="grid grid-cols-2 gap-4 mb-6">
                    <button 
                      onClick={() => processAction('money')}
                      className="flex flex-col items-center justify-center p-4 border border-slate-700 bg-slate-800 rounded-xl hover:border-emerald-500 hover:bg-slate-800/80 transition-all gap-2 group"
                    >
                       <Banknote className="w-8 h-8 text-slate-400 group-hover:text-emerald-400 transition-colors" />
                       <span className="font-bold text-slate-400 group-hover:text-emerald-400 text-sm">Dinheiro</span>
                    </button>
                    <button 
                      onClick={() => processAction('pix')}
                      className="flex flex-col items-center justify-center p-4 border border-slate-700 bg-slate-800 rounded-xl hover:border-cyan-500 hover:bg-slate-800/80 transition-all gap-2 group"
                    >
                       <QrCode className="w-8 h-8 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                       <span className="font-bold text-slate-400 group-hover:text-cyan-400 text-sm">Pix</span>
                    </button>
                 </div>
               ) : (
                 <div className="mb-6">
                    <button
                       onClick={() => processAction()}
                       className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-500 transition-colors uppercase tracking-wide text-sm shadow-lg shadow-red-500/20"
                    >
                      Sim, confirmar inadimplência
                    </button>
                 </div>
               )}

               <button 
                 onClick={() => setConfirmationModal({ isOpen: false, type: null, loanId: '', installmentNumber: 0 })}
                 className="w-full py-2 text-slate-500 font-bold text-sm hover:text-white transition-colors uppercase tracking-wide"
               >
                 Cancelar e Voltar
               </button>
            </div>
         </div>
      )}
    </div>
  );
};

export default App;