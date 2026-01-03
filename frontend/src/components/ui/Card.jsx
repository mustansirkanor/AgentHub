const Card = ({ 
  children, 
  className = '', 
  hover = true,
  onClick 
}) => {
  const hoverStyles = hover ? 'hover:shadow-hover cursor-pointer' : ''
  
  return (
    <div 
      className={`card ${hoverStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export default Card
