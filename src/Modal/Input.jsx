import React from 'react'

function Input({type,className='',name,id,placeholder,...props}) {
    return (
        <>
            <input type={type} name={name} id={id} className={`border w-full rounded-md p-2 ${className}`} placeholder={placeholder}  {...props}/>
        </>
    )
}

export default Input