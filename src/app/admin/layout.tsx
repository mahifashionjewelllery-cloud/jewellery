import { redirect } from 'next/navigation'
import { checkAdminAccess } from '@/lib/supabase-server'
import { AdminLayoutShell } from '@/components/admin/AdminLayoutShell'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const { error, status, user } = await checkAdminAccess()

    if (error || !user) {
        if (status === 401) redirect('/login')
        redirect('/')
    }

    return <AdminLayoutShell>{children}</AdminLayoutShell>
}
