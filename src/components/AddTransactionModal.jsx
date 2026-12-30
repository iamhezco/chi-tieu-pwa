import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { getTodayStr, formatVND } from '../utils/format'
import MoneyInput from './MoneyInput'

const INFLOW_TYPES = [
  { key: 'refund', label: 'Trả nợ / Hoàn tiền', placeholder: 'VD: Minh trả tiền ăn hôm qua...' },
  { key: 'interest', label: 'Tiền lãi', placeholder: 'VD: Lãi ngày Túi Thần Tài, lãi Cake...' },
  { key: 'other', label: 'Tiền vào khác', placeholder: 'VD: Rút tiền mặt bỏ vào ví...' },
]

export default function AddTransactionModal({
  isOpen,
  initialTab = 'expense',
  initialDate = null,
  initialToWalletId = null,
  wallets,
  categories,
  isUnlocked,
  onClose,
  onSubmitTransaction,
  onSubmitTransfer,
  onSubmitAsset,
}) {
  const [tab, setTab] = useState(initialTab)
  const [inflowSubType, setInflowSubType] = useState('refund')
  const [amount, setAmount] = useState('')
  const [walletId, setWalletId] = useState('')
  const [toWalletId, setToWalletId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [date, setDate] = useState(getTodayStr())
  const [note, setNote] = useState('')

  const [assetName, setAssetName] = useState('')
  const [assetType, setAssetType] = useState('investment')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('đơn vị')
  const [price, setPrice] = useState('')
  const [buyWithWallet, setBuyWithWallet] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setTab(initialTab)
    setInflowSubType('refund')
    setDate(initialDate || getTodayStr())
    setAmount('')
    setNote('')
    setAssetName('')
    setQuantity('1')
    setPrice('')
    setBuyWithWallet(true)

    const spending = wallets.find((w) => w.role === 'spending') || wallets[0]
    const defaultFrom = spending?.id || ''
    setWalletId(defaultFrom)

    if (initialToWalletId) {
      setToWalletId(initialToWalletId)
    } else {
      const firstCard =
        wallets.find((w) => w.role === 'card' && w.id !== defaultFrom) ||
        wallets.find((w) => w.id !== defaultFrom)
      setToWalletId(firstCard?.id || '')
    }
  }, [isOpen, initialTab, initialDate, initialToWalletId, wallets])

  useEffect(() => {
    if (tab === 'expense') {
      const filtered = categories.filter((c) => c.type === 'expense')
      setCategoryId(filtered[0]?.id || '')
    }
  }, [tab, categories])

  // Tự gợi ý ví phù hợp khi chọn Trả nợ (Tiền mặt) vs Tiền lãi (Túi Thần Tài / Cake / Thẻ)
  const handleSelectInflowType = (key) => {
    setInflowSubType(key)
    if (key === 'interest') {
      const interestWallet =
        wallets.find((w) => w.name.toLowerCase().includes('túi thần tài')) ||
        wallets.find((w) => w.name.toLowerCase().includes('cake')) ||
        wallets.find((w) => w.role === 'card')
      if (interestWallet) setWalletId(interestWallet.id)
    } else {
      const spending = wallets.find((w) => w.role === 'spending')
      if (spending) setWalletId(spending.id)
    }
  }

  // Chỉ hiện số dư cho Tiền mặt (hoặc khi đã mở khóa PIN)
  const formatWalletOption = (w) => {
    const displayName =
      w.role === 'spending' &&
      (w.name === 'Tiền chi tiêu' || w.name === 'Tiền mặt trong người')
        ? 'Tiền mặt'
        : w.name
    if (w.role === 'spending' || isUnlocked) {
      return `${displayName} (${formatVND(w.current_balance)})`
    }
    return displayName
  }

  if (!isOpen) return null

  const expenseCategories = categories.filter((c) => c.type === 'expense')
  const currentInflowMeta = INFLOW_TYPES.find((i) => i.key === inflowSubType)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (tab !== 'asset' && !(Number(amount) > 0)) {
      alert('Vui lòng nhập số tiền lớn hơn 0!')
      return
    }
    if (tab === 'asset' && !(Number(price) > 0)) {
      alert('Vui lòng nhập đơn giá lớn hơn 0!')
      return
    }
    if (tab === 'transfer' && walletId === toWalletId) {
      alert('Nguồn tiền chuyển và thẻ nhận phải khác nhau!')
      return
    }

    setSaving(true)
    try {
      if (tab === 'asset') {
        await onSubmitAsset({
          name: assetName,
          asset_type: assetType,
          quantity: Number(quantity) || 1,
          unit,
          price: Number(price),
          buyWithWallet,
          wallet_id: walletId,
          purchase_date: date,
          note,
        })
      } else if (tab === 'transfer') {
        await onSubmitTransfer({
          from_wallet_id: walletId,
          to_wallet_id: toWalletId,
          amount: Number(amount),
          note,
          transaction_date: date,
        })
      } else if (tab === 'income') {
        await onSubmitTransaction({
          type: 'income',
          sub_type: inflowSubType,
          amount: Number(amount),
          wallet_id: walletId,
          category_id: null,
          note,
          transaction_date: date,
        })
      } else {
        await onSubmitTransaction({
          type: 'expense',
          sub_type: null,
          amount: Number(amount),
          wallet_id: walletId,
          category_id: categoryId,
          note,
          transaction_date: date,
        })
      }
      onClose()
    } catch (err) {
      alert('Lỗi khi lưu: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-zinc-900 border-t sm:border border-white/10 rounded-t-[28px] sm:rounded-3xl p-5 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white">Ghi chép mới</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/[0.06] text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Tab chuyển nhanh */}
        <div className="grid grid-cols-4 gap-1 bg-zinc-950 border border-white/[0.06] p-1 rounded-2xl mb-4">
          {[
            { key: 'expense', label: 'Chi tiêu', active: 'bg-rose-500 text-white shadow' },
            { key: 'income', label: 'Tiền vào', active: 'bg-cyan-400 text-zinc-950 shadow' },
            { key: 'transfer', label: 'Chuyển thẻ', active: 'bg-sky-400 text-zinc-950 shadow' },
            { key: 'asset', label: 'Tài sản', active: 'bg-violet-500 text-white shadow' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`py-2 rounded-xl text-[11px] font-bold transition ${
                tab === item.key ? item.active : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab !== 'asset' ? (
            <>
              <div>
                <label className="block text-xs text-zinc-400 font-medium mb-1.5">Số tiền</label>
                <MoneyInput
                  value={amount}
                  onChange={setAmount}
                  placeholder="0"
                  size="lg"
                  required
                  autoFocus
                  showQuickButtons
                />
              </div>

              {tab === 'expense' && (
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1.5">Danh mục chi</label>
                  <div className="flex flex-wrap gap-1.5">
                    {expenseCategories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategoryId(c.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                          categoryId === c.id
                            ? 'bg-rose-500/20 border-rose-400/60 text-rose-200'
                            : 'bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'income' && (
                <div className="space-y-2">
                  <label className="block text-xs text-zinc-400 font-medium">Loại tiền vào</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {INFLOW_TYPES.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => handleSelectInflowType(item.key)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition ${
                          inflowSubType === item.key
                            ? item.key === 'interest'
                              ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                              : 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                            : 'bg-white/[0.04] border-white/[0.08] text-zinc-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-zinc-400 bg-white/[0.03] border border-white/[0.06] rounded-xl px-3 py-2">
                    Chỉ cộng trực tiếp vào ví/thẻ bên dưới — <strong className="text-zinc-200">không</strong> cộng vào Thu nhập tháng.
                  </p>
                </div>
              )}

              {tab === 'transfer' && (
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1.5">
                    Chuyển vào thẻ / ví
                  </label>
                  <select
                    value={toWalletId}
                    onChange={(e) => setToWalletId(e.target.value)}
                    className="w-full bg-zinc-950 border border-sky-400/40 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {formatWalletOption(w)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs text-zinc-400 font-medium mb-1">Tên tài sản</label>
                <input
                  type="text"
                  required
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-violet-400"
                  placeholder="VD: Quỹ ETF, Vàng nhẫn, Sổ tiết kiệm..."
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Loại tài sản</label>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white"
                  >
                    <option value="investment">Đầu tư / Quỹ</option>
                    <option value="savings">Tiết kiệm</option>
                    <option value="gold">Vàng</option>
                    <option value="crypto">Crypto</option>
                    <option value="physical">Tài sản vật lý</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Đơn vị tính</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white"
                    placeholder="chỉ, CCQ, cái..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Số lượng</label>
                  <input
                    type="number"
                    step="any"
                    required
                    min="0.0001"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm font-bold text-white tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 font-medium mb-1">Đơn giá</label>
                  <MoneyInput
                    value={price}
                    onChange={setPrice}
                    placeholder="35.000"
                    size="md"
                    required
                  />
                </div>
              </div>

              {price && (
                <div className="text-xs text-violet-300 font-semibold bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2 tabular-nums">
                  Tổng giá trị: {formatVND(Math.round((Number(quantity) || 1) * Number(price)))}
                </div>
              )}

              <label className="flex items-center gap-2.5 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={buyWithWallet}
                  onChange={(e) => setBuyWithWallet(e.target.checked)}
                  className="rounded accent-violet-500 w-4 h-4"
                />
                Mua mới (trừ tiền từ nguồn bên dưới) — bỏ tích nếu đã có sẵn
              </label>
            </>
          )}

          {/* Nguồn tiền & Ngày */}
          <div className="grid grid-cols-2 gap-2.5">
            {(tab !== 'asset' || buyWithWallet) && (
              <div>
                <label className="block text-xs text-zinc-400 font-medium mb-1">
                  {tab === 'transfer'
                    ? 'Từ nguồn tiền'
                    : tab === 'income'
                    ? 'Cộng vào ví / thẻ'
                    : 'Trừ từ nguồn'}
                </label>
                <select
                  value={walletId}
                  onChange={(e) => setWalletId(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {formatWalletOption(w)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={tab === 'asset' && !buyWithWallet ? 'col-span-2' : ''}>
              <label className="block text-xs text-zinc-400 font-medium mb-1">Ngày</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 font-medium mb-1">Ghi chú (tùy chọn)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-zinc-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-400/60"
              placeholder={
                tab === 'transfer'
                  ? 'Để dành tháng 1...'
                  : tab === 'income'
                  ? currentInflowMeta?.placeholder
                  : 'Ăn trưa, cho bạn mượn...'
              }
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-400 hover:bg-emerald-300 active:scale-[0.99] text-zinc-950 font-extrabold py-3.5 rounded-2xl text-sm shadow-lg shadow-emerald-500/20 transition disabled:opacity-50"
          >
            {saving ? 'Đang lưu...' : 'Lưu lại'}
          </button>
        </form>
      </div>
    </div>
  )
}