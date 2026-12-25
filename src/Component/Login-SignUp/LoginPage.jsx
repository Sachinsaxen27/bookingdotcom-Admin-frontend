import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import Vehicle3D from './Vehicle3D'
import mountain from '/mountain1.jpg'
import apiCall from '../../API/AdminAPI'
import { toast } from 'react-toastify'
const API = import.meta.env.VITE_BASE_URL || 'http://localhost:5000/api'

const input = 'h-12 w-full rounded-xl border-2 border-sky-900/20 bg-white/90 px-3 text-base text-slate-900 outline-none focus:border-[#292447] focus:ring-4 focus:ring-amber-300'

// text for each admin type
const THEMES = {
  bus: {
    label: '🚌 Bus', title: 'Bus fleet control', plate: 'IND · BUS ADMIN', action: 'Start the engine',
  },
  train: {
    label: '🚆 Train', title: 'Rail control cabin', plate: 'IND · RAIL ADMIN', action: 'Signal green',
  },
  aeroplane: {
    label: '✈️ Aeroplane', title: 'Flight deck control', plate: 'IND · AIR ADMIN', action: 'Clear for take-off',
  },
}

export default function AdminLogin() {
  const navigate = useNavigate()
  const still = useReducedMotion()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [type, setType] = useState('bus')
  const theme = THEMES[type]
  const [method, setMethod] = useState('password') // password | secret
  const [secret, setSecret] = useState('')
  const [show, setShow] = useState(false)
  const [caps, setCaps] = useState(false)
  const [status, setStatus] = useState('idle') // idle | checking | error | leaving
  const [error, setError] = useState('')

  // headlights get brighter as the two fields are filled
  const power = (/\S+@\S+\.\S+/.test(email) ? 0.5 : email ? 0.2 : 0) + (method === 'password' ? Math.min(password.length / 8, 1) : secret.length / 6) * 0.5
  const sign = {
    idle: power === 1 ? 'Ready to depart' : theme.title,
    checking: 'Checking your pass…',
    error: 'Stop! Entry refused',
    leaving: 'Next stop: dashboard',
  }[status]

  const switchTo = (next) => {
    setMethod(next)
    setPassword('')
    setSecret('')
    setCaps(false)
    setError('')
    setStatus('idle')
  }

  const submit = async (e) => {
    e.preventDefault()
    setStatus('checking')
    setError('')
    try {
      sessionStorage.removeItem("admin-token")
      // const payload = {
      //   ...(isEmail ? { email:email } : { username:email }),
      //   ...(useSecretNumber ? { secert_code: UserForm.password } : { password: UserForm.password }),
      // };
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      const payload = {
        ...(isEmail ? { email } : { username: email }),
        ...(method === 'secret'
          ? { secret_code: secret }
          : { password }),
      };
      const response = await apiCall({
        endpoint: "admin/admin-login",
        method: "POST",
        // body: JSON.stringify(payload),
        body: payload,
      });
      // console.log(response)
      toast.success(response?.data?.msg)
      const role=(response?.data?.role).toLowerCase()
      // console.log(role)
      sessionStorage.setItem('admin-token', response?.data?.auth_token)
      sessionStorage.setItem('role',role)
      // setStatus('leaving')
      setTimeout(() => navigate(`/admin/dashboard`, { replace: true }), still ? 0 : 1300)
    } catch (err) {
      setError(err instanceof TypeError ? 'Cannot reach the server. Check your connection.' : err.message)
      setStatus('error')
    }
  }

  const busy = status === 'checking' || status === 'leaving'

  return (
    <main className="flex min-h-dvh touch-pan-y items-center justify-center overflow-x-hidden bg-cover bg-center px-3 py-4 sm:px-6 lg:bg-fixed"
      style={{ backgroundImage: `url(${mountain})` }}>
      <div className="grid w-full max-w-6xl grid-cols-1 items-center gap-3 md:grid-cols-2 md:gap-6">
        <section className="min-w-0">
          <fieldset className="grid grid-cols-3 gap-2" disabled={busy}>
            <legend className="sr-only">Which panel do you manage?</legend>
            {Object.entries(THEMES).map(([key, t]) => (
              <motion.button key={key} type="button" aria-pressed={type === key} onClick={() => { setType(key); switchTo(method) }}
                whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}
                className={`min-h-12 rounded-2xl text-sm font-bold shadow-lg backdrop-blur-md ${type === key ? 'bg-[#292447] text-white' : 'bg-white/60 text-slate-900'}`}>{t.label}</motion.button>
            ))}
          </fieldset>
          <div aria-hidden="true" className="h-[32dvh] min-h-48 cursor-grab touch-none select-none active:cursor-grabbing md:h-[60dvh] md:max-h-[34rem]">
            <Vehicle3D type={type} power={power} leaving={status === 'leaving'} still={still} />
          </div>
        </section>

        {/* floating glass card */}
        <motion.div className="w-full min-w-0 max-w-md justify-self-center"
          animate={still ? {} : { y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
          <motion.form onSubmit={submit}
            initial={still ? false : { opacity: 0, rotateY: 35, x: 80 }}
            animate={{ opacity: 1, rotateY: 0, x: status === 'error' && !still ? [0, -14, 14, -8, 8, 0] : 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-[2rem] border border-white/60 bg-white/30 p-3 shadow-2xl sm:p-4 backdrop-blur-xl">
            {/* destination sign */}
            <div role="status" className="mx-3 rounded-2xl bg-black/85 px-3 py-2 text-center font-mono text-lg font-bold text-amber-400 [text-shadow:0_0_8px_#f59e0b]">
              {sign}
            </div>

            {/* windshield */}
            <div className="mt-3 space-y-3 rounded-2xl border-4 border-[#292447] bg-white/60 p-4 backdrop-blur-md">
              <h1 className="text-center text-lg font-black text-[#292447]">MyBooking.com · {theme.title}</h1>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#292447]/15 p-1">
                {[['password', 'Password'], ['secret', 'Secret number']].map(([key, label]) => (
                  <button key={key} type="button" aria-pressed={method === key} onClick={() => switchTo(key)}
                    className={`min-h-11 rounded-lg text-sm font-bold ${method === key ? 'bg-[#292447] text-white' : 'text-[#292447]'}`}>{label}</button>
                ))}
              </div>
              <label className="block text-sm font-bold text-[#292447]">
                Admin email
                <input type="email" required autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setStatus('idle') }} className={`${input} mt-1`} />
              </label>
              {method === 'password' ? (
                <label className="block text-sm font-bold text-[#292447]">
                  Password
                  <span className="relative mt-1 block">
                    <input type={show ? 'text' : 'password'} required autoComplete="current-password" value={password}
                      onChange={(e) => { setPassword(e.target.value); setStatus('idle') }}
                      onKeyUp={(e) => setCaps(e.getModifierState?.('CapsLock') ?? false)}
                      className={`${input} pr-16`} />
                    <button type="button" onClick={() => setShow(!show)} aria-pressed={show} className="absolute inset-y-0 right-2 px-2 text-sm font-bold">
                      {show ? 'Hide' : 'Show'}
                    </button>
                  </span>
                </label>
              ) : (
                <label className="block text-sm font-bold text-[#292447]">
                  6-digit secret number
                  {/* one real input, drawn as six ticket boxes */}
                  <span className="relative mt-1 grid grid-cols-6 gap-1.5 sm:gap-2">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <span key={i} aria-hidden="true" className={`grid h-12 place-items-center rounded-lg border-2 bg-white text-2xl ${i === secret.length ? 'border-[#292447]' : 'border-sky-900/20'}`}>
                        {secret[i] ? '●' : ''}
                      </span>
                    ))}
                    <input type="password" required inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} title="Enter your 6-digit secret number"
                      value={secret} onChange={(e) => { setSecret(e.target.value.replace(/\D/g, '')); setStatus('idle') }}
                      className="absolute inset-0 h-full w-full cursor-text rounded-lg text-transparent caret-transparent opacity-0 focus:opacity-100 focus:bg-transparent focus:outline-4 focus:outline-amber-400" />
                  </span>
                </label>
              )}
              {caps && <p className="text-sm text-slate-800">Caps Lock is on.</p>}
              {error && <p role="alert" className="text-sm font-bold text-red-800">{error}</p>}
              <button type="submit" disabled={status === 'checking' || status === 'leaving'} className="h-12 w-full rounded-xl bg-[#292447] font-bold text-white hover:bg-[#1f1c3a] focus-visible:ring-4 focus-visible:ring-amber-400 disabled:opacity-60">
                {status === 'checking' ? 'Signing in…' : `Sign in · ${theme.action}`}
              </button>
            </div>

            <p className="pt-3 text-center text-xs font-black tracking-widest text-[#292447]">{theme.plate}</p>
          </motion.form>
        </motion.div>
      </div>
    </main>
  )
}