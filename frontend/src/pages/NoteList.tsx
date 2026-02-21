import React, { useEffect, useState } from 'react';
import { noteService } from '../services/api';
import type { Note } from '../types';
import { Search, FileText } from 'lucide-react';

const NoteList: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const data = await noteService.getNotes();
      setNotes(data);
    } catch (error) {
      console.error('Failed to load notes', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredNotes = notes.filter((note) => {
    const searchString = searchTerm.toLowerCase();
    return (
      note.content.toLowerCase().includes(searchString) ||
      (note.client?.name || '').toLowerCase().includes(searchString) ||
      (note.engagement?.client?.name || '').toLowerCase().includes(searchString) ||
      (note.author?.username || '').toLowerCase().includes(searchString)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Notes</h1>
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search notes..."
            className="pl-10 pr-4 py-2 border rounded-md w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-10 text-gray-500 bg-white rounded-lg shadow-sm border">Loading notes...</div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-white rounded-lg shadow-sm border">No notes found.</div>
        ) : (
          filteredNotes.map((note) => (
            <div key={note.id} className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <span className="font-medium text-gray-900">
                    {note.engagement ? `Engagement: ${note.engagement.client?.name || 'Unknown'}` : 
                     note.client ? `Client: ${note.client.name}` : 'General Note'}
                  </span>
                </div>
                <span className="text-sm text-gray-500">
                  {new Date(note.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-2 text-gray-700 whitespace-pre-wrap">{note.content}</p>
              <div className="mt-3 flex items-center text-xs text-gray-500">
                <span className="font-medium mr-1">Author:</span> {note.author?.username || 'Unknown'}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NoteList;
