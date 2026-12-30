import { formatVND } from '../utils/format'
import { Gem, Plus, Trash2, Lock } from 'lucide-react'

const TYPE_LABELS = {
  investment: 'Đầu tư / Quỹ',
  savings: 'Tiết kiệm',
  gold: 'Vàng',
  crypto: 'Crypto',
  physical: 'Vật lý',
  other: 'Khác',
}

export default function AssetsSection({
  assets = [],
  totalCash = 0,
  isUnlocked,
  onRequestUnlock,
  onQuickAddAsset,
  onDeleteAsset,
}) {
  const totalAssetsValue = assets.reduce(
    (sum, a) => sum + Math.round(Number(a.quantity || 0) * Number(a.current_price || a.avg_buy_price || 0)),
    0
  )
  const netWorth = totalCash + totalAssetsValue

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Gem className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Tài sản đang có</h2>
            <p className="text-[11px] text-zinc-400">
              {isUnlocked ? 'Vàng, quỹ đầu tư, tiết kiệm & tài sản ròng' : 'Đang ẩn ở chế độ riêng tư'}
            </p>
          </div>
        </div>

        <button
          onClick={onQuickAddAsset}
          className="flex items-center gap-1 text-xs bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-500/25 px-2.5 py-1.5 rounded-xl font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Thêm / Mua
        </button>
      </div>

      {!isUnlocked ? (
        <div className="rounded-2xl bg-white/[0.025] border border-dashed border-white/10 p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-bold text-zinc-200">
              Tài sản & Tổng tài sản ròng đang được ẩn
            </div>
            <div className="text-[11px] text-zinc-500">
              Nhập mã PIN 4 số khi cần xem chi tiết ({assets.length} mục đang lưu)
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
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-3">
              <div className="text-[11px] text-zinc-400">Tổng giá trị tài sản</div>
              <div className="text-sm font-extrabold text-violet-300 mt-1 tabular-nums">
                {formatVND(totalAssetsValue)}
              </div>
            </div>
            <div className="bg-gradient-to-br from-violet-500/15 to-indigo-500/10 border border-violet-400/25 rounded-2xl p-3">
              <div className="text-[11px] text-violet-200/80">Tổng tài sản ròng</div>
              <div className="text-sm font-extrabold text-white mt-1 tabular-nums">
                {formatVND(netWorth)}
              </div>
            </div>
          </div>

          {assets.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4 bg-white/[0.02] rounded-2xl border border-dashed border-white/[0.06]">
              Chưa có tài sản nào. Bấm "+ Thêm / Mua" để ghi nhận.
            </p>
          ) : (
            <div className="space-y-2">
              {assets.map((asset) => {
                const value = Math.round(
                  Number(asset.quantity || 0) * Number(asset.current_price || asset.avg_buy_price || 0)
                )
                return (
                  <div
                    key={asset.id}
                    className="flex items-center justify-between bg-white/[0.035] border border-white/[0.06] rounded-2xl px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-white truncate">{asset.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-violet-500/15 text-violet-300 shrink-0">
                          {TYPE_LABELS[asset.asset_type] || 'Khác'}
                        </span>
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
                        {asset.quantity} {asset.unit || 'đơn vị'}
                        {asset.note ? ` • ${asset.note}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-extrabold text-violet-300 tabular-nums">
                        {formatVND(value)}
                      </span>
                      <button
                        onClick={() => onDeleteAsset(asset.id)}
                        className="p-1.5 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition"
                        title="Xóa tài sản"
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