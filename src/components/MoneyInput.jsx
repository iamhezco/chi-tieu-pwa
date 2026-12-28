export default function MoneyInput({
  value,
  onChange,
  placeholder = '0',
  required = false,
  autoFocus = false,
  size = 'md', // 'sm' | 'md' | 'lg'
  showQuickButtons = false,
  className = '',
}) {
  const rawDigits = String(value ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '')
  const formatted = rawDigits ? rawDigits.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''

  const handleChange = (e) => {
    const cleaned = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '')
    onChange(cleaned)
  }

  const handleMultiplyThousand = () => {
    if (!rawDigits) return
    onChange(rawDigits + '000')
  }

  const handleAddPreset = (preset) => {
    const current = Number(rawDigits || 0)
    onChange(String(current + preset))
  }

  const sizeStyles = {
    sm: 'py-2 pl-3 pr-8 text-xs font-bold rounded-xl',
    md: 'py-2.5 pl-3.5 pr-9 text-sm font-bold rounded-xl',
    lg: 'py-3.5 pl-4 pr-11 text-2xl font-extrabold tracking-tight rounded-2xl',
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          required={required}
          autoFocus={autoFocus}
          value={formatted}
          onChange={handleChange}
          placeholder={placeholder}
          className={`w-full bg-zinc-950/90 border border-white/10 text-white placeholder:text-zinc-600 tabular-nums focus:outline-none focus:border-emerald-400/70 focus:ring-2 focus:ring-emerald-500/20 transition ${sizeStyles[size]} ${className}`}
        />
        <span
          className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-semibold text-zinc-400 ${
            size === 'lg' ? 'text-base' : 'text-xs'
          }`}
        >
          đ
        </span>
      </div>

      {showQuickButtons && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleMultiplyThousand}
            disabled={!rawDigits}
            className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[11px] font-semibold text-emerald-300 disabled:opacity-35 transition"
          >
            +000
          </button>
          {[
            { label: '+20k', value: 20_000 },
            { label: '+50k', value: 50_000 },
            { label: '+100k', value: 100_000 },
            { label: '+500k', value: 500_000 },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => handleAddPreset(btn.value)}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] font-medium text-zinc-300 transition"
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}