import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Edit, Plus, X } from 'lucide-react';
import { useHangman } from '@/lib/stores/useHangman';

export const WordManager: React.FC = () => {
  const { 
    words, 
    isLoadingWords, 
    loadWords, 
    addWord, 
    updateWord, 
    deleteWord,
    message 
  } = useHangman();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<any>(null);
  
  const [newWord, setNewWord] = useState('');
  const [newCategory, setNewCategory] = useState('general');
  const [newDifficulty, setNewDifficulty] = useState('medium');
  
  const [filter, setFilter] = useState<{
    category: string;
    difficulty: string;
    search: string;
  }>({
    category: 'all',
    difficulty: 'all',
    search: ''
  });

  useEffect(() => {
    loadWords();
  }, [loadWords]);

  const handleAddWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim()) return;

    await addWord(newWord.trim(), newCategory, newDifficulty);
    setNewWord('');
    setNewCategory('general');
    setNewDifficulty('medium');
    setIsAddDialogOpen(false);
  };

  const handleEditWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWord || !editingWord.word.trim()) return;

    await updateWord(editingWord.id, editingWord.word.trim(), editingWord.category, editingWord.difficulty);
    setEditingWord(null);
    setIsEditDialogOpen(false);
  };

  const handleDeleteWord = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this word?')) {
      await deleteWord(id);
    }
  };

  const startEdit = (word: any) => {
    setEditingWord({ ...word });
    setIsEditDialogOpen(true);
  };

  // Get unique categories and difficulties
  const categories = Array.from(new Set(words.map(w => w.category))).sort();
  const difficulties = ['easy', 'medium', 'hard'];

  // Filter words
  const filteredWords = words.filter(word => {
    const matchesCategory = filter.category === 'all' || word.category === filter.category;
    const matchesDifficulty = filter.difficulty === 'all' || word.difficulty === filter.difficulty;
    const matchesSearch = !filter.search || word.word.toLowerCase().includes(filter.search.toLowerCase());
    return matchesCategory && matchesDifficulty && matchesSearch;
  });

  if (isLoadingWords) {
    return <div className="flex justify-center p-8">Loading words...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Word Management</h2>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Word
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Word</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddWord} className="space-y-4">
              <div>
                <Label htmlFor="word">Word</Label>
                <Input
                  id="word"
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value.toUpperCase())}
                  placeholder="Enter word (letters only)"
                  required
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g., programming, animals, etc."
                />
              </div>
              <div>
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={newDifficulty} onValueChange={setNewDifficulty}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Word</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {message && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
          {message}
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                placeholder="Search words..."
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="categoryFilter">Category</Label>
              <Select value={filter.category} onValueChange={(value) => setFilter({ ...filter, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category} className="capitalize">
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="difficultyFilter">Difficulty</Label>
              <Select value={filter.difficulty} onValueChange={(value) => setFilter({ ...filter, difficulty: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Difficulties</SelectItem>
                  {difficulties.map(difficulty => (
                    <SelectItem key={difficulty} value={difficulty} className="capitalize">
                      {difficulty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Words List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredWords.map(word => (
          <Card key={word.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg">{word.word}</h3>
                <div className="flex space-x-1">
                  <Button size="sm" variant="ghost" onClick={() => startEdit(word)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleDeleteWord(word.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="flex space-x-2">
                <Badge variant="secondary" className="capitalize">
                  {word.category}
                </Badge>
                <Badge 
                  variant={
                    word.difficulty === 'easy' ? 'default' : 
                    word.difficulty === 'medium' ? 'secondary' : 
                    'destructive'
                  }
                  className="capitalize"
                >
                  {word.difficulty}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredWords.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No words found matching your filters.
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Word</DialogTitle>
          </DialogHeader>
          {editingWord && (
            <form onSubmit={handleEditWord} className="space-y-4">
              <div>
                <Label htmlFor="editWord">Word</Label>
                <Input
                  id="editWord"
                  value={editingWord.word}
                  onChange={(e) => setEditingWord({ ...editingWord, word: e.target.value.toUpperCase() })}
                  placeholder="Enter word (letters only)"
                  required
                />
              </div>
              <div>
                <Label htmlFor="editCategory">Category</Label>
                <Input
                  id="editCategory"
                  value={editingWord.category}
                  onChange={(e) => setEditingWord({ ...editingWord, category: e.target.value })}
                  placeholder="e.g., programming, animals, etc."
                />
              </div>
              <div>
                <Label htmlFor="editDifficulty">Difficulty</Label>
                <Select 
                  value={editingWord.difficulty} 
                  onValueChange={(value) => setEditingWord({ ...editingWord, difficulty: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
