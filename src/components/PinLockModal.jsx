import { useState, useEffect, useCallback } from 'react'
import { Lock, X, Delete, ShieldCheck } from 'lucide-react'

export default function PinLockModal({
  isOpen,
  savedPin,
  onClose,
  onUnlocked,
  onSaveNewPin,
}) {
  const isSetupMode = !savedPin
  const [step, setStep] = useState('enter') // 'enter' | 'confirm'
  const [firstPin, setFirstPin] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setStep('enter')
      setFirstPin('')
      setPin('')
      setError('')
      setSaving(false)
    }
  }, [isOpen])

  const processCompletePin = useCallback(
    async (fullPin) => {
      if (isSetupMode) {
        if (step === 'enter') {
          setFirstPin(fullPin)
          setPin('')
          setError('')
          setStep('confirm')
          return
        }

        if (fullPin !== firstPin) {
          setError('Mã PIN nhập lại chưa khớp, vui lòng tạo lại!')
          setFirstPin('')
          setPin('')
          setStep('enter')
          return
        }

        setSaving(true)
        try {
          await onSaveNewPin(fullPin)
          onUnlocked()
        } catch (err) {
          setError('Lỗi lưu mã PIN: ' + err.message)
          setPin('')
        } finally {
          setSaving(false)
        }
        return
      }

      // Chế độ mở khóa
      if (fullPin === savedPin) {
        onUnlocked()
      } else {
        setError('Sai mã PIN 4 số, thử lại nhé!')
        setTimeout(() => setPin(''), 250)
      }
    },
    [isSetupMode, step, firstPin, savedPin, onSaveNewPin, onUnlocked]
  )

  const handleDigit = useCallback(
    (digit) => {
      if (saving || pin.length >= 4) return
      setError('')
      const next = pin + digit
      setPin(next)
      if (next.length === 4) {
        processCompletePin(next)
      }
    },
    [saving, pin, processCompletePin]
  )

  const handleBackspace = useCallback(() => {
    if (saving) return
    setPin((prev) => prev.slice(0, -1))
    setError('')
  }, [saving])

  // Hỗ trợ bấm phím số trên máy tính khi test
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key)
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, handleDigit, handleBackspace, onClose])

  if (!isOpen) return null

  const title = isSetupMode
    ? step === 'enter'
      ? 'Tạo mã PIN 4 số'
      : 'Nhập lại mã PIN'
    : 'Nhập mã PIN 4 số'

  const subtitle = isSetupMode
    ? step === 'enter'
      ? 'Dùng để mở xem tài sản và số dư thẻ ngân hàng'
      : 'Xác nhận lại 4 số bạn vừa chọn'
    : 'Mở khóa tạm thời để xem tài sản & số dư thẻ'

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xs bg-zinc-900 border border-white/10 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
              {isSetupMode ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white">{title}</h3>
              <p className="text-[11px] text-zinc-400 leading-snug">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/[0.06] text-zinc-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 chấm tròn hiển thị PIN */}
        <div className="flex items-center justify-center gap-4 py-2">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                  filled
                    ? 'bg-emerald-400 border-emerald-400 scale-110 shadow-md shadow-emerald-500/40'
                    : 'bg-zinc-950 border-zinc-600'
                }`}
              />
            )
          })}
        </div>

        {error && (
          <div className="text-center text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl py-2 px-3">
            {error}
          </div>
        )}

        {saving && (
          <div className="text-center text-xs text-emerald-300">Đang lưu mã PIN...</div>
        )}

        {/* Bàn phím số */}
        <div className="grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              disabled={saving}
              className="h-14 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-95 border border-white/[0.07] text-xl font-bold text-white transition"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            onClick={onClose}
            className="h-14 rounded-2xl text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            disabled={saving}
            className="h-14 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] active:scale-95 border border-white/[0.07] text-xl font-bold text-white transition"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            disabled={saving}
            className="h-14 rounded-2xl bg-white/[0.04] hover:bg-rose-500/15 active:scale-95 text-zinc-300 hover:text-rose-300 flex items-center justify-center transition"
            title="Xóa số"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}