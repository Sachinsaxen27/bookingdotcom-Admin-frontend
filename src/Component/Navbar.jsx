import bus from '../images/bus.png'
import flight from '../images/airplane.png'
import train from '../images/train.png'
import { useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FaRegUserCircle, FaUserPlus } from 'react-icons/fa'
import { MdLogin, MdLogout } from 'react-icons/md'
import { IoCloseOutline, IoMenuOutline } from 'react-icons/io5'


const item = 'flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors'

function NavBar() {
    const [open, setOpen] = useState(null) // 'account' (laptop) | 'menu' (mobile) | null
    const navRef = useRef(null)
    const navigation = useNavigate()
    const { pathname } = useLocation()
    const toggle = (menu) => {
        setOpen((prev) => prev === menu ? null : menu);
    };

    const close = () => {
        setOpen(null);
    };
    const logout = () => {
        sessionStorage.removeItem('auth-token')
        navigation('/admin/login')
        console.log('Logging out...')
    }
    const token = sessionStorage.getItem("admin_token")
    // one list for both laptop and mobile, so they always match
    const accountLinks = token ? (
        <>
            <button onClick={logout} className={`${item} text-rose-700 hover:bg-rose-50`}>
                <MdLogout size={18} /> Logout
            </button>
        </>
    ) : (
        <>
            <Link to="/admin/login" onClick={close} className={`${item} text-slate-800 hover:bg-sky-100`}>
                <MdLogin size={18} /> Login
            </Link>
        </>
    )

    // const tabs = (mobile) => TABS.map(({ label, icon }) => {
    //     const active = pathname === '/' && OpenTab.toLowerCase() === label.toLowerCase()
    //     return (
    //         <Link
    //             key={label}
    //             to="/"
    //             onClick={() => { setOpenTab(label); close() }}
    //             aria-current={active ? 'page' : undefined}
    //             className={`flex items-center justify-center rounded-full font-semibold transition-all
    //                 ${mobile ? 'flex-col gap-1 !rounded-2xl py-2 text-xs' : 'gap-2 px-5 py-1.5 text-sm'}
    //                 ${active ? 'bg-white text-[#2a2547] shadow-md' : 'text-indigo-100 hover:bg-white/10'}`}
    //         >
    //             <img src={icon} alt="" className="h-7 w-7" />
    //             {label}
    //         </Link>
    //     )
    // })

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

                {/* <div className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 lg:flex">
                    {tabs(false)}
                </div> */}

                {/* Laptop account menu */}
                <div className="relative hidden lg:block">
                    <button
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
                    onClick={() => toggle('menu')}
                    aria-expanded={open === 'menu'}
                    aria-label="Menu"
                    className="rounded-full border border-white/20 bg-white/10 p-2 lg:hidden"
                >
                    {open === 'menu' ? <IoCloseOutline size={24} /> : <IoMenuOutline size={24} />}
                </button>
            </div>

            {/* Snow ridge along the bottom edge */}
            <svg viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-3 w-full" aria-hidden="true">
                <path d="M0 20V14l80-8 70 10 110-14 90 13 120-9 100 11 130-15 110 12 100-8 120 11 90-12 80 9V20Z" fill="#e0f2fe" opacity="0.85" />
            </svg>

            {/* {open === 'menu' && (
                <div className="absolute inset-x-0 top-full max-h-[75vh] overflow-y-auto bg-[#1d1a3a] p-3 shadow-2xl lg:hidden">
                    <div className="grid grid-cols-3 gap-2">{tabs(true)}</div>
                    <div className="mt-3 rounded-2xl bg-white p-2">{accountLinks}</div>
                </div>
            )} */}
        </nav>
    )
}

export default NavBar