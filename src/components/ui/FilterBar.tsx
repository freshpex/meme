import { useState } from 'react';
import { FaSearch, FaFilter, FaTimes } from 'react-icons/fa';

export type FilterBarProps = {
  categories: string[];
  onSearch?: (query: string) => void;
  onSelectCategory: (category: string) => void;
  selectedCategory: string;
  onResetFilters: () => void;
};

const FilterBar = ({ categories, onSearch, onSelectCategory, selectedCategory, onResetFilters }: FilterBarProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
  };

  return (
    <div className="mb-8">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </form>

        <div className="md:w-auto">
          <button 
            onClick={() => setIsFiltersOpen(!isFiltersOpen)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <FaFilter />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {isFiltersOpen && (        <div className="mt-4 p-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold">Categories</h3>
            <button
              onClick={onResetFilters}
              className="text-sm text-primary flex items-center gap-1 hover:text-primary/80"
            >
              <FaTimes size={12} />
              <span>Reset Filters</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2"><button
              onClick={() => onSelectCategory('')}
              className={`px-3 py-1 rounded-full text-sm ${
                selectedCategory === '' 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              All
            </button>
            
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => onSelectCategory(category)}
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedCategory === category 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterBar;