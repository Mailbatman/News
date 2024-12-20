import { NextApiRequest, NextApiResponse } from 'next'
import prisma from '@/lib/prisma'
import { createClient } from '@/util/supabase/api'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const email = 'mail.batman@pm.me'

  try {
    // Initialize Supabase client
    const supabase = createClient(req, res)

    // First delete all related companies
    await prisma.company.deleteMany({
      where: {
        user: {
          email: email
        }
      }
    })

    // Delete the user from Prisma
    await prisma.user.deleteMany({
      where: {
        email: email
      }
    })

    // Force delete the user from Supabase Auth
    const { data: userData, error: userError } = await supabase.auth.admin.listUsers()
    if (userError) {
      console.error('Error listing users:', userError)
    } else {
      const userToDelete = userData.users.find(user => user.email === email)
      if (userToDelete) {
        const { error: deleteError } = await supabase.auth.admin.deleteUser(userToDelete.id)
        if (deleteError) {
          console.error('Error deleting user from Supabase:', deleteError)
        }
      }
    }

    return res.status(200).json({ message: 'User data cleaned up successfully' })
  } catch (error) {
    console.error('Cleanup error:', error)
    return res.status(500).json({ message: 'Error during cleanup', error })
  }
}