import { useState, useEffect } from 'react';
import { getNotes, getLeads, createNote, deleteNote } from '../services/api';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState('all');
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [notesRes, leadsRes] = await Promise.all([
        getNotes(),
        getLeads()
      ]);
      setNotes(notesRes.data);
      setLeads(leadsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLeadName = (leadId) => {
    const lead = leads.find(l => l.id === leadId);
    return lead ? lead.name : 'Unknown';
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim() || selectedLead === 'all') return;

    try {
      await createNote({
        leadId: parseInt(selectedLead),
        content: newNote
      });
      setNewNote('');
      setAddingNote(false);
      fetchData();
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(noteId);
        fetchData();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const filteredNotes = selectedLead === 'all' 
    ? notes 
    : notes.filter(n => n.leadId === parseInt(selectedLead));

  if (loading) {
    return <div className="flex justify-center items-center h-96 text-gray-600 text-lg">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Notes</h2>
          <p className="text-gray-600">Manage notes and important information for your leads</p>
        </div>
        <button
          onClick={() => setAddingNote(!addingNote)}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:-translate-y-1 transition shadow-lg"
        >
          + Add Note
        </button>
      </div>

      {addingNote && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Note</h3>
          <form onSubmit={handleAddNote} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Lead</label>
              <select
                value={selectedLead}
                onChange={(e) => setSelectedLead(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="all">Select a lead...</option>
                {leads.map((lead) => (
                  <option key={lead.id} value={lead.id}>{lead.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Note Content</label>
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Enter your note here..."
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                required
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-600 transition"
              >
                Save Note
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingNote(false);
                  setNewNote('');
                  setSelectedLead('all');
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Lead</label>
        <select
          value={selectedLead}
          onChange={(e) => setSelectedLead(e.target.value)}
          className="w-full md:w-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Leads</option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>{lead.name}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {filteredNotes.map((note) => (
          <div
            key={note.id}
            className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500 hover:-translate-y-1 transition"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="text-lg font-semibold text-gray-800">{getLeadName(note.leadId)}</h4>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(note.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => handleDeleteNote(note.id)}
                className="px-3 py-1 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center shadow-lg">
          <p className="text-gray-500 text-lg">No notes found</p>
        </div>
      )}
    </div>
  );
};

export default Notes;
