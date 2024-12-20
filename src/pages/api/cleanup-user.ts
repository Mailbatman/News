import { NextApiRequest, NextApiResponse } from 'next'
import prisma from '@/lib/prisma'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const email = 'mail.batman@pm.me'

  try {
    // First delete all related companies
    await prisma.company.deleteMany({
      where: {
        user: {
          email: email
        }
      }
    })

    // Then delete the user
    await prisma.user.deleteMany({
      where: {
        email: email
      }
    })

    return res.status(200).json({ message: 'User data cleaned up successfully' })
  } catch (error) {
    console.error('Cleanup error:', error)
    return res.status(500).json({ message: 'Error during cleanup', error })
  }
}