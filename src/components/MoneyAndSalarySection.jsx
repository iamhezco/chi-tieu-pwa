import { useState } from 'react'
import { formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'
import { Wallet, Pencil, Check, X, Plus, ArrowRightLeft, CreditCard, ChevronRight } from 'lucide-react'

export default function MoneyAndSalarySection({
  year,
  month,
  spendingWallet,
  cards,
  transactions,
  onUpdateSpendingBalance,
  onCreateSpendingWallet,
  onQuickAddSalary,
  onQuickTransferToCard,
  onOpenCardsPage,
}) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const [saving, setSaving] = useState(false)

  const cardsTotal = cards.reduce((sum, c) => sum + Number(c.current_balance || 0), 0)

  let monthlyIncome = 0
  let monthlySalary = 0

  transactions.forEach((tx) => {
    const [txYear, txMonth] = tx.transaction_date.split('-').map(Number)
    if (txYear === year && txMonth === month && tx.type === 'income') {
      const amt = Number(tx.amount)
      monthlyIncome += amt
      if (tx.categories?.name?.toLowerCase().includes('lương')) {
        monthlySalary += amt
      }
    }
  })

  const startEdit = () => {
    const current = Number(spendingWallet?.current_balance || 0)
    setEditValue(current > 0 ? String(current) : '')
    setEditing(true)
  }

  const saveEdit = async () => {
    setSaving(true)
    try {
      const numeric = Number(editValue) || 0
      if (spendingWallet) {
        await onUpdateSpendingBalance(spendingWallet, numeric)
      } else {
        await onCreateSpendingWallet(numeric)
      }
      setEditing(false)
    } catch (err) {
      alert('Lỗi cập nhật tiền đang có: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Tiền chi tiêu & Lương T{month}</h2>
            <p className="text-[11px] text-zinc-400">Quỹ tiêu hàng tháng tách riêng thẻ để dành</p>
          </div>
        </div>
        {spendingWallet && (
          <button
            onClick={onQuickTransferToCard}
            className="flex items-center gap-1 text-[11px] bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-2.5 py-1.5 rounded-xl font-semibold transition"
          >
            <ArrowRightLeft className="w-3 h-3" /> Cất vào thẻ
          </button>
        )}
      </div>

      {/* Thẻ chính: Tiền đang có (gradient emerald mượt mắt) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-600/10 to-zinc-950 border border-emerald-400/25 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-200/90 font-semibold">
            Tiền đang có để chi tiêu
          </span>
          {!editing && (
            <button
              onClick={startEdit}
              className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/15 text-white px-2.5 py-1 rounded-xl font-semibold transition"
            >
              <Pencil className="w-3 h-3" /> {spendingWallet ? 'Sửa' : 'Nhập'}
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-2.5">
            <MoneyInput
              value={editValue}
              onChange={setEditValue}
              placeholder="Ví dụ: 5.000.000"
              size="md"
              showQuickButtons
              autoFocus
            />
            <div className="flex items-center gap-2">
              <button
                onClick={saveEdit}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 text-xs font-bold rounded-xl transition disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> {saving ? 'Đang lưu...' : 'Lưu số tiền'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-3.5 py-2 bg-white/10 text-zinc-200 text-xs font-medium rounded-xl"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-2xl font-extrabold text-white tracking-tight tabular-nums">
              {formatVND(spendingWallet?.current_balance || 0)}
            </div>
            <div className="text-[11px] text-emerald-200/60 mt-1">
              Tự động trừ mỗi lần bạn nhập chi tiêu mới
            </div>
          </div>
        )}
      </div>

      {/* Hàng 2: Lương tháng + Lối tắt Thẻ ngân hàng */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-400 font-semibold">Lương / Thu T{month}</span>
            <button
              onClick={onQuickAddSalary}
              className="text-[11px] text-sky-400 hover:text-sky-300 flex items-center gap-0.5 font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Nhập
            </button>
          </div>
          <div className="text-lg font-extrabold text-sky-400 mt-1.5 tabular-nums">
            {formatVND(monthlyIncome)}
          </div>
          <div className="text-[10px] text-zinc-500 mt-0.5">
            {monthlySalary > 0 && monthlySalary !== monthlyIncome
              ? `Riêng lương: ${formatVND(monthlySalary)}`
              : 'Lương, thưởng & thu nhập tháng'}
          </div>
        </div>

        <button
          onClick={onOpenCardsPage}
          className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] rounded-2xl p-3.5 text-left flex flex-col justify-between transition active:scale-[0.99]"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] text-zinc-400 font-semibold flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-400" /> Thẻ & Ví ({cards.length})
            </span>
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="text-lg font-extrabold text-indigo-300 mt-1.5 tabular-nums">
            {formatVND(cardsTotal)}
          </div>
          <div className="text-[10px] text-zinc-500 mt-0.5 truncate w-full">
            ACB, MB, VCB, MoMo, Cake...
          </div>
        </button>
      </div>
    </section>
  )
}