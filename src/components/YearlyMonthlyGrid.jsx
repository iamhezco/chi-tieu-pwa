import { useState } from 'react'
import { formatCompact, formatVND } from '../utils/format'
import { BarChart3 } from 'lucide-react'

export default function YearlyMonthlyGrid({
  year,
  selectedMonth,
  onSelectMonth,
  transactions,
  monthlyIncomes = [],
}) {
  const [mode, setMode] = useState('expense') // 'expense' | 'income'

  const expenseByMonth = Array(12).fill(0)
  const incomeByMonth = Array(12).fill(0)
  let yearTotalExpense = 0
  let yearTotalIncome = 0
  let yearTotalInterest = 0

  transactions.forEach((tx) => {
    const [txYear, txMonth] = tx.transaction_date.split('-').map(Number)
    if (txYear !== year) return
    if (tx.type === 'expense') {
      expenseByMonth[txMonth - 1] += Number(tx.amount)
      yearTotalExpense += Number(tx.amount)
    } else if (tx.type === 'income' && tx.sub_type === 'interest') {
      yearTotalInterest += Number(tx.amount)
    }
  })

  monthlyIncomes.forEach((item) => {
    if (item.year === year && item.month >= 1 && item.month <= 12) {
      const amt = Number(item.amount || 0)
      incomeByMonth[item.month - 1] = amt
      yearTotalIncome += amt
    }
  })

  const values = mode === 'expense' ? expenseByMonth : incomeByMonth
  const maxVal = Math.max(...values, 1)
  const netBalance = yearTotalIncome - yearTotalExpense

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 shadow-xl shadow-black/30 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl border flex items-center justify-center ${
              mode === 'expense'
                ? 'bg-amber-500/15 border-amber-500/20 text-amber-400'
                : 'bg-sky-500/15 border-sky-500/20 text-sky-400'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">
              {mode === 'expense' ? `Chi tiêu năm ${year}` : `Thu nhập năm ${year}`}
            </h2>
            <p className="text-[11px] text-zinc-400">
              {mode === 'expense'
                ? 'Bấm vào tháng để xem lịch ngày'
                : 'Thu nhập cố định kiếm được từng tháng'}
            </p>
          </div>
        </div>

        {/* Chuyển đổi thống kê Chi tiêu / Thu nhập */}
        <div className="flex items-center bg-zinc-950 border border-white/[0.07] p-1 rounded-xl shrink-0">
          <button
            onClick={() => setMode('expense')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
              mode === 'expense' ? 'bg-amber-400 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Chi tiêu
          </button>
          <button
            onClick={() => setMode('income')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
              mode === 'income' ? 'bg-sky-400 text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Thu nhập
          </button>
        </div>
      </div>

      {/* Lưới 12 tháng */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {values.map((amount, idx) => {
          const m = idx + 1
          const isSelected = m === selectedMonth
          const pct = amount > 0 ? Math.max(12, Math.round((amount / maxVal) * 100)) : 0

          return (
            <button
              key={m}
              onClick={() => onSelectMonth(m)}
              className={`rounded-2xl border p-2.5 text-left transition duration-150 active:scale-95 ${
                isSelected
                  ? mode === 'expense'
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-400/50 shadow-md shadow-emerald-950/50'
                    : 'bg-gradient-to-br from-sky-500/20 to-indigo-500/10 border-sky-400/50 shadow-md shadow-sky-950/50'
                  : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-[11px] font-semibold ${
                    isSelected
                      ? mode === 'expense'
                        ? 'text-emerald-300'
                        : 'text-sky-300'
                      : 'text-zinc-400'
                  }`}
                >
                  Tháng {m}
                </span>
                {isSelected && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      mode === 'expense' ? 'bg-emerald-400' : 'bg-sky-400'
                    }`}
                  />
                )}
              </div>
              <div
                className={`text-xs font-bold mt-1.5 tabular-nums ${
                  amount > 0 ? 'text-white' : 'text-zinc-600'
                }`}
              >
                {amount > 0 ? formatCompact(amount) : '0đ'}
              </div>
              <div className="h-1 w-full bg-white/[0.06] rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    mode === 'expense'
                      ? isSelected
                        ? 'bg-emerald-400'
                        : 'bg-amber-400/70'
                      : isSelected
                      ? 'bg-sky-400'
                      : 'bg-sky-400/65'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>

      {/* Tổng kết năm */}
      <div className="grid grid-cols-3 gap-2 pt-1">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-2.5 py-2">
          <div className="text-[10px] text-zinc-400">Tổng thu {year}</div>
          <div className="text-xs font-extrabold text-sky-400 mt-0.5 tabular-nums truncate">
            {formatVND(yearTotalIncome)}
          </div>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-2.5 py-2">
          <div className="text-[10px] text-zinc-400">Tổng chi {year}</div>
          <div className="text-xs font-extrabold text-amber-400 mt-0.5 tabular-nums truncate">
            {formatVND(yearTotalExpense)}
          </div>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-2.5 py-2">
          <div className="text-[10px] text-zinc-400">Thu - Chi</div>
          <div
            className={`text-xs font-extrabold mt-0.5 tabular-nums truncate ${
              netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {netBalance >= 0 ? '+' : ''}
            {formatVND(netBalance)}
          </div>
        </div>
      </div>

      {yearTotalInterest > 0 && (
        <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-400/20 rounded-xl px-3 py-2 flex items-center justify-between">
          <span>Tiền lãi phát sinh năm {year} (tách riêng)</span>
          <span className="font-bold tabular-nums">+{formatVND(yearTotalInterest)}</span>
        </div>
      )}
    </section>
  )
}