import React from 'react'
import { FaSearch } from "react-icons/fa"
function Button({ text, className = "", action = "", onClick, disabled, ...props }) {
    return (
        <div className='w-full flex justify-end'>
            <button disabled={disabled} className={`bg-blue-500 w-full  text-white text-center font-bold py-2 px-4 rounded flex cursor-pointer  gap-4 ${className}`} onClick={onClick} {...props} >
                {action === 'search' && <FaSearch />}
                {text}
            </button>
        </div>
    )
}

export default Button