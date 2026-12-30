import { useState, useEffect } from 'react'
import { formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'
import { Banknote, Plus, Pencil, Trash2, Check, X, Lock } from 'lucide-react'

const QUICK_TITLES = ['Lương lần 1', 'Lương lần 2', 'Thưởng', 'Làm thêm']

const formatShortDate = (dateStr) => {
  if (!dateStr) return null
  const [, m, d] = dateStr.split('-')
  return `${d}/${m}`
}

export default function IncomeSection({
  year,
  month,
  monthlyIncomes = [],
  transactions = [],
  isUnlocked,
  onRequestUnlock,
  onAddIncome,
  onUpdateIncome,
  onDeleteIncome,
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [receivedDate, setReceivedDate] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setFormOpen(false)
    setEditingId(null)
  }, [year, month, isUnlocked])

  const monthIncomes = monthlyIncomes.filter((i) => i.year === year && i.month === month)
  const monthTotalIncome = monthIncomes.reduce((sum, i) => sum + Number(i.amount || 0), 0)
  const yearTotalIncome = monthlyIncomes.reduce((sum, i) => sum + Number(i.amount || 0), 0)

  let monthInterest = 0
  transactions.forEach((tx) => {
    const [txYear, txMonth] = tx.transaction_date.split('-').map(Number)
    if (txYear === year && txMonth === month && tx.type === 'income' && tx.sub_type === 'interest') {
      monthInterest += Number(tx.amount)
    }
  })

  const resetForm = () => {
    setFormOpen(false)
    setEditingId(null)
    setTitle('')
    setAmount('')
    setReceivedDate('')
    setNote('')
  }

  const openAddForm = () => {
    setEditingId(null)
    setTitle('')
    setAmount('')
    setReceivedDate('')
    setNote('')
    setFormOpen(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setTitle(item.title || 'Thu nhập')
    setAmount(String(Math.round(Number(item.amount || 0))))
    setReceivedDate(item.received_date || '')
    setNote(item.note || '')
    setFormOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      alert('Vui lòng nhập tên đợt thu nhập (VD: Lương lần 1)!')
      return
    }
    if (!(Number(amount) > 0)) {
      alert('Vui lòng nhập số tiền lớn hơn 0!')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title,
        amount: Number(amount),
        received_date: receivedDate || null,
        note,
      }
      if (editingId) {
        await onUpdateIncome(editingId, payload)
      } else {
        await onAddIncome({ year, month, ...payload })
      }
      resetForm()
    } catch (err) {
      alert('Lỗi lưu thu nhập: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/20 flex items-center justify-center text-sky-400">
            <Banknote className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">
              Thu nhập tháng {month}/{year}
            </h2>
            <p className="text-[11px] text-zinc-400">
              {isUnlocked
                ? 'Cộng dồn nhiều đợt (Lương lần 1, lần 2, thưởng...)'
                : 'Đang ẩn ở chế độ riêng tư'}
            </p>
          </div>
        </div>

        {isUnlocked && !formOpen && (
          <button
            onClick={openAddForm}
            className="flex items-center gap-1 text-xs bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-2.5 py-1.5 rounded-xl font-semibold transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm đợt
          </button>
        )}
      </div>

      {!isUnlocked ? (
        <div className="rounded-2xl bg-white/[0.025] border border-dashed border-white/10 p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-bold text-zinc-200">
              Thu nhập & Tổng thu đang được ẩn
            </div>
            <div className="text-[11px] text-zinc-500">
              Nhập mã PIN 4 số khi cần xem chi tiết hoặc thêm đợt thu nhập mới
            </div>
          </div>
          <button
            onClick={onRequestUnlock}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-bold transition"
          >
            <Lock className="w-3.5 h-3.5" /> Nhập PIN 4 số để xem
          </button>
        </div>
      ) : (
        <>
          {/* Tổng thu tháng & tổng thu năm */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-gradient-to-br from-sky-500/15 to-indigo-500/10 border border-sky-400/25 rounded-2xl p-3">
              <div className="text-[11px] text-sky-200/80">Tổng thu T{month}/{year}</div>
              <div className="text-sm font-extrabold text-white mt-1 tabular-nums">
                {formatVND(monthTotalIncome)}
              </div>
            </div>
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3">
              <div className="text-[11px] text-zinc-400">Tổng thu năm {year}</div>
              <div className="text-sm font-extrabold text-sky-300 mt-1 tabular-nums">
                {formatVND(yearTotalIncome)}
              </div>
            </div>
          </div>

          {monthInterest > 0 && (
            <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-400/20 rounded-xl px-3 py-2 flex items-center justify-between">
              <span>Tiền lãi T{month} (tách riêng, không cộng vào tổng thu)</span>
              <span className="font-bold tabular-nums">+{formatVND(monthInterest)}</span>
            </div>
          )}

          {/* Form thêm / sửa từng đợt thu nhập */}
          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="bg-zinc-950/70 border border-sky-400/30 rounded-2xl p-3.5 space-y-3"
            >
              <div className="text-xs font-bold text-sky-300">
                {editingId ? 'Sửa đợt thu nhập' : `Thêm đợt thu nhập tháng ${month}/${year}`}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_TITLES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTitle(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${
                      title === preset
                        ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                        : 'bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                placeholder="Tên đợt thu (VD: Lương lần 1, Lương lần 2...)"
                autoFocus
              />

              <MoneyInput
                value={amount}
                onChange={setAmount}
                placeholder="Số tiền"
                size="md"
                showQuickButtons
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={receivedDate}
                  onChange={(e) => setReceivedDate(e.target.value)}
                  className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  title="Ngày nhận (tùy chọn)"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                  placeholder="Ghi chú (tùy chọn)"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-bold rounded-xl transition disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  {saving ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : 'Lưu đợt thu này'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-2 bg-white/10 text-zinc-300 text-xs font-medium rounded-xl"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          {/* Danh sách các đợt thu trong tháng */}
          {monthIncomes.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4 bg-white/[0.02] rounded-2xl border border-dashed border-white/[0.06]">
              Chưa có khoản thu nhập nào trong tháng {month}. Bấm &quot;+ Thêm đợt&quot; để nhập (VD: Lương lần 1, Lương lần 2...).
            </p>
          ) : (
            <div className="space-y-2">
              {monthIncomes.map((item) => {
                const shortDate = formatShortDate(item.received_date)
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-white/[0.035] border border-white/[0.06] rounded-2xl px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white truncate">
                          {item.title || 'Thu nhập'}
                        </span>
                        {shortDate && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-sky-500/15 text-sky-300 shrink-0 tabular-nums">
                            {shortDate}
                          </span>
                        )}
                      </div>
                      {item.note && (
                        <div className="text-[11px] text-zinc-400 mt-0.5 truncate">{item.note}</div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-extrabold text-sky-400 tabular-nums">
                        +{formatVND(item.amount)}
                      </span>
                      <button
                        onClick={() => openEditForm(item)}
                        className="p-1.5 text-zinc-500 hover:text-white rounded-lg hover:bg-white/10 transition"
                        title="Sửa đợt thu"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Xóa "${item.title || 'khoản thu nhập này'}"?`)) {
                            onDeleteIncome(item.id)
                          }
                        }}
                        className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition"
                        title="Xóa đợt thu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </section>
  )
}