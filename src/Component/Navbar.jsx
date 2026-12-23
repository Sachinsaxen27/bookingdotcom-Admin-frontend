import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaRegUserCircle } from 'react-icons/fa'
import { MdLogin, MdLogout } from 'react-icons/md'

const item = 'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors'

function NavBar() {
    const [open, setOpen] = useState(false)
    const navRef = useRef(null)
    const navigate = useNavigate()
    const token = sessionStorage.getItem('admin-token')

    const close = () => setOpen(false)

    // close the dropdown on an outside tap or the Escape key
    useEffect(() => {
        const outside = (e) => { if (!navRef.current?.contains(e.target)) close() }
        const escape = (e) => { if (e.key === 'Escape') close() }
        document.addEventListener('pointerdown', outside)
        document.addEventListener('keydown', escape)
        return () => {
            document.removeEventListener('pointerdown', outside)
            document.removeEventListener('keydown', escape)
        }
    }, [])

    const logout = () => {
        sessionStorage.removeItem('admin-token')
        close()
        navigate('/admin/login')
    }

    // one list for both laptop and mobile, so they always match
    const accountLinks = token ? (
        <button type="button" onClick={logout} className={`${item} text-rose-700 hover:bg-rose-50`}>
            <MdLogout size={18} /> Logout
        </button>
    ) : (
        <Link to="/admin/login" onClick={close} className={`${item} text-slate-800 hover:bg-sky-100`}>
            <MdLogin size={18} /> Login
        </Link>
    )

    return (
        <nav ref={navRef} className="sticky top-0 z-50 w-full bg-gradient-to-r from-[#1d1a3a] via-[#322a5c] to-[#1d2f5e] text-white">
            <div className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 pb-4 pt-3">
                <Link to="/" onClick={close} className="flex items-center gap-2 text-lg font-bold sm:text-xl">
                    <svg viewBox="0 0 32 24" className="h-6 w-8" aria-hidden="true">
                        <path d="M0 24 11 4l5 9 4-6 12 17Z" fill="#bae6fd" />
                        <path d="m11 4 3.4 6.1-2.4-1.2-2 2-2.2-.6Z" fill="#fff" />
                    </svg>
                    MyBooking.com
                </Link>

                {/* One account menu for every screen size */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setOpen((value) => !value)}
                        aria-expanded={open}
                        aria-label="Account menu"
                        className="rounded-full bg-gradient-to-br from-sky-400 to-blue-700 p-2.5 ring-2 ring-white/40 hover:ring-white"
                    >
                        <FaRegUserCircle size={22} />
                    </button>
                    {open && (
                        <div className="absolute right-0 top-full mt-3 w-52 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                            {token && <p className="border-b border-slate-200 px-4 pb-2 pt-1 text-xs text-slate-500">Admin account</p>}
                            {accountLinks}
                        </div>
                    )}
                </div>
            </div>

            {/* Snow ridge along the bottom edge */}
            <svg viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-3 w-full" aria-hidden="true">
                <path d="M0 20V14l80-8 70 10 110-14 90 13 120-9 100 11 130-15 110 12 100-8 120 11 90-12 80 9V20Z" fill="#e0f2fe" opacity="0.85" />
            </svg>
        </nav>
    )
}

export default NavBar