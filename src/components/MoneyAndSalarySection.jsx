import { useState } from 'react'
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
  Lock,
} from 'lucide-react'

export default function MoneyAndSalarySection({
  spendingWallet,
  cards = [],
  isUnlocked,
  onRequestUnlock,
  onUpdateSpendingBalance,
  onCreateSpendingWallet,
  onQuickAddInflow,
  onQuickTransferToCard,
  onOpenCardsPage,
}) {
  const [editingCash, setEditingCash] = useState(false)
  const [cashValue, setCashValue] = useState('')
  const [savingCash, setSavingCash] = useState(false)

  const cardsTotal = cards.reduce((sum, c) => sum + Number(c.current_balance || 0), 0)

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
      alert('Lỗi cập nhật tiền mặt: ' + err.message)
    } finally {
      setSavingCash(false)
    }
  }

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <Wallet className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white leading-tight">Tiền mặt</h2>
          <p className="text-[11px] text-zinc-400">Tiền mặt luôn hiện • Thẻ, thu nhập & tài sản tự ẩn</p>
        </div>
      </div>

      {/* Thẻ Tiền mặt (LUÔN HIỂN THỊ) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-600/10 to-zinc-950 border border-emerald-400/25 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-emerald-200/90 font-semibold">Tiền mặt</span>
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
              placeholder="Ví dụ: 500.000"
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

      {/* Lối tắt sang trang Thẻ ngân hàng & Ví (ẨN TỔNG TIỀN KHI KHÓA) */}
      <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl px-3.5 py-3 flex items-center justify-between gap-2">
        <button
          onClick={onOpenCardsPage}
          className="flex items-center gap-2.5 text-left flex-1 min-w-0"
        >
          <CreditCard className="w-4 h-4 text-indigo-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white">Thẻ ngân hàng & Ví ({cards.length})</div>
            <div className="text-[10px] text-zinc-500 truncate">ACB, MB, VCB, Sacombank, Cake, MoMo...</div>
          </div>
        </button>

        {isUnlocked ? (
          <button
            onClick={onOpenCardsPage}
            className="flex items-center gap-1 shrink-0"
          >
            <span className="text-xs font-extrabold text-indigo-300 tabular-nums">
              {formatVND(cardsTotal)}
            </span>
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          </button>
        ) : (
          <button
            onClick={onRequestUnlock}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-zinc-300 text-xs font-semibold shrink-0 transition"
            title="Nhập PIN 4 số để xem số dư thẻ"
          >
            <Lock className="w-3 h-3 text-amber-400" />
            <span className="tracking-widest">••••••</span>
          </button>
        )}
      </div>
    </section>
  )
}