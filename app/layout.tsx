import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:{default:"CAHD | Community Action for Health & Development",template:"%s | CAHD"},description:"Community-led health, dignity and development in South Sudan. Explore CAHD programmes, resources and ways to take part.",icons:{icon:"/images/logo.webp"}};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body>{children}</body></html>}
