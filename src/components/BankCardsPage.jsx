import { useState } from 'react'
import { formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'
import { CreditCard, Pencil, Check, X, Plus, Trash2, ArrowDownToLine } from 'lucide-react'

function getCardTheme(name) {
  const n = name.toLowerCase()
  if (n.includes('acb')) {
    return {
      card: 'from-blue-600/25 via-blue-950/40 to-zinc-900/90 border-blue-400/25',
      badge: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
    }
  }
  if (n.includes('mb')) {
    return {
      card: 'from-indigo-600/25 via-indigo-950/40 to-zinc-900/90 border-indigo-400/25',
      badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
    }
  }
  if (n.includes('túi thần tài') || n.includes('tui than tai')) {
    return {
      card: 'from-amber-500/25 via-orange-950/35 to-zinc-900/90 border-amber-400/30',
      badge: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    }
  }
  if (n.includes('momo')) {
    return {
      card: 'from-pink-600/25 via-fuchsia-950/40 to-zinc-900/90 border-pink-400/25',
      badge: 'bg-pink-500/20 text-pink-300 border-pink-400/30',
    }
  }
  if (n.includes('vcb') || n.includes('vietcombank')) {
    return {
      card: 'from-emerald-600/25 via-teal-950/40 to-zinc-900/90 border-emerald-400/25',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    }
  }
  if (n.includes('sacombank')) {
    return {
      card: 'from-sky-600/25 via-sky-950/40 to-zinc-900/90 border-sky-400/25',
      badge: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
    }
  }
  if (n.includes('zalopay')) {
    return {
      card: 'from-cyan-500/25 via-cyan-950/40 to-zinc-900/90 border-cyan-400/25',
      badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/30',
    }
  }
  if (n.includes('cake')) {
    return {
      card: 'from-rose-500/25 via-rose-950/40 to-zinc-900/90 border-rose-400/25',
      badge: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
    }
  }
  return {
    card: 'from-zinc-800/70 via-zinc-900/90 to-zinc-900 border-white/10',
    badge: 'bg-white/10 text-zinc-200 border-white/15',
  }
}

export default function BankCardsPage({
  cards,
  spendingBalance,
  onUpdateCard,
  onCreateCard,
  onDeleteCard,
  onQuickTransferToCard,
}) {
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editBalance, setEditBalance] = useState('')
  const [editNote, setEditNote] = useState('')
  const [saving, setSaving] = useState(false)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('bank')
  const [newBalance, setNewBalance] = useState('')
  const [newNote, setNewNote] = useState('')

  const totalCards = cards.reduce((sum, c) => sum + Number(c.current_balance || 0), 0)

  const startEdit = (card) => {
    setEditingId(card.id)
    setEditName(card.name)
    const bal = Number(card.current_balance || 0)
    setEditBalance(bal > 0 ? String(bal) : '')
    setEditNote(card.note || '')
  }

  const saveEdit = async (card) => {
    setSaving(true)
    try {
      await onUpdateCard(card, {
        name: editName || card.name,
        targetBalance: Number(editBalance) || 0,
        note: editNote,
      })
      setEditingId(null)
    } catch (err) {
      alert('Lỗi cập nhật thẻ: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleAddCard = async (e) => {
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
      setNewName('')
      setNewBalance('')
      setNewNote('')
      setShowAddForm(false)
    } catch (err) {
      alert('Lỗi thêm thẻ: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Tổng quan thẻ & ví */}
      <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">Kho thẻ & Ví để dành</h2>
              <p className="text-[11px] text-zinc-400">Ghi rõ số dư & mục đích từng tài khoản</p>
            </div>
          </div>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="flex items-center gap-1 text-xs bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/25 px-2.5 py-1.5 rounded-xl font-semibold transition"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm thẻ
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-gradient-to-br from-sky-500/15 to-zinc-950/80 border border-sky-400/20 rounded-2xl p-3.5">
            <div className="text-[11px] text-zinc-400 font-medium">Tổng trong thẻ & ví</div>
            <div className="text-lg font-extrabold text-sky-300 mt-1 tabular-nums">
              {formatVND(totalCards)}
            </div>
          </div>
          <div className="bg-gradient-to-br from-emerald-500/15 to-zinc-950/80 border border-emerald-400/20 rounded-2xl p-3.5">
            <div className="text-[11px] text-zinc-400 font-medium">Quỹ chi tiêu tháng</div>
            <div className="text-lg font-extrabold text-emerald-300 mt-1 tabular-nums">
              {formatVND(spendingBalance)}
            </div>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddCard}
            className="bg-zinc-950/90 border border-white/10 rounded-2xl p-3.5 space-y-2.5"
          >
            <div className="text-xs font-bold text-white">Thêm thẻ / ví mới</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                placeholder="Tên (VD: Techcombank)"
              />
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="bank">Ngân hàng</option>
                <option value="ewallet">Ví điện tử</option>
              </select>
            </div>
            <MoneyInput
              value={newBalance}
              onChange={setNewBalance}
              placeholder="Số tiền hiện có (VD: 15.000.000)"
              size="sm"
            />
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
              placeholder="Ghi chú mục đích (VD: Quỹ dự phòng, trả tiền nhà...)"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-sky-400 hover:bg-sky-300 text-zinc-950 font-bold py-2 rounded-xl text-xs transition"
              >
                {saving ? 'Đang lưu...' : 'Tạo thẻ'}
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 bg-white/10 text-zinc-300 rounded-xl text-xs font-medium"
              >
                Hủy
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Danh sách từng thẻ ngân hàng phong cách thẻ thật */}
      <div className="space-y-3">
        {cards.map((card) => {
          const isEditing = editingId === card.id
          const theme = getCardTheme(card.name)

          return (
            <div
              key={card.id}
              className={`bg-gradient-to-br ${theme.card} border rounded-3xl p-4 space-y-3 shadow-lg shadow-black/25 transition`}
            >
              {isEditing ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1 font-medium">
                        Tên thẻ / ví
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-zinc-950/90 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1 font-medium">
                        Số tiền hiện có
                      </label>
                      <MoneyInput
                        value={editBalance}
                        onChange={setEditBalance}
                        size="sm"
                        autoFocus
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1 font-medium">
                      Ghi chú (tiền trong thẻ này dùng để làm gì?)
                    </label>
                    <input
                      type="text"
                      value={editNote}
                      onChange={(e) => setEditNote(e.target.value)}
                      className="w-full bg-zinc-950/90 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                      placeholder="VD: Quỹ dự phòng 6 tháng, nhận lương, để dành du lịch..."
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => saveEdit(card)}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-400 hover:bg-emerald-300 text-zinc-950 rounded-xl text-xs font-bold transition"
                    >
                      <Check className="w-3.5 h-3.5" /> Lưu thay đổi
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="px-3.5 py-2 bg-white/10 text-zinc-200 rounded-xl text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Xóa thẻ "${card.name}"?`)) {
                          onDeleteCard(card.id)
                          setEditingId(null)
                        }
                      }}
                      className="p-2 bg-rose-500/15 text-rose-400 border border-rose-500/25 rounded-xl"
                      title="Xóa thẻ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${theme.badge}`}>
                          {card.name}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          {card.wallet_type === 'ewallet' ? 'Ví điện tử' : 'Ngân hàng'}
                        </span>
                      </div>
                      <div className="text-xl font-extrabold text-white tracking-tight tabular-nums">
                        {formatVND(card.current_balance)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onQuickTransferToCard(card.id)}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-[11px] font-semibold transition"
                        title="Chuyển tiền từ Quỹ chi tiêu vào thẻ này"
                      >
                        <ArrowDownToLine className="w-3 h-3" /> Nạp
                      </button>
                      <button
                        onClick={() => startEdit(card)}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-black/30 hover:bg-black/45 border border-white/10 text-zinc-200 rounded-xl text-[11px] font-semibold transition"
                      >
                        <Pencil className="w-3 h-3" /> Sửa
                      </button>
                    </div>
                  </div>

                  <div className="text-xs bg-black/25 border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
                    <span className="text-zinc-400 font-medium">Mục đích: </span>
                    {card.note ? (
                      <span className="text-zinc-100">{card.note}</span>
                    ) : (
                      <span className="text-zinc-500 italic">
                        Chưa ghi chú — bấm "Sửa" để ghi mục đích sử dụng
                      </span>
                    )}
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