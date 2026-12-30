import { useEffect, useState, useCallback } from 'react'
import { supabase } from './lib/supabase'
import {
  getDashboardData,
  addMonthlyIncome,
  updateMonthlyIncome,
  deleteMonthlyIncome,
  updateWalletByCurrentBalance,
  createWallet,
  deleteWallet,
  addTransaction,
  transferBetweenWallets,
  deleteTransaction,
  addAsset,
  deleteAsset,
} from './services/financeService'
import Login from './components/Login'
import MonthlyDailyGrid from './components/MonthlyDailyGrid'
import YearlyMonthlyGrid from './components/YearlyMonthlyGrid'
import MoneyAndSalarySection from './components/MoneyAndSalarySection'
import IncomeSection from './components/IncomeSection'
import AssetsSection from './components/AssetsSection'
import BankCardsPage from './components/BankCardsPage'
import AddTransactionModal from './components/AddTransactionModal'
import PinLockModal from './components/PinLockModal'
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Plus,
  LayoutGrid,
  CreditCard,
  Lock,
  Unlock,
} from 'lucide-react'

export default function App() {
  const now = new Date()
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [activePage, setActivePage] = useState('overview')
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [data, setData] = useState({
    wallets: [],
    categories: [],
    assets: [],
    transactions: [],
    monthlyIncomes: [],
  })
  const [loading, setLoading] = useState(false)

  // Chế độ riêng tư: luôn khóa mặc định khi mở app
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [pinModalOpen, setPinModalOpen] = useState(false)

  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState('expense')
  const [modalDate, setModalDate] = useState(null)
  const [modalToWalletId, setModalToWalletId] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Tự động khóa ẩn lại thu nhập, tài sản & thẻ ngay khi thoát app / tắt màn hình
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setIsUnlocked(false)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  const loadData = useCallback(async () => {
    if (!session) return
    setLoading(true)
    try {
      const res = await getDashboardData(year)
      setData(res)
    } catch (err) {
      console.error('Lỗi tải dữ liệu:', err)
    } finally {
      setLoading(false)
    }
  }, [session, year])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openModal = (tab = 'expense', date = null, toWalletId = null) => {
    setModalTab(tab)
    setModalDate(date)
    setModalToWalletId(toWalletId)
    setModalOpen(true)
  }

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12)
      setYear((y) => y - 1)
    } else {
      setMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1)
      setYear((y) => y + 1)
    } else {
      setMonth((m) => m + 1)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center text-zinc-400 text-sm">
        Đang tải dữ liệu...
      </div>
    )
  }

  if (!session) return <Login />

  const savedPin = session.user?.user_metadata?.privacy_pin || ''
  const spendingWallet = data.wallets.find((w) => w.role === 'spending') || null
  const cards = data.wallets.filter((w) => w.role !== 'spending')
  const totalCashAll = data.wallets.reduce((sum, w) => sum + Number(w.current_balance || 0), 0)

  return (
    <div className="relative min-h-screen bg-[#09090b] text-zinc-100 pb-28 overflow-x-hidden">
      {/* Ánh sáng nền mờ tạo chiều sâu */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[420px] h-[260px] rounded-full bg-emerald-500/10 blur-[100px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[260px] rounded-full bg-indigo-500/10 blur-[100px]" />
      </div>

      {/* Thanh tiêu đề kính mờ */}
      <header className="sticky top-0 z-30 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          {activePage === 'overview' ? (
            <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-white/[0.08] rounded-2xl p-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-300 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-xs font-bold min-w-[96px] text-center text-white">
                Tháng {month} / {year}
              </div>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-xl hover:bg-white/10 text-zinc-300 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="text-sm font-extrabold text-white tracking-tight py-1">
              Thẻ ngân hàng & Ví
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => (isUnlocked ? setIsUnlocked(false) : setPinModalOpen(true))}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition ${
                isUnlocked
                  ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-amber-500/10 border-amber-400/25 text-amber-300 hover:bg-amber-500/20'
              }`}
              title={isUnlocked ? 'Bấm để khóa ẩn ngay' : 'Nhập mã PIN 4 số để xem'}
            >
              {isUnlocked ? (
                <>
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Khóa</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>PIN</span>
                </>
              )}
            </button>

            <button
              onClick={() => supabase.auth.signOut()}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 text-zinc-400 hover:text-rose-400 border border-white/[0.06] transition"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-lg mx-auto p-4 space-y-4">
        {loading && (
          <div className="text-center text-[11px] text-zinc-500">Đang đồng bộ số liệu...</div>
        )}

        {activePage === 'overview' ? (
          <>
            <MonthlyDailyGrid
              year={year}
              month={month}
              transactions={data.transactions}
              isUnlocked={isUnlocked}
              onDeleteTx={async (id) => {
                if (confirm('Xóa giao dịch này?')) {
                  await deleteTransaction(id)
                  loadData()
                }
              }}
              onQuickAddDate={(dateStr) => openModal('expense', dateStr)}
            />

            <YearlyMonthlyGrid
              year={year}
              selectedMonth={month}
              onSelectMonth={setMonth}
              transactions={data.transactions}
              monthlyIncomes={data.monthlyIncomes}
              isUnlocked={isUnlocked}
              onRequestUnlock={() => setPinModalOpen(true)}
            />

            <MoneyAndSalarySection
              spendingWallet={spendingWallet}
              cards={cards}
              isUnlocked={isUnlocked}
              onRequestUnlock={() => setPinModalOpen(true)}
              onUpdateSpendingBalance={async (wallet, targetBalance) => {
                await updateWalletByCurrentBalance(wallet, { targetBalance })
                loadData()
              }}
              onCreateSpendingWallet={async (initialBalance) => {
                await createWallet({
                  name: 'Tiền mặt',
                  wallet_type: 'cash',
                  role: 'spending',
                  initial_balance: initialBalance,
                  note: 'Tiền mặt chi tiêu hàng ngày',
                })
                loadData()
              }}
              onQuickAddInflow={() => openModal('income')}
              onQuickTransferToCard={() => openModal('transfer')}
              onOpenCardsPage={() => setActivePage('cards')}
            />

            <IncomeSection
              year={year}
              month={month}
              monthlyIncomes={data.monthlyIncomes}
              transactions={data.transactions}
              isUnlocked={isUnlocked}
              onRequestUnlock={() => setPinModalOpen(true)}
              onAddIncome={async (payload) => {
                await addMonthlyIncome(payload)
                loadData()
              }}
              onUpdateIncome={async (id, payload) => {
                await updateMonthlyIncome(id, payload)
                loadData()
              }}
              onDeleteIncome={async (id) => {
                await deleteMonthlyIncome(id)
                loadData()
              }}
            />

            <AssetsSection
              assets={data.assets}
              totalCash={totalCashAll}
              isUnlocked={isUnlocked}
              onRequestUnlock={() => setPinModalOpen(true)}
              onQuickAddAsset={() => openModal('asset')}
              onDeleteAsset={async (id) => {
                if (confirm('Xóa tài sản này?')) {
                  await deleteAsset(id)
                  loadData()
                }
              }}
            />
          </>
        ) : (
          <BankCardsPage
            cards={cards}
            spendingBalance={Number(spendingWallet?.current_balance || 0)}
            isUnlocked={isUnlocked}
            onRequestUnlock={() => setPinModalOpen(true)}
            onUpdateCard={async (card, payload) => {
              await updateWalletByCurrentBalance(card, payload)
              loadData()
            }}
            onCreateCard={async (payload) => {
              await createWallet(payload)
              loadData()
            }}
            onDeleteCard={async (id) => {
              await deleteWallet(id)
              loadData()
            }}
            onQuickTransferToCard={(cardId) => openModal('transfer', null, cardId)}
          />
        )}
      </main>

      {/* Thanh điều hướng nổi dạng viên thuốc kèm nút + ở giữa */}
      <nav className="fixed bottom-4 inset-x-0 z-30 px-4 pointer-events-none">
        <div className="pointer-events-auto max-w-xs mx-auto bg-zinc-900/90 backdrop-blur-2xl border border-white/10 rounded-full px-3 py-1.5 shadow-2xl shadow-black/60 flex items-center justify-between">
          <button
            onClick={() => setActivePage('overview')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 gap-0.5 rounded-full text-[11px] font-semibold transition ${
              activePage === 'overview' ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span>Tổng quan</span>
          </button>

          <button
            onClick={() => openModal('expense')}
            className="-mt-6 mx-2 w-14 h-14 bg-gradient-to-tr from-emerald-500 to-teal-300 hover:brightness-110 active:scale-95 text-zinc-950 rounded-full shadow-lg shadow-emerald-500/35 ring-4 ring-[#09090b] flex items-center justify-center transition"
            title="Thêm giao dịch mới"
          >
            <Plus className="w-7 h-7 stroke-[2.6]" />
          </button>

          <button
            onClick={() => setActivePage('cards')}
            className={`flex-1 flex flex-col items-center justify-center py-1.5 gap-0.5 rounded-full text-[11px] font-semibold transition ${
              activePage === 'cards' ? 'text-sky-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span>Thẻ & Ví</span>
          </button>
        </div>
      </nav>

      <AddTransactionModal
        isOpen={modalOpen}
        initialTab={modalTab}
        initialDate={modalDate}
        initialToWalletId={modalToWalletId}
        wallets={data.wallets}
        categories={data.categories}
        isUnlocked={isUnlocked}
        onClose={() => setModalOpen(false)}
        onSubmitTransaction={async (payload) => {
          await addTransaction(payload)
          loadData()
        }}
        onSubmitTransfer={async (payload) => {
          await transferBetweenWallets(payload)
          loadData()
        }}
        onSubmitAsset={async (payload) => {
          await addAsset(payload)
          loadData()
        }}
      />

      <PinLockModal
        isOpen={pinModalOpen}
        savedPin={savedPin}
        onClose={() => setPinModalOpen(false)}
        onUnlocked={() => {
          setIsUnlocked(true)
          setPinModalOpen(false)
        }}
        onSaveNewPin={async (newPin) => {
          const { error } = await supabase.auth.updateUser({
            data: { privacy_pin: newPin },
          })
          if (error) throw error
        }}
      />
    </div>
  )
}