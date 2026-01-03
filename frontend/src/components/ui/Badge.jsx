const Badge = ({ children, variant = 'default' }) => {
  const variants = {
    default: 'bg-gray-200 text-gray-800',
    premium: 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white',
    success: 'bg-green-100 text-green-800',
    info: 'bg-blue-100 text-blue-800'
  }
  
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  )
}

export default Badge
