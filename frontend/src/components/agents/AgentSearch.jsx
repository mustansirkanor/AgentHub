import { useState } from 'react'

const AgentSearch = ({ onSearch, onFilter }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState('')

  const handleSearch = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    onSearch(value)
  }

  const handleCategoryChange = (e) => {
    const value = e.target.value
    setCategory(value)
    onFilter(value)
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      {/* Search Input */}
      <div className="flex-1">
        <input
          type="text"
          placeholder="Search agents by name or tags..."
          value={searchTerm}
          onChange={handleSearch}
          className="w-full text-[#005460] px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
        />
      </div>

      {/* Category Filter */}
      <select
        value={category}
        onChange={handleCategoryChange}
        className="px-4 py-3 text-[#005460] border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
      >
        <option value="">All Categories</option>
        <option value="content">Content</option>
        <option value="data-analysis">Data Analysis</option>
        <option value="automation">Automation</option>
        <option value="research">Research</option>
        <option value="creative">Creative</option>
        <option value="other">Other</option>
      </select>
    </div>
  )
}

export default AgentSearch
