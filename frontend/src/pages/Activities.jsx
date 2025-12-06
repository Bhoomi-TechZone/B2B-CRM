import { useState, useEffect } from 'react';
import { getActivities, getLeads } from '../services/api';

const Activities = () => {
  const [activities, setActivities] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [activitiesRes, leadsRes] = await Promise.all([
        getActivities(),
        getLeads()
      ]);
      setActivities(activitiesRes.data);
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

  const getActivityIcon = (type) => {
    switch(type) {
      case 'call': return '📞';
      case 'email': return '✉️';
      case 'message': return '💬';
      case 'whatsapp': return '📱';
      case 'meeting': return '🤝';
      default: return '⚡';
    }
  };

  const getActivityColor = (type) => {
    switch(type) {
      case 'call': return 'border-blue-500 bg-blue-50';
      case 'email': return 'border-red-500 bg-red-50';
      case 'message': return 'border-purple-500 bg-purple-50';
      case 'whatsapp': return 'border-green-500 bg-green-50';
      case 'meeting': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const filteredActivities = filter === 'all' 
    ? activities 
    : activities.filter(a => a.type === filter);

  if (loading) {
    return <div className="flex justify-center items-center h-96 text-gray-600 text-lg">Loading...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Activities</h2>
        <p className="text-gray-600">View all interactions and activities with your leads</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'all'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Activities
          </button>
          <button
            onClick={() => setFilter('call')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'call'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📞 Calls
          </button>
          <button
            onClick={() => setFilter('email')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'email'
                ? 'bg-red-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            ✉️ Emails
          </button>
          <button
            onClick={() => setFilter('message')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'message'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            💬 Messages
          </button>
          <button
            onClick={() => setFilter('whatsapp')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'whatsapp'
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            📱 WhatsApp
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredActivities.map((activity) => (
          <div
            key={activity.id}
            className={`bg-white rounded-xl p-6 shadow-lg border-l-4 ${getActivityColor(activity.type)} hover:-translate-y-1 transition`}
          >
            <div className="flex items-start gap-4">
              <div className="text-3xl">{getActivityIcon(activity.type)}</div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-lg font-semibold text-gray-800">{getLeadName(activity.leadId)}</h4>
                  <span className="text-sm text-gray-500">
                    {new Date(activity.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700">{activity.description}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-white border border-gray-300 text-gray-700 text-xs font-medium rounded-full uppercase">
                  {activity.type}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredActivities.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center shadow-lg">
          <p className="text-gray-500 text-lg">No activities found</p>
        </div>
      )}
    </div>
  );
};

export default Activities;
