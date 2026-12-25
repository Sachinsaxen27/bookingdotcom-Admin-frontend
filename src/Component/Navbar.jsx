import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FaRegUserCircle } from 'react-icons/fa'
import { MdLogin, MdLogout } from 'react-icons/md'
import { IoCloseOutline, IoMenuOutline } from 'react-icons/io5'
// import logo from '../images/Booking.com.png'

const item = 'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors'

// pages where the user icon and mobile menu are hidden
const AUTH_PATHS = ['/admin/login', '/admin/signup']

function NavBar() {
    const [open, setOpen] = useState(null) // 'account' (laptop) | 'menu' (mobile) | null
    const navRef = useRef(null)
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const isAuthPage = AUTH_PATHS.includes(pathname.replace(/\/+$/, ''))
    const token = sessionStorage.getItem('admin-token')

    const toggle = (menu) => setOpen((prev) => (prev === menu ? null : menu))
    const close = () => setOpen(null)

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
        sessionStorage.removeItem('admin-token');
        sessionStorage.removeItem('role');
        navigate('/admin/login', { replace: true });
        close()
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
                    <img src="/newlogo.png" alt="BookingDotCom" className="h-10 w-10" />
                    MyBooking.com
                </Link>

                {!isAuthPage && (
                    <>
                        {/* Laptop account menu */}
                        <div className="relative hidden lg:block">
                            <button
                                type="button"
                                onClick={() => toggle('account')}
                                aria-expanded={open === 'account'}
                                aria-label="Account menu"
                                className="rounded-full bg-gradient-to-br from-sky-400 to-blue-700 p-2.5 ring-2 ring-white/40 hover:ring-white"
                            >
                                <FaRegUserCircle size={22} />
                            </button>
                            {open === 'account' && (
                                <div className="absolute right-0 top-full mt-3 w-48 rounded-2xl bg-white p-2 shadow-2xl">
                                    {accountLinks}
                                </div>
                            )}
                        </div>

                        {/* Mobile menu button */}
                        <button
                            type="button"
                            onClick={() => toggle('menu')}
                            aria-expanded={open === 'menu'}
                            aria-label="Menu"
                            className="rounded-full border border-white/20 bg-white/10 p-2 lg:hidden"
                        >
                            {open === 'menu' ? <IoCloseOutline size={24} /> : <IoMenuOutline size={24} />}
                        </button>
                    </>
                )}
            </div>

            {/* Snow ridge along the bottom edge */}
            <svg viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-3 w-full" aria-hidden="true">
                <path d="M0 20V14l80-8 70 10 110-14 90 13 120-9 100 11 130-15 110 12 100-8 120 11 90-12 80 9V20Z" fill="#e0f2fe" opacity="0.85" />
            </svg>

            {/* Mobile dropdown */}
            {!isAuthPage && open === 'menu' && (
                <div className="absolute inset-x-0 top-full bg-[#1d1a3a] p-3 shadow-2xl lg:hidden">
                    <div className="rounded-2xl bg-white p-2">{accountLinks}</div>
                </div>
            )}
        </nav>
    )
}

export default NavBar