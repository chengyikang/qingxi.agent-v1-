import type { Metadata } from 'next'
import './globals.css'

/**
 * 青矖 · Qingxi V4 根布局
 */

export const metadata: Metadata = {
  title: '青矖 · 同桌 V4',
  description: '六种性格的青矖和小芽猫，陪你聊天、自习、重温放学后的故事。',
  keywords: ['AI', '陪伴', '慢热', '信任', '情感', '人生记忆', '时间轴'],
  authors: [{ name: 'QingXi Team' }],

}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-qx-bg text-qx-text antialiased">
        {children}
      </body>
    </html>
  )
}
