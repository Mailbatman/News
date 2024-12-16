import { useState } from 'react';
import { NewsCategory, NewsFilters } from '@/types/news';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Badge } from '@/components/ui/badge';

interface NewsFiltersProps {
  onFiltersChange: (filters: NewsFilters) => void;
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

const dateRanges = [
  { value: 'day', label: '24h' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' }
];

export function NewsFilters({ onFiltersChange }: NewsFiltersProps) {
  const [selectedCategories, setSelectedCategories] = useState<NewsCategory[]>([]);
  const [dateRange, setDateRange] = useState<'day' | 'week' | 'month'>('week');
  const [minRelevanceScore, setMinRelevanceScore] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCategoryToggle = (category: NewsCategory) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
    
    setSelectedCategories(newCategories);
    updateFilters(newCategories, dateRange, minRelevanceScore, searchTerm);
  };

  const updateFilters = (
    categories: NewsCategory[],
    range: 'day' | 'week' | 'month',
    relevance: number,
    search: string
  ) => {
    onFiltersChange({
      categories,
      dateRange: range,
      minRelevanceScore: relevance,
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
            updateFilters(selectedCategories, dateRange, minRelevanceScore, e.target.value);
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

      <div>
        <Label>Time Range</Label>
        <ToggleGroup
          type="single"
          value={dateRange}
          onValueChange={(value: 'day' | 'week' | 'month') => {
            if (value) {
              setDateRange(value);
              updateFilters(selectedCategories, value, minRelevanceScore, searchTerm);
            }
          }}
          className="justify-start mt-2"
        >
          {dateRanges.map((range) => (
            <ToggleGroupItem key={range.value} value={range.value}>
              {range.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div>
        <Label>Minimum Relevance Score: {minRelevanceScore.toFixed(1)}</Label>
        <Slider
          min={0}
          max={1}
          step={0.1}
          value={[minRelevanceScore]}
          onValueChange={(value) => {
            setMinRelevanceScore(value[0]);
            updateFilters(selectedCategories, dateRange, value[0], searchTerm);
          }}
          className="mt-2"
        />
      </div>
    </Card>
  );
}