import { Button } from '../ui/button'
import Link from 'next/link'
import { getUserById } from '@/server/data'
import { getAuthUserId } from '@/lib/auth-server'

const AdminPortalButton = async () => {
  const userId = await getAuthUserId();
  if (!userId) return null;

  const user = await getUserById(userId);
  if (!user || user.role !== 'admin') return null;

  return (
    <div>
        <nav className="hidden lg:flex justify-end gap-6">
            <Button size="sm" variant="ghost">
              <Link href="/admin">
              Admin Portal
              </Link>
            </Button>
          </nav>
    </div>
  )
}

export default AdminPortalButton