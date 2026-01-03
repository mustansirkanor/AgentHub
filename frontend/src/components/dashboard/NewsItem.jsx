const NewsItem = ({ news }) => {
  return (
    <a 
      href={news.url} 
      target="_blank" 
      rel="noopener noreferrer"
      className="block p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
    >
      <div className="flex gap-4">
        {news.image && (
          <img 
            src={news.image} 
            alt={news.title}
            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-accent-blue">
            {news.title}
          </h4>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="font-medium">{news.source}</span>
            <span>•</span>
            <span>{news.timestamp}</span>
          </div>
        </div>
      </div>
    </a>
  )
}

export default NewsItem
