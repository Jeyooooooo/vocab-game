import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes';

export default function App() {
  const [sessionUser, setSessionUser] = useState(null);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f7f6f0] text-[#2c3329] font-mono antialiased relative overflow-x-hidden pb-16 selection:bg-[#2d5a27] selection:text-white">
        
        {/* GLOBAL BACKGROUND GRAPHICS */}
        {/* Architectural Dotted Grid Overlay maintained across routing states */}
        <div className="absolute inset-0 bg-[radial-gradient(#d3d1c4_1.5px,transparent_1.5px)] bg-[size:24px_24px] opacity-60 pointer-events-none"></div>
        
        {/* Layered fluid background blobs */}
        <div className="absolute top-0 right-[-10vw] w-[60vw] h-[60vw] bg-radial from-[#e8e6dc] via-[#e8e6dc]/40 to-transparent pointer-events-none opacity-80"></div>
        <div className="absolute top-[30vh] -left-[15vw] w-[45vw] h-[45vw] bg-radial from-[#e2e2d5]/70 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-[-10vh] right-[10vw] w-[35vw] h-[35vw] bg-radial from-[#ebeae0] to-transparent pointer-events-none"></div>

        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-radial from-[#e8e6dc] to-transparent pointer-events-none opacity-70"></div>
        <div className="absolute top-[20vh] -left-[10vw] w-[40vw] h-[40vw] bg-radial from-[#e2e2d5]/60 to-transparent pointer-events-none"></div>

        {/* Dynamic Route Handler Mounting Point */}
        <AppRoutes sessionUser={sessionUser} setSessionUser={setSessionUser} />

        {/* Global Floating System Help Utility Circle */}
        <div className="fixed bottom-6 right-6 w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 text-white flex items-center justify-center text-sm font-bold shadow-lg cursor-pointer hover:bg-zinc-800 transition-colors z-50">
          ?
        </div>
      </div>
    </BrowserRouter>
  );
}