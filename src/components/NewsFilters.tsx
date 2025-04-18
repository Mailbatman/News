import { useState } from 'react';
import { NewsCategory, NewsFilters as NewsFiltersType } from '@/types/news';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface NewsFiltersProps {
  onFiltersChange: (filters: NewsFiltersType) => void;
}

const categories: NewsCategory[] = [
  'Financial Results',
  'M&A',
  'Leadership Changes',
  'Product Launch',
  'Market Strategy',
  'Regulatory',
  'Partnerships',
  'Industry Trends',
  'Other'
];

export function NewsFilters({ onFiltersChange }: NewsFiltersProps) {
  const [selectedCategories, setSelectedCategories] = useState<NewsCategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCategoryToggle = (category: NewsCategory) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
    
    setSelectedCategories(newCategories);
    updateFilters(newCategories, searchTerm);
  };

  const updateFilters = (
    categories: NewsCategory[],
    search: string
  ) => {
    onFiltersChange({
      categories,
      searchTerm: search
    });
  };

  return (
    <Card className="p-4 space-y-4">
      <div>
        <Label>Search</Label>
        <Input
          type="text"
          placeholder="Search in news..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            updateFilters(selectedCategories, e.target.value);
          }}
          className="w-full"
        />
      </div>

      <div>
        <Label>Categories</Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategories.includes(category) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => handleCategoryToggle(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}