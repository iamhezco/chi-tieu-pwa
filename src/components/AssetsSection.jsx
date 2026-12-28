import { formatVND } from '../utils/format'
import { Landmark, PackageOpen, Plus, Trash2 } from 'lucide-react'

const ASSET_TYPE_LABEL = {
  investment: 'Đầu tư / Quỹ',
  savings: 'Tiết kiệm',
  gold: 'Vàng',
  crypto: 'Crypto',
  physical: 'Tài sản vật lý',
  other: 'Khác',
}

export default function AssetsSection({ assets, totalCash, onQuickAddAsset, onDeleteAsset }) {
  const totalAssetValue = assets.reduce(
    (sum, a) => sum + Math.round(Number(a.quantity) * Number(a.current_price)),
    0
  )
  const netWorth = totalCash + totalAssetValue

  return (
    <section className="bg-zinc-900/75 backdrop-blur-xl border border-white/[0.08] rounded-3xl p-4 space-y-3.5 shadow-xl shadow-black/30">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/15 border border-violet-500/20 flex items-center justify-center text-violet-400">
            <Landmark className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white leading-tight">Tài sản đang có</h2>
            <p className="text-[11px] text-zinc-400">Vàng, đầu tư, tiết kiệm & tài sản tích lũy</p>
          </div>
        </div>
        <button
          onClick={onQuickAddAsset}
          className="flex items-center gap-1 text-xs bg-violet-500/15 hover:bg-violet-500/25 text-violet-300 border border-violet-400/25 px-2.5 py-1.5 rounded-xl font-semibold transition"
        >
          <Plus className="w-3.5 h-3.5" /> Thêm / Mua
        </button>
      </div>

      {/* Tóm tắt giá trị tài sản & Tổng ròng */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-zinc-400 font-medium">Giá trị tài sản</div>
          <div className="text-sm font-extrabold text-violet-300 mt-0.5 tabular-nums">
            {formatVND(totalAssetValue)}
          </div>
        </div>
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-zinc-400 font-medium">Tổng tài sản ròng</div>
          <div className="text-sm font-extrabold text-white mt-0.5 tabular-nums">
            {formatVND(netWorth)}
          </div>
        </div>
      </div>

      {assets.length === 0 ? (
        <div className="border border-dashed border-white/10 bg-white/[0.015] rounded-2xl py-7 px-4 text-center space-y-2">
          <PackageOpen className="w-8 h-8 text-zinc-600 mx-auto" />
          <div className="text-xs font-semibold text-zinc-300">Hiện tại chưa có tài sản nào</div>
          <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-relaxed">
            Khi nào bạn mua vàng, chứng chỉ quỹ, gửi tiết kiệm hoặc tài sản giá trị thì bấm nút trên để lưu lại.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {assets.map((asset) => {
            const value = Math.round(Number(asset.quantity) * Number(asset.current_price))
            return (
              <div
                key={asset.id}
                className="flex items-center justify-between bg-white/[0.035] border border-white/[0.06] rounded-2xl px-3.5 py-3"
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white truncate">{asset.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-lg bg-violet-500/15 text-violet-300 font-medium shrink-0">
                      {ASSET_TYPE_LABEL[asset.asset_type] || 'Khác'}
                    </span>
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                    SL: {Number(asset.quantity)} {asset.unit} • Giá: {formatVND(asset.current_price)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold text-violet-300 tabular-nums">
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
    </section>
  )
}