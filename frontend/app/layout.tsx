import "./../styles/globals.css"
export const metadata = { title: "Personal Knowledge RAG", description: "RAG with FastAPI + Next.js" }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body className="min-h-screen">{children}</body></html>
  )
}
