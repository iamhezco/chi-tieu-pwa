import { supabase } from '../lib/supabase'

// Lấy toàn bộ dữ liệu trong năm đang chọn
export async function getDashboardData(year) {
  const startDate = `${year}-01-01`
  const endDate = `${year}-12-31`

  const [walletsRes, categoriesRes, assetsRes, txRes, incomesRes] = await Promise.all([
    supabase
      .from('v_wallet_balances')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.from('categories').select('*').order('name'),
    supabase
      .from('assets')
      .select('*')
      .eq('status', 'holding')
      .order('created_at', { ascending: false }),
    supabase
      .from('transactions')
      .select('*, categories(name, icon)')
      .gte('transaction_date', startDate)
      .lte('transaction_date', endDate)
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase
      .from('monthly_incomes')
      .select('*')
      .eq('year', year)
      .order('month', { ascending: true })
      .order('created_at', { ascending: true }),
  ])

  if (walletsRes.error) throw walletsRes.error
  if (categoriesRes.error) throw categoriesRes.error
  if (assetsRes.error) throw assetsRes.error
  if (txRes.error) throw txRes.error
  if (incomesRes.error) throw incomesRes.error

  const walletMap = Object.fromEntries(walletsRes.data.map((w) => [w.id, w.name]))
  const transactions = txRes.data.map((tx) => ({
    ...tx,
    wallet_name: walletMap[tx.wallet_id] || 'Không rõ ví',
    to_wallet_name: tx.to_wallet_id ? walletMap[tx.to_wallet_id] || 'Không rõ ví' : null,
  }))

  return {
    wallets: walletsRes.data,
    categories: categoriesRes.data,
    assets: assetsRes.data,
    transactions,
    monthlyIncomes: incomesRes.data,
  }
}

// Thêm một đợt thu nhập mới trong tháng (VD: Lương lần 1, Lương lần 2, Thưởng...)
export async function addMonthlyIncome({ year, month, title, amount, received_date, note }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase.from('monthly_incomes').insert({
    user_id: user.id,
    year,
    month,
    title: title?.trim() || 'Thu nhập',
    amount: Math.round(Number(amount) || 0),
    received_date: received_date || null,
    note: note?.trim() || null,
    updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

// Sửa một đợt thu nhập đã nhập
export async function updateMonthlyIncome(id, { title, amount, received_date, note }) {
  const { error } = await supabase
    .from('monthly_incomes')
    .update({
      title: title?.trim() || 'Thu nhập',
      amount: Math.round(Number(amount) || 0),
      received_date: received_date || null,
      note: note?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
  if (error) throw error
}

// Xóa một đợt thu nhập
export async function deleteMonthlyIncome(id) {
  const { error } = await supabase.from('monthly_incomes').delete().eq('id', id)
  if (error) throw error
}

// Chỉnh sửa trực tiếp số dư hiện có của 1 ví/thẻ (và tên/ghi chú nếu có)
export async function updateWalletByCurrentBalance(wallet, { targetBalance, name, note, wallet_type }) {
  const desired = Math.round(Number(targetBalance) || 0)
  const delta = desired - Number(wallet.current_balance || 0)
  const newInitialBalance = Number(wallet.initial_balance || 0) + delta

  const updates = { initial_balance: newInitialBalance }
  if (name !== undefined) updates.name = name.trim()
  if (note !== undefined) updates.note = note.trim()
  if (wallet_type !== undefined) updates.wallet_type = wallet_type

  const { error } = await supabase
    .from('wallets')
    .update(updates)
    .eq('id', wallet.id)

  if (error) throw error
}

// Thêm quỹ tiền mặt hoặc thẻ/ví ngân hàng mới
export async function createWallet({ name, wallet_type = 'bank', role = 'card', initial_balance = 0, note = '' }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase.from('wallets').insert({
    user_id: user.id,
    name: name.trim(),
    wallet_type,
    role,
    initial_balance: Math.round(Number(initial_balance) || 0),
    note: note.trim(),
    sort_order: role === 'spending' ? 0 : 99,
  })
  if (error) throw error
}

// Xóa thẻ/ví
export async function deleteWallet(walletId) {
  const { error } = await supabase.from('wallets').delete().eq('id', walletId)
  if (error) throw error
}

// Thêm giao dịch Chi tiêu hoặc Tiền vào ví (trả nợ / tiền lãi / nạp thêm)
export async function addTransaction({ type, sub_type = null, amount, wallet_id, category_id = null, note, transaction_date }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase.from('transactions').insert({
    user_id: user.id,
    type,
    sub_type,
    amount: Math.round(Number(amount)),
    wallet_id,
    category_id: category_id || null,
    note: note?.trim() || null,
    transaction_date,
  })
  if (error) throw error
}

// Chuyển tiền từ Tiền mặt sang thẻ để dành (hoặc chuyển qua lại giữa các thẻ)
export async function transferBetweenWallets({ from_wallet_id, to_wallet_id, amount, note, transaction_date }) {
  const { data: { user } } = await supabase.auth.getUser()
  const { error } = await supabase.from('transactions').insert({
    user_id: user.id,
    type: 'transfer',
    amount: Math.round(Number(amount)),
    wallet_id: from_wallet_id,
    to_wallet_id,
    note: note?.trim() || null,
    transaction_date,
  })
  if (error) throw error
}

// Xóa giao dịch khi nhập nhầm
export async function deleteTransaction(id) {
  const { error } = await supabase.from('transactions').delete().eq('id', id)
  if (error) throw error
}

// Thêm tài sản đang có sẵn HOẶC mua tài sản mới (trừ tiền từ ví/thẻ đã chọn)
export async function addAsset({
  name,
  asset_type,
  quantity,
  unit,
  price,
  buyWithWallet,
  wallet_id,
  purchase_date,
  note,
}) {
  const { data: { user } } = await supabase.auth.getUser()
  const qty = Number(quantity) || 1
  const unitPrice = Math.round(Number(price))

  const { data: newAsset, error: assetError } = await supabase
    .from('assets')
    .insert({
      user_id: user.id,
      name: name.trim(),
      asset_type,
      quantity: qty,
      unit: unit?.trim() || 'đơn vị',
      avg_buy_price: unitPrice,
      current_price: unitPrice,
      purchase_date,
      status: 'holding',
      note: note?.trim() || null,
    })
    .select()
    .single()

  if (assetError) throw assetError

  if (buyWithWallet && wallet_id) {
    const totalCost = Math.round(qty * unitPrice)
    const { error: txError } = await supabase.from('transactions').insert({
      user_id: user.id,
      wallet_id,
      asset_id: newAsset.id,
      type: 'asset_buy',
      amount: totalCost,
      asset_quantity: qty,
      note: `Mua tài sản: ${name.trim()}`,
      transaction_date: purchase_date,
    })
    if (txError) throw txError
  }
}

// Xóa tài sản
export async function deleteAsset(id) {
  const { error } = await supabase.from('assets').delete().eq('id', id)
  if (error) throw error
}