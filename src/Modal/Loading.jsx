import React from 'react'
import BusVehical from '../images/busvehicle.gif'
function Loading({text}) {
    return (
        // <div className="fixed inset-0 flex items-center justify-center z-50 bg-white/50">
        //     <img
        //         src={BusVehical}
        //         alt="Bus Loading"
        //         className="w-30 h-30 bg-white/70 rounded-[60px] p-2 "
        //     />
        // </div>
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-linear-to-br from-white/60 via-white/40 to-slate-100/60 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4">
                {/* Icon with spinning ring */}
                <div className="relative w-32 h-32 flex items-center justify-center">
                    {/* Rotating gradient ring */}
                    <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-500 border-r-purple-300 animate-spin" />

                    {/* Soft pulsing glow */}
                    <div className="absolute inset-2 rounded-full bg-white/80 shadow-lg animate-pulse" />

                    {/* Bus icon */}
                    <img
                        src={BusVehical}
                        alt="Bus Loading"
                        className="relative w-16 h-16 animate-bounce"
                    />
                </div>

                {/* Loading text */}
                <div className="flex items-center gap-1 text-purple-700 font-semibold tracking-wide">
                    <span>{text}</span>
                    <span className="flex gap-0.5">
                        <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce " />
                    </span>
                </div>
            </div>
        </div>
    )
}

export default Loading