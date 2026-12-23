import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-7xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-serif text-2xl font-bold">Page not found</h1>
      <Button asChild size="lg" className="mt-8"><Link href="/">Back to home</Link></Button>
    </main>
  )
}
