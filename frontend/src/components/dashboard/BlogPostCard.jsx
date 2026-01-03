import { Link } from 'react-router-dom'

const BlogPostCard = ({ post }) => {
  return (
    <div className="card group cursor-pointer">
      <div className="relative overflow-hidden rounded-lg mb-4">
        <img 
          src={post.image} 
          alt={post.title}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute top-4 right-4">
          <span className="bg-primary text-white px-3 py-1 rounded-full text-xs font-medium">
            {post.category}
          </span>
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-primary mb-2 group-hover:text-accent-blue transition-colors">
        {post.title}
      </h3>
      
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {post.excerpt}
      </p>
      
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center">
          <img 
            src={post.authorAvatar} 
            alt={post.author}
            className="w-8 h-8 rounded-full mr-2"
          />
          <span>{post.author}</span>
        </div>
        <span>{post.readTime} min read</span>
      </div>
      
      <div className="mt-4 pt-4 border-t">
        <Link to={`/blog/${post.slug}`} className="text-accent-blue hover:underline font-medium text-sm">
          Read More →
        </Link>
      </div>
    </div>
  )
}

export default BlogPostCard
