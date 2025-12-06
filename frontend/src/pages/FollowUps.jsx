import { useState, useEffect } from 'react';
import { getFollowUps, getLeads, updateFollowUp } from '../services/api';

const FollowUps = () => {
  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [followUpsRes, leadsRes] = await Promise.all([
        getFollowUps(),
        getLeads()
      ]);
      setFollowUps(followUpsRes.data);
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

  const handleToggleComplete = async (followUp) => {
    try {
      await updateFollowUp(followUp.id, { ...followUp, completed: !followUp.completed });
      fetchData();
    } catch (error) {
      console.error('Error updating follow-up:', error);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-96 text-gray-600 text-lg">Loading...</div>;
  }

  const pendingFollowUps = followUps.filter(f => !f.completed);
  const completedFollowUps = followUps.filter(f => f.completed);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Follow-ups</h2>
        <p className="text-gray-600">Track and manage scheduled follow-ups with your leads</p>
      </div>

      {/* Pending Follow-ups */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">📅</span>
          Pending Follow-ups ({pendingFollowUps.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingFollowUps.map((followUp) => (
            <div
              key={followUp.id}
              className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-orange-500 hover:-translate-y-1 transition"
            >
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-semibold text-gray-800">{getLeadName(followUp.leadId)}</h4>
                <button
                  onClick={() => handleToggleComplete(followUp)}
                  className="px-3 py-1 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition"
                >
                  Mark Complete
                </button>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-lg">📅</span>
                  <span className="font-medium">{followUp.date}</span>
                  <span className="mx-2">•</span>
                  <span>{followUp.time}</span>
                </div>
                <div className="flex items-start gap-2 text-gray-700">
                  <span className="text-lg">📝</span>
                  <p className="flex-1">{followUp.notes}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {pendingFollowUps.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <p className="text-gray-500 text-lg">No pending follow-ups</p>
          </div>
        )}
      </div>

      {/* Completed Follow-ups */}
      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="text-2xl">✅</span>
          Completed Follow-ups ({completedFollowUps.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {completedFollowUps.map((followUp) => (
            <div
              key={followUp.id}
              className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500 opacity-75"
            >
              <div className="flex justify-between items-start mb-4">
                <h4 className="text-lg font-semibold text-gray-800">{getLeadName(followUp.leadId)}</h4>
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-lg font-medium">
                  Completed
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="text-lg">📅</span>
                  <span className="font-medium">{followUp.date}</span>
                  <span className="mx-2">•</span>
                  <span>{followUp.time}</span>
                </div>
                <div className="flex items-start gap-2 text-gray-700">
                  <span className="text-lg">📝</span>
                  <p className="flex-1">{followUp.notes}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FollowUps;
