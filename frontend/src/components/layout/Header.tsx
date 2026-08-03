import { useLocation } from 'react-router-dom'

const pageTitles: Record<string, string> = {
  '/': '대시보드',
  '/budget': '운영비 관리',
  '/team-events': '회식비 관리',
  '/equipment': '비품 관리',
  '/settings': '설정',
}

export default function Header() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || '사무실 관리'

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
    </header>
  )
}
