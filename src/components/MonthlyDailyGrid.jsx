import { useState } from 'react'
import { formatCompact, formatVND, toDateStr, getTodayStr } from '../utils/format'
import { Trash2, Plus, Calendar } from 'lucide-react'

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

export default function MonthlyDailyGrid({
  year,
  month,
  transactions,
  isUnlocked,
  onDeleteTx,
  onQuickAddDate,
}) {
  const [selectedDay, setSelectedDay] = useState(null)

  const daysInMonth = new Date(year, month, 0).getDate()
  const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7
  const todayStr = getTodayStr()

  const expenseByDay = {}
  let monthTotalExpense = 0

  transactions.forEach((tx) => {
    const [txYear, txMonth, txDay] = tx.transaction_date.split('-').map(Number)
    if (txYear === year && txMonth === month && tx.type === 'expense') {
      expenseByDay[txDay] = (expenseByDay[txDay] || 0) + Number(tx.amount)
      monthTotalExpense += Number(tx.amount)
    }
  })

  const selectedDateStr = selectedDay ? toDateStr(year, month, selectedDay) : null
  const selectedDayTxs = selectedDateStr
    ? transactions.filter((tx) => tx.transaction_date === selectedDateStr)
    : []

  const getCellStyle = (amount) => {
    if (!amount) return 'bg-white/[0.025] border-white/[0.05] text-zinc-400 hover:bg-white/[0.05]'
    if (amount >= 500_000) return 'bg-rose-500/20 border-rose-400/35 text-rose-100'
    if (amount >= 150_000) return 'bg-amber-500/15 border-amber-400/30 text-amber-100'
    return 'bg-emerald-500/12 border-emerald-400/25 text-emerald-100'
  }

  const getTxDisplay = (tx) => {
    if (tx.type === 'income') {
      if (tx.sub_type === 'refund') {
        return {
          title: 'Trả nợ / Hoàn tiền',
          sub: `${tx.wallet_name}${tx.note ? ` • ${tx.note}` : ''}`,
          sign: '+',
          color: 'text-cyan-400',
          dot: 'bg-cyan-400',
          masked: false,
        }
      }
      if (tx.sub_type === 'interest') {
        return {
          title: 'Tiền lãi',
          sub: isUnlocked
            ? `${tx.wallet_name}${tx.note ? ` • ${tx.note}` : ''}`
            : tx.wallet_name,
          sign: '+',
          color: isUnlocked ? 'text-amber-300' : 'text-zinc-500',
          dot: 'bg-amber-400',
          masked: !isUnlocked,
        }
      }
      return {
        title: tx.categories?.name || 'Tiền vào ví',
        sub: isUnlocked
          ? `${tx.wallet_name}${tx.note ? ` • ${tx.note}` : ''}`
          : tx.wallet_name,
        sign: '+',
        color: isUnlocked ? 'text-emerald-400' : 'text-zinc-500',
        dot: 'bg-emerald-400',
        masked: !isUnlocked,
      }
    }
    if (tx.type === 'transfer') {
      return {
        title: 'Chuyển sang thẻ để dành',
        sub: `${tx.wallet_name} → ${tx.to_wallet_name || 'Thẻ'}${tx.note ? ` • ${tx.note}` : ''}`,
        sign: '→ ',
        color: 'text-sky-400',
        dot: 'bg-sky-400',
        masked: false,
      }
    }
    if (tx.type === 'asset_buy') {
      return {
        title: tx.note || 'Mua tài sản',
        sub: tx.wallet_name,
        sign: '-',
        color: 'text-violet-300',
        dot: 'bg-violet-400',
        masked: false,
      }
    }
    return {
      title: tx.categories?.name || 'Chi tiêu',
      sub: `${tx.wallet_name}${tx.note ? ` • ${tx.note}` : ''}`,
      sign: '-',
      color: 'text-rose-400',
      dot: 'bg-rose-400',
      masked: false,
    }
  }

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-rose-500/15 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Chi tiêu tháng {month}</h2>
            <p className="text-[11px] text-zinc-400">Bấm vào từng ngày để xem hoặc ghi thêm</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Tổng chi</div>
          <div className="text-sm font-extrabold text-rose-400 tabular-nums">
            -{formatVND(monthTotalExpense)}
          </div>
        </div>
      </div>

      {/* Thứ trong tuần */}
      <div className="grid grid-cols-7 gap-1.5 mb-2 text-center text-[11px] font-semibold text-zinc-500">
        {WEEKDAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Lưới từng ngày */}
      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
          const amount = expenseByDay[day] || 0
          const dateStr = toDateStr(year, month, day)
          const isToday = dateStr === todayStr
          const isSelected = selectedDay === day

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(isSelected ? null : day)}
              className={`relative h-14 rounded-2xl border p-1.5 flex flex-col items-center justify-between transition duration-150 active:scale-95 ${getCellStyle(
                amount
              )} ${isSelected ? 'ring-2 ring-white/90 bg-white/10' : ''} ${
                isToday ? 'border-sky-400/80' : ''
              }`}
            >
              <span
                className={`text-[11px] font-semibold leading-none ${
                  isToday ? 'text-sky-300 font-bold' : ''
                }`}
              >
                {day}
              </span>
              <span className="text-[10px] font-bold leading-none truncate w-full text-center tabular-nums">
                {amount > 0 ? formatCompact(amount) : <span className="text-zinc-600">—</span>}
              </span>
              {isToday && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-sky-400" />
              )}
            </button>
          )
        })}
      </div>

      {/* Chi tiết giao dịch trong ngày */}
      {selectedDay && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.08] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-200">
              Ngày {selectedDay}/{month}/{year}
            </span>
            <button
              onClick={() => onQuickAddDate(selectedDateStr)}
              className="flex items-center gap-1 text-xs bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/25 px-2.5 py-1 rounded-xl font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm ngày này
            </button>
          </div>

          {selectedDayTxs.length === 0 ? (
            <p className="text-xs text-zinc-500 py-3 text-center bg-white/[0.02] rounded-2xl border border-dashed border-white/[0.06]">
              Chưa phát sinh giao dịch nào trong ngày này.
            </p>
          ) : (
            <div className="space-y-1.5">
              {selectedDayTxs.map((tx) => {
                const display = getTxDisplay(tx)
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between bg-white/[0.04] border border-white/[0.05] rounded-2xl px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${display.dot}`} />
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{display.title}</div>
                        <div className="text-[11px] text-zinc-400 truncate">{display.sub}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`font-bold tabular-nums ${display.color}`}>
                        {display.masked ? '••••••' : `${display.sign}${formatVND(tx.amount)}`}
                      </span>
                      <button
                        onClick={() => onDeleteTx(tx.id)}
                        className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition"
                        title="Xóa giao dịch"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </section>
  )
}