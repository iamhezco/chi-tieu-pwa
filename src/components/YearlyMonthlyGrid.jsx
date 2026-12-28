import { formatCompact, formatVND } from '../utils/format'
import { BarChart3 } from 'lucide-react'

export default function YearlyMonthlyGrid({ year, selectedMonth, onSelectMonth, transactions }) {
  const expenseByMonth = Array(12).fill(0)
  let yearTotalExpense = 0

  transactions.forEach((tx) => {
    const [txYear, txMonth] = tx.transaction_date.split('-').map(Number)
    if (txYear === year && tx.type === 'expense') {
      expenseByMonth[txMonth - 1] += Number(tx.amount)
      yearTotalExpense += Number(tx.amount)
    }
  })

  const maxExpense = Math.max(...expenseByMonth, 1)

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Chi tiêu năm {year}</h2>
            <p className="text-[11px] text-zinc-400">Bấm vào tháng để xem lịch ngày</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Cả năm</div>
          <div className="text-sm font-extrabold text-amber-400 tabular-nums">
            -{formatVND(yearTotalExpense)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {expenseByMonth.map((amount, idx) => {
          const m = idx + 1
          const isSelected = m === selectedMonth
          const pct = amount > 0 ? Math.max(12, Math.round((amount / maxExpense) * 100)) : 0

          return (
            <button
              key={m}
              onClick={() => onSelectMonth(m)}
              className={`rounded-2xl border p-2.5 text-left transition duration-150 active:scale-95 ${
                isSelected
                  ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-400/50 shadow-md shadow-emerald-950/50'
                  : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-semibold ${isSelected ? 'text-emerald-300' : 'text-zinc-400'}`}>
                  Tháng {m}
                </span>
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </div>
              <div
                className={`text-xs font-bold mt-1.5 tabular-nums ${
                  amount > 0 ? 'text-white' : 'text-zinc-600'
                }`}
              >
                {amount > 0 ? formatCompact(amount) : '0đ'}
              </div>
              {/* Thanh mức độ chi tiêu */}
              <div className="h-1 w-full bg-white/[0.06] rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isSelected ? 'bg-emerald-400' : 'bg-amber-400/70'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}