import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { Wallet } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e) => {
  e.preventDefault()
  setLoading(true)
  setError('')
  console.log('URL đang dùng:', import.meta.env.VITE_SUPABASE_URL)
  console.log('Key có tồn tại không:', Boolean(import.meta.env.VITE_SUPABASE_ANON_KEY))

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    console.error('Lỗi Supabase gốc:', error)
    setError(`${error.message} | URL: ${import.meta.env.VITE_SUPABASE_URL || 'CHƯA ĐỌC ĐƯỢC .env'}`)
  }
  setLoading(false)
}

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-emerald-500/15 text-emerald-400 rounded-xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">Tài Chính Cá Nhân</h1>
            <p className="text-xs text-slate-400">Đăng nhập để đồng bộ dữ liệu</p>
          </div>
        </div>

        {error && (
          <div className="text-xs bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-lg p-3">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs text-slate-400 mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            placeholder="email@cuaban.com"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Mật khẩu</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-semibold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  )
}