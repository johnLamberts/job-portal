import { Waypoints } from 'lucide-react'
import React from 'react'
import { Outlet } from 'react-router-dom'

type Props = {}

const LoginLayout = (props: Props) => {
  return (
    <div className='h-screen'>
        
        <div className='w-full bg-background text-primary-foreground border-r border-border shadow-sm py-3'>
            <div className='container mx-auto'>
                <div className='flex justify-start items-center gap-3'>
                    <Waypoints size={24} className="text-secondary-foreground" />
                    <h3 className="text-secondary-foreground text-lg font-medium text-center mx-0">
                        Bilingual Jobs Portal
                    </h3>            
                </div>
                
            </div>
        </div>
        

        <main className='container mx-auto'>
                <Outlet/>
            </main>
    </div>
  )
}

export default LoginLayout