import { useState } from 'react'
import { formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'
import {
  CreditCard,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ArrowRightLeft,
  Lock,
} from 'lucide-react'

const WALLET_TYPE_LABELS = {
  bank: 'Ngân hàng',
  ewallet: 'Ví điện tử',
  savings: 'Tích lũy / Lãi',
  cash: 'Tiền mặt',
}

export default function BankCardsPage({
  cards = [],
  spendingBalance = 0,
  isUnlocked,
  onRequestUnlock,
  onUpdateCard,
  onCreateCard,
  onDeleteCard,
  onQuickTransferToCard,
}) {
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState('bank')
  const [editNote, setEditNote] = useState('')
  const [editBalance, setEditBalance] = useState('')
  const [saving, setSaving] = useState(false)

  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('bank')
  const [newNote, setNewNote] = useState('')
  const [newBalance, setNewBalance] = useState('')

  const cardsTotal = cards.reduce((sum, c) => sum + Number(c.current_balance || 0), 0)

  const startEdit = (card) => {
    if (!isUnlocked) {
      onRequestUnlock()
      return
    }
    setEditingId(card.id)
    setEditName(card.name || '')
    setEditType(card.wallet_type || 'bank')
    setEditNote(card.note || '')
    setEditBalance(String(Math.round(Number(card.current_balance || 0))))
  }

  const handleSaveEdit = async (card) => {
    if (!editName.trim()) {
      alert('Tên thẻ không được để trống!')
      return
    }
    setSaving(true)
    try {
      await onUpdateCard(card, {
        name: editName,
        wallet_type: editType,
        note: editNote,
        targetBalance: Number(editBalance) || 0,
      })
      setEditingId(null)
    } catch (err) {
      alert('Lỗi cập nhật thẻ: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSaving(true)
    try {
      await onCreateCard({
        name: newName,
        wallet_type: newType,
        role: 'card',
        initial_balance: Number(newBalance) || 0,
        note: newNote,
      })
      setAdding(false)
      setNewName('')
      setNewNote('')
      setNewBalance('')
    } catch (err) {
      alert('Lỗi thêm thẻ: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Tổng quan tiền mặt & tổng tiền trong thẻ */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-500/20 to-zinc-900 border border-emerald-400/25 p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-200/90 font-semibold">
            <Wallet className="w-3.5 h-3.5" /> Tiền mặt
          </div>
          <div className="text-lg font-extrabold text-white mt-2 tabular-nums">
            {formatVND(spendingBalance)}
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-indigo-500/20 to-zinc-900 border border-indigo-400/25 p-4 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-[11px] text-indigo-200/90 font-semibold">
            <CreditCard className="w-3.5 h-3.5" /> Tổng trong thẻ ({cards.length})
          </div>
          {isUnlocked ? (
            <div className="text-lg font-extrabold text-indigo-200 mt-2 tabular-nums">
              {formatVND(cardsTotal)}
            </div>
          ) : (
            <button
              onClick={onRequestUnlock}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 px-2.5 py-1.5 rounded-xl w-fit transition"
            >
              <Lock className="w-3.5 h-3.5" /> Mở PIN xem
            </button>
          )}
        </div>
      </div>

      {/* Thanh tiêu đề danh sách thẻ */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-sm font-bold text-white">Danh sách thẻ & ví</h2>
          <p className="text-[11px] text-zinc-400">
            {isUnlocked ? 'Bấm cây bút để cập nhật số dư thực tế' : 'Đang ẩn số dư • Mở PIN để xem hoặc sửa'}
          </p>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="flex items-center gap-1 text-xs bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-3 py-1.5 rounded-xl font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Thêm thẻ
        </button>
      </div>

      {/* Form thêm thẻ mới */}
      {adding && (
        <form
          onSubmit={handleCreate}
          className="bg-zinc-900/90 border border-sky-400/30 rounded-3xl p-4 space-y-3"
        >
          <div className="text-xs font-bold text-sky-300">Thêm thẻ ngân hàng / ví mới</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên thẻ (VD: Techcombank)"
              className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            />
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="bank">Ngân hàng</option>
              <option value="ewallet">Ví điện tử</option>
              <option value="savings">Tích lũy / Lãi</option>
            </select>
          </div>
          <MoneyInput
            value={newBalance}
            onChange={setNewBalance}
            placeholder="Số dư ban đầu (có thể để 0)"
            size="md"
          />
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Ghi chú (VD: Thẻ nhận lương, để dành...)"
            className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2 rounded-xl bg-sky-400 hover:bg-sky-300 text-zinc-950 text-xs font-bold transition"
            >
              {saving ? 'Đang lưu...' : 'Lưu thẻ mới'}
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-zinc-300 text-xs font-medium"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {/* Danh sách từng thẻ */}
      <div className="space-y-2.5">
        {cards.map((card) => {
          const isEditing = editingId === card.id && isUnlocked

          return (
            <div
              key={card.id}
              className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3"
            >
              {isEditing ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-semibold"
                    />
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                      className="bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      <option value="bank">Ngân hàng</option>
                      <option value="ewallet">Ví điện tử</option>
                      <option value="savings">Tích lũy / Lãi</option>
                    </select>
                  </div>
                  <MoneyInput
                    value={editBalance}
                    onChange={setEditBalance}
                    placeholder="Số dư hiện tại"
                    size="md"
                    showQuickButtons
                  />
                  <input
                    type="text"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="Ghi chú thẻ..."
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveEdit(card)}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-400 text-zinc-950 text-xs font-bold rounded-xl"
                    >
                      <Check className="w-3.5 h-3.5" /> {saving ? 'Đang lưu...' : 'Cập nhật'}
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3.5 py-2 bg-white/10 text-zinc-300 text-xs rounded-xl"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-white truncate">
                          {card.name}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-lg bg-white/[0.06] text-zinc-400 shrink-0">
                          {WALLET_TYPE_LABELS[card.wallet_type] || 'Thẻ'}
                        </span>
                      </div>
                      {card.note && (
                        <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{card.note}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => startEdit(card)}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition"
                        title={isUnlocked ? 'Sửa thẻ' : 'Nhập PIN để sửa số dư'}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (!isUnlocked) {
                            onRequestUnlock()
                            return
                          }
                          if (confirm(`Xóa thẻ "${card.name}"?`)) onDeleteCard(card.id)
                        }}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 text-zinc-500 hover:text-rose-400 transition"
                        title="Xóa thẻ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
                    {isUnlocked ? (
                      <div className="text-base font-extrabold text-indigo-300 tabular-nums">
                        {formatVND(card.current_balance || 0)}
                      </div>
                    ) : (
                      <button
                        onClick={onRequestUnlock}
                        className="flex items-center gap-1.5 text-sm font-bold text-zinc-500 hover:text-amber-300 tracking-widest transition"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-400/80" />
                        <span>••••••••</span>
                      </button>
                    )}

                    <button
                      onClick={() => onQuickTransferToCard(card.id)}
                      className="flex items-center gap-1 text-[11px] font-semibold bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-2.5 py-1.5 rounded-xl transition"
                    >
                      <ArrowRightLeft className="w-3 h-3" /> Nạp / Chuyển vào
                    </button>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}