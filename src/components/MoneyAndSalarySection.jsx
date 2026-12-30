import { useState, useEffect } from 'react'
import { formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'
import {
  Wallet,
  Pencil,
  Check,
  X,
  ArrowRightLeft,
  CreditCard,
  ChevronRight,
  ArrowDownLeft,
} from 'lucide-react'

export default function MoneyAndSalarySection({
  year,
  month,
  spendingWallet,
  cards,
  monthlyIncomes = [],
  transactions = [],
  onUpdateSpendingBalance,
  onCreateSpendingWallet,
  onSaveMonthlyIncome,
  onQuickAddInflow,
  onQuickTransferToCard,
  onOpenCardsPage,
}) {
  // State sửa Tiền đang có (quỹ chi tiêu)
  const [editingCash, setEditingCash] = useState(false)
  const [cashValue, setCashValue] = useState('')
  const [savingCash, setSavingCash] = useState(false)

  // State sửa Thu nhập cố định của tháng đang chọn
  const [editingIncome, setEditingIncome] = useState(false)
  const [incomeValue, setIncomeValue] = useState('')
  const [incomeNote, setIncomeNote] = useState('')
  const [savingIncome, setSavingIncome] = useState(false)

  // Đóng form sửa nếu đổi sang tháng khác
  useEffect(() => {
    setEditingIncome(false)
  }, [year, month])

  const cardsTotal = cards.reduce((sum, c) => sum + Number(c.current_balance || 0), 0)
  const currentIncomeRow = monthlyIncomes.find((i) => i.year === year && i.month === month)
  const currentIncomeAmount = Number(currentIncomeRow?.amount || 0)

  // Tính riêng tiền lãi tháng này (chỉ để tham khảo, không cộng vào Thu nhập tháng)
  let monthInterest = 0
  transactions.forEach((tx) => {
    const [txYear, txMonth] = tx.transaction_date.split('-').map(Number)
    if (txYear === year && txMonth === month && tx.type === 'income' && tx.sub_type === 'interest') {
      monthInterest += Number(tx.amount)
    }
  })

  const startEditCash = () => {
    const current = Number(spendingWallet?.current_balance || 0)
    setCashValue(current > 0 ? String(current) : '')
    setEditingCash(true)
  }

  const saveEditCash = async () => {
    setSavingCash(true)
    try {
      const numeric = Number(cashValue) || 0
      if (spendingWallet) {
        await onUpdateSpendingBalance(spendingWallet, numeric)
      } else {
        await onCreateSpendingWallet(numeric)
      }
      setEditingCash(false)
    } catch (err) {
      alert('Lỗi cập nhật tiền đang có: ' + err.message)
    } finally {
      setSavingCash(false)
    }
  }

  const startEditIncome = () => {
    setIncomeValue(currentIncomeAmount > 0 ? String(currentIncomeAmount) : '')
    setIncomeNote(currentIncomeRow?.note || '')
    setEditingIncome(true)
  }

  const saveEditIncome = async () => {
    setSavingIncome(true)
    try {
      await onSaveMonthlyIncome({
        year,
        month,
        amount: Number(incomeValue) || 0,
        note: incomeNote,
      })
      setEditingIncome(false)
    } catch (err) {
      alert('Lỗi lưu thu nhập tháng: ' + err.message)
    } finally {
      setSavingIncome(false)
    }
  }

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Tiền chi tiêu & Thu nhập T{month}</h2>
            <p className="text-[11px] text-zinc-400">Tách riêng quỹ tiêu, thu nhập tháng & tiền vào ví</p>
          </div>
        </div>
      </div>

      {/* Thẻ 1: Tiền đang có để chi tiêu */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-600/10 to-zinc-950 border border-emerald-400/25 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-200/90 font-semibold">Tiền đang có để chi tiêu</span>
          {!editingCash && (
            <button
              onClick={startEditCash}
              className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/15 text-white px-2.5 py-1 rounded-xl font-semibold transition"
            >
              <Pencil className="w-3 h-3" /> {spendingWallet ? 'Sửa' : 'Nhập'}
            </button>
          )}
        </div>

        {editingCash ? (
          <div className="space-y-2.5">
            <MoneyInput
              value={cashValue}
              onChange={setCashValue}
              placeholder="Ví dụ: 5.000.000"
              size="md"
              showQuickButtons
              autoFocus
            />
            <div className="flex items-center gap-2">
              <button
                onClick={saveEditCash}
                disabled={savingCash}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 text-xs font-bold rounded-xl transition disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> {savingCash ? 'Đang lưu...' : 'Lưu số tiền'}
              </button>
              <button
                onClick={() => setEditingCash(false)}
                className="px-3.5 py-2 bg-white/10 text-zinc-200 text-xs font-medium rounded-xl"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div>
              <div className="text-2xl font-extrabold text-white tracking-tight tabular-nums">
                {formatVND(spendingWallet?.current_balance || 0)}
              </div>
              <div className="text-[11px] text-emerald-200/60 mt-1">
                Tự trừ khi chi tiêu • Tự cộng khi nhập tiền trả nợ / hoàn tiền
              </div>
            </div>

            {spendingWallet && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={onQuickAddInflow}
                  className="flex items-center justify-center gap-1.5 py-2 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 border border-cyan-400/25 rounded-xl text-[11px] font-semibold transition"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" /> Trả nợ / Tiền lãi
                </button>
                <button
                  onClick={onQuickTransferToCard}
                  className="flex items-center justify-center gap-1.5 py-2 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-400/25 rounded-xl text-[11px] font-semibold transition"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Cất vào thẻ
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Thẻ 2: Thu nhập cố định tháng này (độc lập, dùng để thống kê) */}
      <div className="bg-white/[0.03] border border-sky-400/20 rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs text-sky-300 font-bold">
              Thu nhập tháng {month}/{year}
            </span>
            <p className="text-[10px] text-zinc-500">
              Con số cố định bạn kiếm được trong tháng (không bị cộng gộp tiền trả nợ/lãi)
            </p>
          </div>
          {!editingIncome && (
            <button
              onClick={startEditIncome}
              className="flex items-center gap-1 text-[11px] bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-2.5 py-1 rounded-xl font-semibold shrink-0 transition"
            >
              <Pencil className="w-3 h-3" /> {currentIncomeAmount > 0 ? 'Sửa' : 'Nhập'}
            </button>
          )}
        </div>

        {editingIncome ? (
          <div className="space-y-2.5">
            <MoneyInput
              value={incomeValue}
              onChange={setIncomeValue}
              placeholder="Ví dụ: 12.000.000"
              size="md"
              showQuickButtons
              autoFocus
            />
            <input
              type="text"
              value={incomeNote}
              onChange={(e) => setIncomeNote(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              placeholder="Ghi chú nguồn thu (VD: Lương + thưởng + làm thêm...)"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={saveEditIncome}
                disabled={savingIncome}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-bold rounded-xl transition disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> {savingIncome ? 'Đang lưu...' : 'Lưu thu nhập T' + month}
              </button>
              <button
                onClick={() => setEditingIncome(false)}
                className="px-3.5 py-2 bg-white/10 text-zinc-200 text-xs font-medium rounded-xl"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-xl font-extrabold text-sky-400 tabular-nums">
                {formatVND(currentIncomeAmount)}
              </div>
              {currentIncomeRow?.note && (
                <div className="text-[11px] text-zinc-400 mt-0.5">{currentIncomeRow.note}</div>
              )}
            </div>
            {monthInterest > 0 && (
              <span className="text-[10px] px-2 py-1 rounded-lg bg-amber-500/15 text-amber-300 font-semibold tabular-nums shrink-0">
                Lãi T{month}: +{formatVND(monthInterest)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Lối tắt sang trang Thẻ ngân hàng & Ví */}
      <button
        onClick={onOpenCardsPage}
        className="w-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] rounded-2xl px-3.5 py-3 flex items-center justify-between transition active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 text-left">
          <CreditCard className="w-4 h-4 text-indigo-400" />
          <div>
            <div className="text-xs font-semibold text-white">Thẻ ngân hàng & Ví ({cards.length})</div>
            <div className="text-[10px] text-zinc-500">ACB, MB, VCB, Sacombank, Cake, MoMo, Túi Thần Tài...</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs font-extrabold text-indigo-300 tabular-nums">
            {formatVND(cardsTotal)}
          </span>
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </div>
      </button>
    </section>
  )
}