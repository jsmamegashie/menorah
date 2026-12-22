import type {Metadata,Viewport} from 'next';import './globals.css';import {brand} from '@/config/brand';
export const metadata:Metadata={title:brand.name+' | Demo',description:'A mobile church community prototype',robots:{index:false,follow:false},manifest:'/manifest.webmanifest',icons:{icon:brand.icon},appleWebApp:{capable:true,statusBarStyle:'default',title:brand.name}};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:brand.colors.indigo};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
